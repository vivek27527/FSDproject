import { db, transaction } from '../database/db.js';
import { createNotification } from './notification.service.js';
import { verifyPassword } from '../controllers/auth.controller.js';

const LOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Generate human-readable unique reference like HT-2026-K92A
 */
export const generateReference = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `HT-2026-${code}`;
};

/**
 * Check real-time seat availability for a slot (auto-sweeps expired locks)
 */
export const checkSlotAvailability = (slotId) => {
  const slot = db.experienceSlots.findById(slotId);
  if (!slot) return null;

  // Release expired locks
  const now = new Date();
  const pendingBookings = db.bookings.findMany(
    (b) => b.slotId === slotId && b.status === 'PENDING_LOCK' && b.lockExpiresAt && new Date(b.lockExpiresAt) < now
  );

  let expiredSeatCount = 0;
  for (const pb of pendingBookings) {
    expiredSeatCount += pb.numTickets;
    pb.status = 'CANCELLED';
    pb.updatedAt = now.toISOString();
  }

  if (expiredSeatCount > 0) {
    slot.lockedSeats = Math.max(0, slot.lockedSeats - expiredSeatCount);
  }

  const availableSeats = Math.max(0, slot.totalCapacity - (slot.bookedSeats + slot.lockedSeats));
  return {
    slotId: slot.id,
    totalCapacity: slot.totalCapacity,
    bookedSeats: slot.bookedSeats,
    lockedSeats: slot.lockedSeats,
    availableSeats,
    isAvailable: availableSeats > 0 && !slot.isCancelled
  };
};

/**
 * Atomic Transaction-Safe Seat Locking to prevent overbooking
 */
