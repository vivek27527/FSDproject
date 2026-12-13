import { db } from '../database/db.js';
import { verifyPassword } from './auth.controller.js';

export const getDashboard = (req, res, next) => {
  try {
    const provider = db.providerProfiles.findByUserId(req.user.id);
    if (!provider && req.user.role !== 'ADMIN') {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    const providerId = provider ? provider.id : req.query.providerId || 'prov_01';
    const myExperiences = db.experiences.findByProviderId(providerId);
    const expIds = myExperiences.map((e) => e.id);

    // Find all bookings for these experiences
    const bookings = db.bookings.findMany((b) => expIds.includes(b.experienceId));
    const confirmedBookings = bookings.filter((b) => b.status === 'CONFIRMED');

    const totalEarnings = confirmedBookings.reduce((sum, b) => sum + (b.providerEarnings || 0), 0);
    const totalTicketsSold = confirmedBookings.reduce((sum, b) => sum + (b.numTickets || 0), 0);

    // Upcoming slots
    const slots = db.experienceSlots.findMany((s) => expIds.includes(s.experienceId));

    res.json({
      success: true,
      stats: {
        totalEarnings,
        totalBookings: confirmedBookings.length,
        totalTicketsSold,
        activeExperiencesCount: myExperiences.length,
        walletBalance: req.user.walletBalance,
        ratingAvg: provider ? provider.ratingAvg : 4.9,
        ratingCount: provider ? provider.ratingCount : 0
      },
      experiences: myExperiences,
      recentBookings: bookings.slice(-10).reverse()
    });
  } catch (err) {
    next(err);
  }
};

export const getProviderSlots = (req, res, next) => {
  try {
    const provider = db.providerProfiles.findByUserId(req.user.id);
    const providerId = provider ? provider.id : 'prov_01';
    const experiences = db.experiences.findByProviderId(providerId);
    const expIds = experiences.map((e) => e.id);

    const slots = db.experienceSlots
      .findMany((s) => expIds.includes(s.experienceId))
      .map((s) => {
        const exp = experiences.find((e) => e.id === s.experienceId);
        return {
          ...s,
          experienceTitle: exp ? exp.title : 'Experience'
        };
      })
      .sort((a, b) => new Date(`${a.date}T${a.startTime}`) - new Date(`${b.date}T${b.startTime}`));

    res.json({ success: true, count: slots.length, slots });
  } catch (err) {
    next(err);
  }
};

export const createSlot = async (req, res, next) => {
  try {
    const { experienceId, date, startTime, endTime, totalCapacity } = req.body;
    if (!experienceId || !date || !startTime || !endTime || !totalCapacity) {
      return res.status(400).json({ success: false, message: 'All slot parameters are required' });
    }

    const exp = db.experiences.findById(experienceId);
    if (!exp) return res.status(404).json({ success: false, message: 'Experience not found' });

    const slot = await db.experienceSlots.create({
      id: `slot_${Date.now()}`,
      experienceId,
      date,
      startTime,
      endTime,
      totalCapacity: parseInt(totalCapacity, 10),
      bookedSeats: 0,
      lockedSeats: 0,
      isCancelled: false
    });

    res.status(201).json({ success: true, slot });
  } catch (err) {
    next(err);
  }
};

export const getSlotAttendees = (req, res, next) => {
  try {
    const { slotId } = req.params;
    const bookings = db.bookings.findMany(
      (b) => b.slotId === slotId && b.status === 'CONFIRMED'
    );

    const attendees = bookings.map((b) => {
      const user = db.users.findById(b.userId);
      return {
        bookingId: b.id,
        bookingReference: b.bookingReference,
        customerName: user ? user.name : 'Guest',
        customerPhone: user ? user.phone : null,
        tickets: b.numTickets,
        bookedAt: b.createdAt
      };
    });

    res.json({ success: true, count: attendees.length, attendees });
  } catch (err) {
    next(err);
  }
};

export const requestPayout = async (req, res, next) => {
  try {
    const { amount, upiId, password } = req.body;
    const payoutAmount = parseFloat(amount);
    if (isNaN(payoutAmount) || payoutAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid payout amount required' });
    }

    if (!password) {
      return res.status(400).json({ success: false, message: 'Account password is required to authorize payout transfer.' });
    }
    const isPasswordValid = verifyPassword(password, req.user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Incorrect password. Payout transfer not authorized.' });
    }

    if (req.user.walletBalance < payoutAmount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient wallet balance. Available: ₹${req.user.walletBalance}`
      });
    }

    req.user.walletBalance -= payoutAmount;
    await db.walletTransactions.create({
      id: `tx_${Date.now()}_payout`,
      userId: req.user.id,
      bookingId: null,
      type: 'PROVIDER_PAYOUT',
      amount: payoutAmount,
      paymentMethod: 'WALLET',
      status: 'SUCCESS',
      notes: `Payout transferred to UPI: ${upiId || 'registered account'}`
    });

    res.json({
      success: true,
      message: `Payout of ₹${payoutAmount} initiated successfully`,
      newBalance: req.user.walletBalance
    });
  } catch (err) {
    next(err);
  }
};

export const getAllProvidersAdmin = (req, res, next) => {
  try {
    const providers = db.providerProfiles.findMany().map((p) => {
      const user = db.users.findById(p.userId);
      const exps = db.experiences.findByProviderId(p.id);
      return {
        ...p,
        user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } : null,
        experiencesCount: exps.length,
        experiences: exps.map((e) => ({ id: e.id, title: e.title, category: e.category, price: e.price }))
      };
    });

    res.json({ success: true, count: providers.length, providers });
  } catch (err) {
    next(err);
  }
};

export const deleteProviderAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const provider = db.providerProfiles.findById(id);
    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider/Guide not found' });
    }

    const deleted = await db.providerProfiles.delete(id);
    if (!deleted) {
      return res.status(400).json({ success: false, message: 'Could not remove guide' });
    }

    res.json({
      success: true,
      message: `Guide "${provider.businessName}" and associated experience listings removed successfully`
    });
  } catch (err) {
    next(err);
  }
};
