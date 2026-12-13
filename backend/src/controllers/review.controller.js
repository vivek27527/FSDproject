import { db } from '../database/db.js';

export const getReviews = (req, res, next) => {
  try {
    const { targetType, targetId } = req.query;
    let reviews = db.reviews.findMany((r) => r.status === 'PUBLISHED');

    if (targetType && targetId) {
      reviews = db.reviews.findByTarget(targetType, targetId).filter((r) => r.status === 'PUBLISHED');
    }

    const enriched = reviews.map((r) => {
      const user = db.users.findById(r.userId);
      return {
        ...r,
        reviewerName: user ? user.name : 'Verified Traveler'
      };
    });

    res.json({ success: true, count: enriched.length, reviews: enriched });
  } catch (err) {
    next(err);
  }
};

export const submitReview = async (req, res, next) => {
  try {
    const { bookingId, targetType, siteId, experienceId, rating, comment, photos = [] } = req.body;

    if (!bookingId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Booking ID, rating (1-5) and comment are required' });
    }

    // Verify booking belongs to user and is CONFIRMED
    const booking = db.bookings.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Valid booking reference is required to review' });
    }
    if (booking.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'You can only review bookings you have personally experienced' });
    }
    if (booking.status !== 'CONFIRMED' && booking.status !== 'REFUNDED') {
      return res.status(400).json({ success: false, message: 'Reviews are only enabled for confirmed bookings' });
    }

    // Check if already reviewed
    const existing = db.reviews.findMany((r) => r.bookingId === bookingId);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'You have already submitted a review for this booking' });
    }

    const rev = await db.reviews.create({
      id: `rev_${Date.now()}`,
      userId: req.user.id,
      bookingId,
      targetType: targetType || (booking.experienceId ? 'EXPERIENCE' : 'SITE'),
      siteId: siteId || booking.siteId || null,
      experienceId: experienceId || booking.experienceId || null,
      rating: Math.min(5, Math.max(1, parseInt(rating, 10))),
      comment,
      photos,
      isVerifiedBooker: true,
      status: 'PUBLISHED'
    });

    // Update target experience/provider rating average
    if (rev.experienceId) {
      const allExpReviews = db.reviews.findByTarget('EXPERIENCE', rev.experienceId).filter((r) => r.status === 'PUBLISHED');
      const avg = allExpReviews.reduce((sum, r) => sum + r.rating, 0) / allExpReviews.length;
      await db.experiences.update(rev.experienceId, {
        ratingAvg: Math.round(avg * 10) / 10,
        ratingCount: allExpReviews.length
      });
    }

    res.status(201).json({ success: true, review: rev });
  } catch (err) {
    next(err);
  }
};

export const moderateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'PUBLISHED', 'FLAGGED', 'REMOVED'

    if (!['PUBLISHED', 'FLAGGED', 'REMOVED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const updated = await db.reviews.update(id, { status });
    if (!updated) return res.status(404).json({ success: false, message: 'Review not found' });

    res.json({ success: true, message: `Review status updated to ${status}`, review: updated });
  } catch (err) {
    next(err);
  }
};