export const lockSlot = async ({ userId, slotId, experienceId, numTickets }) => {
  return await transaction(async () => {
    const slot = db.experienceSlots.findById(slotId);
    if (!slot) {
      throw { statusCode: 404, message: 'Experience slot not found' };
    }
    if (slot.isCancelled) {
      throw { statusCode: 400, message: 'This slot has been cancelled by the provider' };
    }

    const experience = db.experiences.findById(experienceId || slot.experienceId);
    if (!experience) {
      throw { statusCode: 404, message: 'Experience listing not found' };
    }

    const provider = db.providerProfiles.findById(experience.providerId);
    const commissionRate = provider?.commissionRate || 10.0;

    // Sweep expired locks first
    const now = new Date();
    const expiredBookings = db.bookings.findMany(
      (b) => b.slotId === slotId && b.status === 'PENDING_LOCK' && b.lockExpiresAt && new Date(b.lockExpiresAt) < now
    );
    let expiredSeats = 0;
    for (const b of expiredBookings) {
      expiredSeats += b.numTickets;
      b.status = 'CANCELLED';
      b.updatedAt = now.toISOString();
    }
    if (expiredSeats > 0) {
      slot.lockedSeats = Math.max(0, slot.lockedSeats - expiredSeats);
    }

    // Availability calculation
    const availableSeats = slot.totalCapacity - (slot.bookedSeats + slot.lockedSeats);
    if (numTickets > availableSeats) {
      throw {
        statusCode: 409,
        code: 'INSUFFICIENT_SEATS',
        message: `Only ${Math.max(0, availableSeats)} seats available. Cannot reserve ${numTickets} seats.`,
        availableSeats: Math.max(0, availableSeats)
      };
    }

    // Apply seat lock
    slot.lockedSeats += numTickets;

    const lockExpiresAt = new Date(Date.now() + LOCK_DURATION_MS).toISOString();
    const ticketPrice = experience.pricePerPerson;
    const totalAmount = ticketPrice * numTickets;
    const platformFee = Math.round((totalAmount * (commissionRate / 100)) * 100) / 100;
    const providerEarnings = Math.round((totalAmount - platformFee) * 100) / 100;

    const booking = await db.bookings.create({
      id: `book_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      bookingReference: generateReference(),
      userId,
      bookingType: 'EXPERIENCE',
      experienceId: experience.id,
      slotId: slot.id,
      siteId: null,
      numTickets,
      totalAmount,
      platformFee,
      providerEarnings,
      status: 'PENDING_LOCK',
      lockExpiresAt,
      refundAmount: 0.0
    });

    return {
      booking,
      lockExpiresAt,
      remainingSeats: slot.totalCapacity - (slot.bookedSeats + slot.lockedSeats)
    };
  });
};

/**
 * Confirm Booking & Execute Payment / Wallet Deductions
 */
export const confirmBooking = async ({ userId, bookingId, paymentMethod = 'WALLET', gatewayPaymentId = null, password = null }) => {
  return await transaction(async () => {
    const booking = db.bookings.findById(bookingId);
    if (!booking) {
      throw { statusCode: 404, message: 'Booking not found' };
    }
    if (booking.userId !== userId) {
      throw { statusCode: 403, message: 'Unauthorized access to this booking' };
    }
    if (booking.status === 'CONFIRMED') {
      return { booking, alreadyConfirmed: true };
    }
    if (booking.status !== 'PENDING_LOCK') {
      throw { statusCode: 400, message: `Cannot confirm booking with status '${booking.status}'` };
    }

    // Check if lock expired
    const now = new Date();
    if (booking.lockExpiresAt && new Date(booking.lockExpiresAt) < now) {
      const slot = db.experienceSlots.findById(booking.slotId);
      if (slot) {
        slot.lockedSeats = Math.max(0, slot.lockedSeats - booking.numTickets);
      }
      booking.status = 'CANCELLED';
      booking.updatedAt = now.toISOString();
      throw {
        statusCode: 410,
        code: 'LOCK_EXPIRED',
        message: 'Seat lock reservation expired. Please select seats and book again.'
      };
    }

    const slot = db.experienceSlots.findById(booking.slotId);
    const user = db.users.findById(userId);
    const experience = db.experiences.findById(booking.experienceId);
    const provider = db.providerProfiles.findById(experience.providerId);
    const providerUser = db.users.findById(provider.userId);

    // Process Payment
    if (paymentMethod === 'WALLET') {
      if (!password) {
        throw {
          statusCode: 400,
          code: 'PASSWORD_REQUIRED',
          message: 'Account password is required to authorize money transfer from wallet.'
        };
      }
      const isPasswordValid = verifyPassword(password, user.passwordHash);
      if (!isPasswordValid) {
        throw {
          statusCode: 401,
          code: 'INVALID_PASSWORD',
          message: 'Incorrect password. Money transfer not authorized.'
        };
      }

      if (user.walletBalance < booking.totalAmount) {
        throw {
          statusCode: 400,
          code: 'INSUFFICIENT_WALLET_BALANCE',
          message: `Insufficient wallet balance (₹${user.walletBalance}). Required: ₹${booking.totalAmount}`
        };
      }
      user.walletBalance -= booking.totalAmount;
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_u`,
        userId: user.id,
        bookingId: booking.id,
        type: 'DEBIT',
        amount: booking.totalAmount,
        paymentMethod: 'WALLET',
        status: 'SUCCESS',
        notes: `Paid for booking ${booking.bookingReference}: ${experience.title}`
      });
    } else {
      // Mock Razorpay payment
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_u`,
        userId: user.id,
        bookingId: booking.id,
        type: 'DEBIT',
        amount: booking.totalAmount,
        paymentMethod: 'MOCK_RAZORPAY',
        status: 'SUCCESS',
        gatewayTransactionId: gatewayPaymentId || `pay_rzp_mock_${Date.now()}`,
        notes: `Card/UPI payment via Razorpay for ${booking.bookingReference}`
      });
    }

    // Credit provider earnings
    if (providerUser) {
      providerUser.walletBalance += booking.providerEarnings;
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_p`,
        userId: providerUser.id,
        bookingId: booking.id,
        type: 'CREDIT',
        amount: booking.providerEarnings,
        paymentMethod: 'WALLET',
        status: 'SUCCESS',
        notes: `Earnings from booking ${booking.bookingReference} (Platform fee ₹${booking.platformFee} deducted)`
      });
    }

    // Convert locked seats to booked seats
    if (slot) {
      slot.lockedSeats = Math.max(0, slot.lockedSeats - booking.numTickets);
      slot.bookedSeats += booking.numTickets;
    }

    booking.status = 'CONFIRMED';
    booking.lockExpiresAt = null;
    booking.updatedAt = now.toISOString();

    // Trigger in-app notifications
    await createNotification({
      userId: user.id,
      title: 'Booking Confirmed! 🎫',
      message: `Your experience '${experience.title}' is confirmed (Ref: ${booking.bookingReference}) for ${slot.date} at ${slot.startTime}.`,
      type: 'BOOKING',
      metadata: { bookingReference: booking.bookingReference, bookingId: booking.id }
    });

    if (providerUser) {
      await createNotification({
        userId: providerUser.id,
        title: 'New Booking Received! 👥',
        message: `${booking.numTickets} ticket(s) reserved for '${experience.title}' on ${slot.date} (${slot.startTime}). Earnings: ₹${booking.providerEarnings}`,
        type: 'BOOKING',
        metadata: { bookingReference: booking.bookingReference, bookingId: booking.id }
      });
    }

    return {
      success: true,
      booking,
      walletBalance: user.walletBalance,
      reference: booking.bookingReference
    };
  });
};

