import { Router } from 'express';
import { requireAuth, optionalAuth, requireRole } from '../middleware/auth.middleware.js';

import * as authCtrl from '../controllers/auth.controller.js';
import * as siteCtrl from '../controllers/site.controller.js';
import * as expCtrl from '../controllers/experience.controller.js';
import * as bookingCtrl from '../controllers/booking.controller.js';
import * as providerCtrl from '../controllers/provider.controller.js';
import * as itinCtrl from '../controllers/itinerary.controller.js';
import * as reviewCtrl from '../controllers/review.controller.js';
import * as walletCtrl from '../controllers/wallet.controller.js';
import * as festivalCtrl from '../controllers/festival.controller.js';
import * as notifCtrl from '../controllers/notification.controller.js';
import * as recCtrl from '../controllers/recommendation.controller.js';

const router = Router();

// ================= AUTH ROUTES =================
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', requireAuth, authCtrl.getMe);
router.put('/auth/profile', requireAuth, authCtrl.updateProfile);

// ================= HERITAGE SITES =================
router.get('/sites', siteCtrl.getSites);
router.get('/sites/:identifier', siteCtrl.getSiteByIdOrSlug);
router.post('/sites', requireAuth, requireRole('ADMIN'), siteCtrl.createSite);
router.put('/sites/:id', requireAuth, requireRole('ADMIN'), siteCtrl.updateSite);

// ================= EXPERIENCES MARKETPLACE =================
router.get('/experiences', expCtrl.getExperiences);
router.get('/experiences/:identifier', expCtrl.getExperienceByIdOrSlug);
router.post('/experiences', requireAuth, requireRole('PROVIDER', 'ADMIN'), expCtrl.createExperience);

// ================= BOOKING & SEAT LOCKING =================
router.get('/bookings/slot-availability/:slotId', bookingCtrl.getSlotAvailability);
router.post('/bookings/lock-slot', requireAuth, bookingCtrl.lockSlot);
router.post('/bookings/confirm', requireAuth, bookingCtrl.confirmBooking);
router.post('/bookings/:id/cancel', requireAuth, bookingCtrl.cancelBooking);
router.get('/bookings/my-bookings', requireAuth, bookingCtrl.getMyBookings);
router.get('/bookings/:id', requireAuth, bookingCtrl.getBookingById);

// ================= LOCAL PROVIDER DASHBOARD =================
router.get('/provider/dashboard', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.getDashboard);
router.get('/provider/slots', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.getProviderSlots);
router.post('/provider/slots', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.createSlot);
router.get('/provider/slots/:slotId/attendees', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.getSlotAttendees);
router.post('/provider/payout-request', requireAuth, requireRole('PROVIDER'), providerCtrl.requestPayout);

// ================= ITINERARY PLANNER =================
router.get('/itineraries', requireAuth, itinCtrl.getMyItineraries);
router.get('/itineraries/share/:shareSlug', itinCtrl.getSharedItinerary);
router.get('/itineraries/:id', requireAuth, itinCtrl.getItineraryById);
router.post('/itineraries', requireAuth, itinCtrl.createItinerary);
router.post('/itineraries/:id/items', requireAuth, itinCtrl.addItemToItinerary);
router.delete('/itineraries/:id/items/:itemId', requireAuth, itinCtrl.deleteItem);

// ================= REVIEWS & RATINGS =================
router.get('/reviews', reviewCtrl.getReviews);
router.post('/reviews', requireAuth, reviewCtrl.submitReview);
router.put('/reviews/:id/moderate', requireAuth, requireRole('ADMIN'), reviewCtrl.moderateReview);

// ================= WALLET & MOCK PAYMENTS =================
router.get('/wallet', requireAuth, walletCtrl.getWallet);
router.post('/wallet/top-up', requireAuth, walletCtrl.topUpWallet);
router.post('/wallet/transfer', requireAuth, walletCtrl.transferMoney);
router.post('/payments/razorpay/order', requireAuth, walletCtrl.createRazorpayOrder);

// ================= FESTIVALS & EVENTS =================
router.get('/festivals', festivalCtrl.getFestivals);
router.get('/festivals/:id', festivalCtrl.getFestivalById);
router.post('/festivals', requireAuth, requireRole('ADMIN'), festivalCtrl.createFestival);

// ================= NOTIFICATIONS =================
router.get('/notifications', requireAuth, notifCtrl.getNotifications);
router.put('/notifications/:id/read', requireAuth, notifCtrl.markAsRead);
router.put('/notifications/mark-all-read', requireAuth, notifCtrl.markAllRead);

// ================= SMART RECOMMENDATIONS =================
router.get('/recommendations', optionalAuth, recCtrl.getRecommendations);

export default router;
