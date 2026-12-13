import { db } from '../database/db.js';
import * as bookingService from '../services/booking.service.js';

export const getSlotAvailability = (req, res, next) => {
  try {
    const { slotId } = req.params;
    const availability = bookingService.checkSlotAvailability(slotId);
    if (!availability) {
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }
    res.json({ success: true, availability });
  } catch (err) {
    next(err);
  }
};

export const lockSlot = async (req, res, next) => {
  try {
    const { slotId, experienceId, numTickets } = req.body;
    if (!slotId || !numTickets || numTickets < 1) {
      return res.status(400).json({ success: false, message: 'Valid slotId and numTickets (min 1) are required' });
    }

    const result = await bookingService.lockSlot({
      userId: req.user.id,
      slotId,
      experienceId,
      numTickets: parseInt(numTickets, 10)
    });

    res.status(200).json({
      success: true,
      message: 'Seats locked for 10 minutes. Please complete payment.',
      ...result
    });
  } catch (err) {
    next(err);
  }
};

export const confirmBooking = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod = 'WALLET', gatewayPaymentId, password } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required' });
    }

    const result = await bookingService.confirmBooking({
      userId: req.user.id,
      bookingId,
      paymentMethod,
      gatewayPaymentId,
      password
    });

    res.status(200).json({
      success: true,
      message: 'Booking confirmed successfully!',
      ...result
    });
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const isAdmin = req.user.role === 'ADMIN';
    const result = await bookingService.cancelBooking({
      userId: req.user.id,
      bookingId: id,
      reason: reason || 'Customer requested cancellation',
      isAdmin
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled and refund processed',
      ...result
    });
  } catch (err) {
    next(err);
  }
};

export const getMyBookings = (req, res, next) => {
  try {
    const bookings = db.bookings
      .findByUserId(req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const enriched = bookings.map((b) => {
      const exp = b.experienceId ? db.experiences.findById(b.experienceId) : null;
      const slot = b.slotId ? db.experienceSlots.findById(b.slotId) : null;
      const site = b.siteId ? db.heritageSites.findById(b.siteId) : null;
      const hasReviewed = db.reviews.findMany((r) => r.bookingId === b.id).length > 0;

      return {
        ...b,
        experience: exp ? { id: exp.id, title: exp.title, city: exp.city, meetingPoint: exp.meetingPoint, images: exp.images } : null,
        slot: slot ? { date: slot.date, startTime: slot.startTime, endTime: slot.endTime } : null,
        site: site ? { id: site.id, name: site.name, city: site.city } : null,
        hasReviewed
      };
    });

    res.json({ success: true, count: enriched.length, bookings: enriched });
  } catch (err) {
    next(err);
  }
};

export const getBookingById = (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = db.bookings.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const exp = booking.experienceId ? db.experiences.findById(booking.experienceId) : null;
    const slot = booking.slotId ? db.experienceSlots.findById(booking.slotId) : null;

    res.json({
      success: true,
      booking: {
        ...booking,
        experience: exp,
        slot
      }
    });
  } catch (err) {
    next(err);
  }
};