/**
 * Handle Cancellations with tiered refund policy:
 * - > 24h before slot: 100% refund
 * - 12h to 24h before: 50% refund
 * - < 12h before: 0% refund
 */
export const cancelBooking = async ({ userId, bookingId, reason = 'Customer request', isAdmin = false }) => {
  return await transaction(async () => {
    const booking = db.bookings.findById(bookingId);
    if (!booking) {
      throw { statusCode: 404, message: 'Booking not found' };
    }
    if (!isAdmin && booking.userId !== userId) {
      throw { statusCode: 403, message: 'Unauthorized' };
    }
    if (booking.status !== 'CONFIRMED') {
      throw { statusCode: 400, message: `Cannot cancel a booking with status '${booking.status}'` };
    }

    const slot = db.experienceSlots.findById(booking.slotId);
    const user = db.users.findById(booking.userId);
    const experience = db.experiences.findById(booking.experienceId);
    const provider = db.providerProfiles.findById(experience.providerId);
    const providerUser = db.users.findById(provider.userId);

    // Calculate hours remaining until slot
    let refundPercentage = 100;
    if (slot) {
      const slotDateTime = new Date(`${slot.date}T${slot.startTime}:00`);
      const now = new Date();
      const diffHours = (slotDateTime - now) / (1000 * 60 * 60);

      if (diffHours >= 24) {
        refundPercentage = 100;
      } else if (diffHours >= 12) {
        refundPercentage = 50;
      } else {
        refundPercentage = 0;
      }
    }

    if (isAdmin) {
      refundPercentage = 100; // Admin override
    }

    const refundAmount = Math.round((booking.totalAmount * (refundPercentage / 100)) * 100) / 100;
    const providerDebit = Math.round((booking.providerEarnings * (refundPercentage / 100)) * 100) / 100;

    // Refund to user's wallet
    if (refundAmount > 0) {
      user.walletBalance += refundAmount;
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_ref`,
        userId: user.id,
        bookingId: booking.id,
        type: 'REFUND',
        amount: refundAmount,
        paymentMethod: 'WALLET',
        status: 'SUCCESS',
        notes: `Refund (${refundPercentage}%) for cancelled booking ${booking.bookingReference}. Reason: ${reason}`
      });
    }

    // Deduct provider earnings proportionally
    if (providerUser && providerDebit > 0) {
      providerUser.walletBalance = Math.max(0, providerUser.walletBalance - providerDebit);
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_p_rev`,
        userId: providerUser.id,
        bookingId: booking.id,
        type: 'DEBIT',
        amount: providerDebit,
        paymentMethod: 'WALLET',
        status: 'SUCCESS',
        notes: `Earnings reversal for cancelled booking ${booking.bookingReference} (-₹${providerDebit})`
      });
    }

    // Release booked seats back to slot
    if (slot) {
      slot.bookedSeats = Math.max(0, slot.bookedSeats - booking.numTickets);
    }

    booking.status = refundAmount > 0 ? 'REFUNDED' : 'CANCELLED';
    booking.refundAmount = refundAmount;
    booking.updatedAt = new Date().toISOString();

    // Notifications
    await createNotification({
      userId: user.id,
      title: 'Booking Cancelled',
      message: `Booking ${booking.bookingReference} has been cancelled. Refund of ₹${refundAmount} (${refundPercentage}%) credited to your wallet.`,
      type: 'CANCELLATION',
      metadata: { bookingReference: booking.bookingReference, refundAmount }
    });

    if (providerUser) {
      await createNotification({
        userId: providerUser.id,
        title: 'Booking Cancellation Alert',
        message: `${booking.numTickets} ticket(s) for '${experience.title}' were cancelled. Reversal: ₹${providerDebit}.`,
        type: 'CANCELLATION',
        metadata: { bookingReference: booking.bookingReference }
      });
    }

    return {
      success: true,
      booking,
      refundAmount,
      refundPercentage,
      walletBalance: user.walletBalance
    };
  });
};
