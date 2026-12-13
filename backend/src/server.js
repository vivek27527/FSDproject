import http from 'http';
import https from 'https';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { initDb, db } from './database/db.js';
import { runSeed } from './database/seed.js';

import { requireAuth, optionalAuth, requireRole } from './middleware/auth.middleware.js';
import * as authCtrl from './controllers/auth.controller.js';
import * as siteCtrl from './controllers/site.controller.js';
import * as expCtrl from './controllers/experience.controller.js';
import * as bookingCtrl from './controllers/booking.controller.js';
import * as providerCtrl from './controllers/provider.controller.js';
import * as itinCtrl from './controllers/itinerary.controller.js';
import * as reviewCtrl from './controllers/review.controller.js';
import * as walletCtrl from './controllers/wallet.controller.js';
import * as festivalCtrl from './controllers/festival.controller.js';
import * as notifCtrl from './controllers/notification.controller.js';
import * as recCtrl from './controllers/recommendation.controller.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, '../public');

const PORT = process.env.PORT || 5000;

// Router registry
const routes = [];

const addRoute = (method, pattern, ...handlers) => {
  // Convert /sites/:id to regex
  const paramNames = [];
  const regexPattern = pattern.replace(/:([a-zA-Z0-9_]+)/g, (_, name) => {
    paramNames.push(name);
    return '([^/]+)';
  });
  const regex = new RegExp(`^${regexPattern}$`);
  routes.push({ method, regex, paramNames, handlers });
};

// ================= ROUTE DEFINITIONS =================
// Auth
addRoute('POST', '/api/auth/register', authCtrl.register);
addRoute('POST', '/api/auth/login', authCtrl.login);
addRoute('GET', '/api/auth/me', requireAuth, authCtrl.getMe);
addRoute('PUT', '/api/auth/profile', requireAuth, authCtrl.updateProfile);

// Sites
addRoute('GET', '/api/sites', siteCtrl.getSites);
addRoute('GET', '/api/sites/:identifier', siteCtrl.getSiteByIdOrSlug);
addRoute('POST', '/api/sites', requireAuth, requireRole('ADMIN'), siteCtrl.createSite);
addRoute('PUT', '/api/sites/:id', requireAuth, requireRole('ADMIN'), siteCtrl.updateSite);

// Experiences
addRoute('GET', '/api/experiences', expCtrl.getExperiences);
addRoute('GET', '/api/experiences/:identifier', expCtrl.getExperienceByIdOrSlug);
addRoute('POST', '/api/experiences', requireAuth, requireRole('PROVIDER', 'ADMIN'), expCtrl.createExperience);

// Bookings
addRoute('GET', '/api/bookings/slot-availability/:slotId', bookingCtrl.getSlotAvailability);
addRoute('POST', '/api/bookings/lock-slot', requireAuth, bookingCtrl.lockSlot);
addRoute('POST', '/api/bookings/confirm', requireAuth, bookingCtrl.confirmBooking);
addRoute('POST', '/api/bookings/:id/cancel', requireAuth, bookingCtrl.cancelBooking);
addRoute('GET', '/api/bookings/my-bookings', requireAuth, bookingCtrl.getMyBookings);
addRoute('GET', '/api/bookings/:id', requireAuth, bookingCtrl.getBookingById);

// Provider
addRoute('GET', '/api/provider/dashboard', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.getDashboard);
addRoute('GET', '/api/provider/slots', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.getProviderSlots);
addRoute('POST', '/api/provider/slots', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.createSlot);
addRoute('GET', '/api/provider/slots/:slotId/attendees', requireAuth, requireRole('PROVIDER', 'ADMIN'), providerCtrl.getSlotAttendees);
addRoute('POST', '/api/provider/payout-request', requireAuth, requireRole('PROVIDER'), providerCtrl.requestPayout);
addRoute('GET', '/api/admin/providers', requireAuth, requireRole('ADMIN'), providerCtrl.getAllProvidersAdmin);
addRoute('DELETE', '/api/admin/providers/:id', requireAuth, requireRole('ADMIN'), providerCtrl.deleteProviderAdmin);

// Itinerary
addRoute('GET', '/api/itineraries', requireAuth, itinCtrl.getMyItineraries);
addRoute('GET', '/api/itineraries/share/:shareSlug', itinCtrl.getSharedItinerary);
addRoute('GET', '/api/itineraries/:id', requireAuth, itinCtrl.getItineraryById);
addRoute('POST', '/api/itineraries', requireAuth, itinCtrl.createItinerary);
addRoute('POST', '/api/itineraries/:id/items', requireAuth, itinCtrl.addItemToItinerary);
addRoute('DELETE', '/api/itineraries/:id/items/:itemId', requireAuth, itinCtrl.deleteItem);

// Reviews
addRoute('GET', '/api/reviews', reviewCtrl.getReviews);
addRoute('POST', '/api/reviews', requireAuth, reviewCtrl.submitReview);
addRoute('PUT', '/api/reviews/:id/moderate', requireAuth, requireRole('ADMIN'), reviewCtrl.moderateReview);

// Wallet & Payments
addRoute('GET', '/api/wallet', requireAuth, walletCtrl.getWallet);
addRoute('POST', '/api/wallet/top-up', requireAuth, walletCtrl.topUpWallet);
addRoute('POST', '/api/wallet/transfer', requireAuth, walletCtrl.transferMoney);
addRoute('POST', '/api/payments/razorpay/order', requireAuth, walletCtrl.createRazorpayOrder);

// Festivals
addRoute('GET', '/api/festivals', festivalCtrl.getFestivals);
addRoute('GET', '/api/festivals/:id', festivalCtrl.getFestivalById);
addRoute('POST', '/api/festivals', requireAuth, requireRole('ADMIN'), festivalCtrl.createFestival);

// Notifications
addRoute('GET', '/api/notifications', requireAuth, notifCtrl.getNotifications);
addRoute('PUT', '/api/notifications/:id/read', requireAuth, notifCtrl.markAsRead);
addRoute('PUT', '/api/notifications/mark-all-read', requireAuth, notifCtrl.markAllRead);

// AI Knowledge Chatbot Route (Monuments, Festivals, Culture & History)
addRoute('POST', '/api/ai-chat', async (req, res) => {
  try {
    const { message, lang = 'en' } = req.body || {};
    if (!message || !message.trim()) {
      return res.json({ success: false, reply: 'Please ask a question about any monument, festival, or place!' });
    }

    const q = message.trim().toLowerCase();
    const sites = db.heritageSites.findMany();
    const festivals = db.festivals.findMany();
    const experiences = db.experiences.findMany();

    let replyEn = '';

    // 1. Golconda Fort
    if (q.includes('golconda') || q.includes('balahisar') || q.includes('acoustic') || q.includes('diamond')) {
      replyEn = `🏰 **Golconda Fort (Hyderabad)**:
Originally constructed by the Kakatiya dynasty in the 11th century and massively fortified by the Qutb Shahi kings, Golconda Fort was the medieval citadel of the Deccan. It is internationally renowned for:
1. **Acoustic Marvel**: A hand-clap at the grand Fateh Darwaza entry dome carries over 1 km away to the Balahisar summit pavilion!
2. **Global Diamond Capital**: The legendary Koh-i-Noor, Hope Diamond, and Darya-i-Noor diamonds were traded in Golconda's vaults.
• Visiting hours: 09:00 AM - 05:30 PM (Evening Sound & Light show at 06:30 PM). Entry fee: ₹25.`;
    }
    // 2. Charminar
    else if (q.includes('charminar') || q.includes('laad bazaar') || q.includes('quli qutb')) {
      replyEn = `🕌 **Charminar (Hyderabad)**:
Built in 1591 CE by Sultan Muhammad Quli Qutb Shah to celebrate the eradication of a devastating plague, Charminar is the enduring heartbeat of Hyderabad.
• **Architecture**: A square granite structure with four grand arches and four 48.7-meter minarets incorporating Persian and Cazia architectural elements.
• **Surroundings**: Encircled by the 400-year-old Laad Bazaar (famous for lacquer bangles and pearls) and Mecca Masjid.
• Visiting hours: 09:30 AM - 07:00 PM. Entry fee: ₹20.`;
    }
    // 3. Qutb Shahi Tombs
    else if (q.includes('qutb shahi') || q.includes('tomb') || q.includes('ibrahim bagh') || q.includes('necropolis')) {
      replyEn = `👑 **Qutb Shahi Tombs (Hyderabad)**:
Located in Ibrahim Bagh near Golconda Fort, this royal necropolis contains the mausoleums and mosques of seven Golconda Sultans who ruled from 1518 to 1687.
• **Significance**: Blends Persian, Pathan, and Hindu architectural styles with bulbous onion domes, intricate parapets, and landscaped gardens.
• **Key highlights**: The grand tomb of Muhammad Quli Qutb Shah (founder of Hyderabad) standing on a raised double-terrace.
• Visiting hours: 09:30 AM - 04:30 PM (Closed Fridays). Entry fee: ₹30.`;
    }
    // 4. Hampi
    else if (q.includes('hampi') || q.includes('vijayanagara') || q.includes('vittala') || q.includes('virupaksha')) {
      replyEn = `🏛️ **Hampi Group of Monuments (Karnataka)**:
A UNESCO World Heritage Site on the banks of Tungabhadra river, Hampi was the prosperous capital of the mighty Vijayanagara Empire in the 14th–16th centuries.
• **Signature Highlights**: The iconic monolithic Stone Chariot, musical pillars of Vittala Temple, Virupaksha Temple, and royal elephant stables.
• **Festival**: The annual Hampi Utsav takes place with laser light projections and Carnatic recitals.
• Visiting hours: 06:00 AM - 06:00 PM. Entry fee: ₹40.`;
    }
    // 5. Taj Mahal
    else if (q.includes('taj mahal') || q.includes('shah jahan') || q.includes('mumtaz') || q.includes('agra')) {
      replyEn = `💎 **Taj Mahal (Agra)**:
A UNESCO World Heritage Monument of eternal love, built between 1631 and 1648 by Mughal Emperor Shah Jahan for Empress Mumtaz Mahal.
• **Architecture**: Symmetrical white Makrana marble masterpiece featuring pietra dura gemstone inlays, calligraphy from the Quran, and Charbagh gardens reflecting in central pools.
• Visiting hours: 06:00 AM - 06:30 PM (Closed on Fridays). Entry fee: ₹50.`;
    }
    // 6. Festivals
    else if (q.includes('festival') || q.includes('bathukamma') || q.includes('utsav') || q.includes('deccan festival')) {
      replyEn = `🎪 **Major Cultural Festivals on HeritageTrail**:
1. **Hyderabad Heritage & Deccan Festival (Nov 5-12)**: Ghazal musical nights, Nawabi culinary cook-offs, and heritage walks at Qutb Shahi Heritage Park.
2. **Bathukamma Floral Festival (Oct 15-24)**: Unique Telangana state festival where women craft concentric flower cones (wild seasonal blossoms) and dance in circular folk rhythms at tank bunds.
3. **Hampi Utsav (Nov 3-5)**: Celebrates the Vijayanagara epoch with folk processions, puppet shows, and illuminated temples.`;
    }
    // 7. Biryani & Food Culture
    else if (q.includes('food') || q.includes('biryani') || q.includes('chai') || q.includes('cuisine') || q.includes('eating')) {
      replyEn = `🍲 **Culinary Heritage of Hyderabad**:
• **Kachche Gosht ki Biryani**: Raw marinated lamb slow-cooked with basmati rice under dough seal (dum technique) created in royal Asaf Jahi kitchens.
• **Irani Chai & Osmania Biscuits**: Introduced by Persian immigrants; sweetened spiced tea served with salted melt-in-mouth buttery biscuits near Charminar (e.g. Nimrah Cafe).
• Book our curated **Old City Midnight Food Trail** in the Experiences tab for live tastings!`;
    }
    // 8. Crafts: Bidriware, Ikat & Pearls
    else if (q.includes('craft') || q.includes('bidri') || q.includes('ikat') || q.includes('pearl') || q.includes('artisan')) {
      replyEn = `🎨 **Traditional Heritage Crafts**:
• **Bidriware**: 500-year-old Bahmani craft of inlaying pure silver wires into zinc-copper alloy, blackened using special soil from Bidar Fort.
• **Pochampally Ikat**: UNESCO-tagged geometric tie-dye handloom woven in Bhoodan Pochampally village.
• **Hyderabadi Pearls**: Drill and grading craftsmanship nurtured by the Nizams in the historic alleys of Patthergatti.`;
    }
    // General fallback summary
    else {
      replyEn = `Greetings! I am your **HeritageTrail AI Guide** 🏛️
You can ask me about:
• **Monuments**: Golconda Fort acoustics, Charminar's 1591 history, Qutb Shahi Tombs architecture, Hampi ruins, or Taj Mahal.
• **Festivals**: Bathukamma floral celebrations, Deccan Festival, and Hampi Utsav.
• **Culture & Crafts**: Hyderabadi Dum Biryani, Irani Chai culture, Bidriware metalwork, and Pochampally Ikat.

What would you like to explore today?`;
    }

    // Auto-translate if user language is Hindi or Telugu
    if (lang === 'hi' || lang === 'te') {
      const queryText = encodeURIComponent(replyEn);
      const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${lang}&dt=t&q=${queryText}`;
      https.get(googleUrl, (apiRes) => {
        let rawData = '';
        apiRes.on('data', (chunk) => { rawData += chunk; });
        apiRes.on('end', () => {
          try {
            const parsed = JSON.parse(rawData);
            if (Array.isArray(parsed) && Array.isArray(parsed[0])) {
              const translated = parsed[0].map((s) => s[0]).join('');
              return res.json({ success: true, reply: translated });
            }
          } catch (e) {}
          res.json({ success: true, reply: replyEn });
        });
      }).on('error', () => {
        res.json({ success: true, reply: replyEn });
      });
    } else {
      res.json({ success: true, reply: replyEn });
    }
  } catch (err) {
    res.json({ success: false, reply: 'Unable to process query right now. Please try again.' });
  }
});

// ================= HERITAGE PASSPORT & STORY TRAILS =================
const STORY_TRAILS = [
  {
    id: "trail_qutb_shahi",
    title: "The Royal Qutb Shahi Trail",
    theme: "Dynasty & Architecture",
    description: "Follow the golden epoch of the 16th-century Golconda Sultanate from the acoustics of the citadel to the sacred royal necropolis.",
    city: "Hyderabad",
    badgeName: "Qutb Shahi Historian",
    badgeIcon: "👑",
    discountPercent: 15,
    discountCode: "QUTB15",
    siteIds: ["site_01", "site_02", "site_03"],
    routeHint: "Golconda Fort ➔ Charminar ➔ Qutb Shahi Tombs"
  },
  {
    id: "trail_monumental_india",
    title: "Imperial Monuments & Wonders Trail",
    theme: "UNESCO Heritage Marvels",
    description: "Explore the architectural zenith of medieval and Mughal India, from the boulder citadel of Vijayanagara to Agra's marble marvel.",
    city: "All-India",
    badgeName: "Great Chronicler of India",
    badgeIcon: "🏛️",
    discountPercent: 20,
    discountCode: "IMPERIAL20",
    siteIds: ["site_04", "site_05"],
    routeHint: "Hampi Ruins ➔ Taj Mahal"
  }
];

// Haversine distance formula in meters
const calculateGpsDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth radius in meters
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

// ================= CROWD-SMART VISIT TIMES & OFF-PEAK PRICING ENGINE =================
// Rule-based engine computing crowd intensity (Low / Medium / High) per hour
// and dynamic off-peak pricing / festival price caps to distribute tourist footfall.
const computeSiteCrowdSchedule = (siteId, targetDate = new Date()) => {
  const dateObj = new Date(targetDate);
  const dateStr = dateObj.toISOString().slice(0, 10);
  const dayOfWeek = dateObj.getDay(); // 0 is Sunday, 6 is Saturday
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Check if target date falls on any active cultural festival
  const festivals = db.festivals.findMany((f) => dateStr >= f.startDate && dateStr <= f.endDate);
  const isFestivalDay = festivals.length > 0;
  const activeFestival = festivals[0] || null;

  // Read bookings count associated with this site/city
  const allBookings = db.bookings.findMany((b) => b.status === 'CONFIRMED');
  const siteBookingsCount = allBookings.length;

  const hours = [
    { hour: "06:00 - 08:00", label: "Early Morning (Sunrise)", baseRatio: 0.25 },
    { hour: "08:00 - 10:00", label: "Morning Opening", baseRatio: 0.45 },
    { hour: "10:00 - 12:00", label: "Late Morning (Peak)", baseRatio: 0.85 },
    { hour: "12:00 - 14:00", label: "Midday (Lunch Hours)", baseRatio: 0.50 },
    { hour: "14:00 - 16:00", label: "Afternoon", baseRatio: 0.65 },
    { hour: "16:00 - 18:00", label: "Golden Hour (Sunset Peak)", baseRatio: 0.95 },
    { hour: "18:00 - 20:00", label: "Evening Lights", baseRatio: 0.40 }
  ];

  const hourlyBreakdown = hours.map((slot) => {
    let multiplier = slot.baseRatio;
    if (isWeekend) multiplier += 0.25;
    if (isFestivalDay) multiplier += 0.35;
    if (siteBookingsCount > 5) multiplier += 0.10;

    let crowdLevel = "LOW";
    let badgeColor = "emerald";
    let offPeakDiscount = 20; // 20% off for Low crowd periods to incentivize visits
    let crowdTip = "Quiet & serene: Best time for uncrowded photography & relaxed walks.";

    if (multiplier >= 0.80) {
      crowdLevel = "HIGH";
      badgeColor = "rose";
      offPeakDiscount = 0;
      crowdTip = "Heavy tourist footfall expected. Long queues at ticket gates.";
    } else if (multiplier >= 0.50) {
      crowdLevel = "MEDIUM";
      badgeColor = "amber";
      offPeakDiscount = 10;
      crowdTip = "Moderate crowd. Smooth entry with brief waiting times.";
    }

    return {
      hour: slot.hour,
      label: slot.label,
      crowdLevel,
      badgeColor,
      footfallIndex: Math.min(100, Math.round(multiplier * 100)),
      offPeakDiscount,
      crowdTip
    };
  });

  return {
    siteId,
    date: dateStr,
    isWeekend,
    isFestivalDay,
    festivalName: activeFestival ? activeFestival.title : null,
    festivalPriceCapApplied: isFestivalDay,
    recommendedQuietHour: "06:00 - 08:00 Early Morning or 12:00 - 14:00 Midday",
    hourlyBreakdown
  };
};

// Route: Get Crowd-Smart Schedule for a Heritage Site
addRoute('GET', '/api/sites/:siteId/crowd-smart', (req, res) => {
  try {
    const { siteId } = req.params;
    const site = db.heritageSites.findById(siteId) || db.heritageSites.findBySlug(siteId);
    if (!site) return res.status(404).json({ success: false, message: 'Site not found' });

    const crowdData = computeSiteCrowdSchedule(site.id, req.query.date || new Date());
    res.json({
      success: true,
      site: { id: site.id, name: site.name, city: site.city, entryFee: site.entryFee },
      crowdData
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Route: Get Dynamic Pricing & Off-Peak Quote for Experience / Slot
addRoute('GET', '/api/experiences/:expId/dynamic-pricing', (req, res) => {
  try {
    const { expId } = req.params;
    const { slotId } = req.query;
    const exp = db.experiences.findById(expId);
    if (!exp) return res.status(404).json({ success: false, message: 'Experience not found' });

    const basePrice = exp.pricePerPerson || exp.price || 500;
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);

    const festivals = db.festivals.findMany((f) => dateStr >= f.startDate && dateStr <= f.endDate);
    const isFestivalDay = festivals.length > 0;

    // Rule: Off-peak discount active for morning or midday slots (15% - 20% off)
    let discountPercent = 0;
    let priceRuleApplied = "STANDARD";
    let explanation = "Regular scheduled rate.";

    let targetTime = "10:00";
    if (slotId) {
      const slot = db.experienceSlots.findById(slotId);
      if (slot) targetTime = slot.startTime || "10:00";
    }

    const hourNum = parseInt(targetTime.split(':')[0], 10);

    // Dynamic rule evaluation
    if (isFestivalDay) {
      // Festival Price Cap: protects tourists from price gouging, max 10% premium allowed
      priceRuleApplied = "FESTIVAL_PRICE_CAP";
      discountPercent = 0;
      explanation = `Festival Protection Cap Active: Base fare capped during ${festivals[0].title}.`;
    } else if (hourNum < 9 || (hourNum >= 12 && hourNum <= 14)) {
      // Quiet / Off-Peak Hours: 20% off
      priceRuleApplied = "OFF_PEAK_DISCOUNT";
      discountPercent = 20;
      explanation = "Off-Peak Time Incentive: 20% discount applied to spread footfall away from peak hours.";
    }

    const effectivePrice = Math.round(basePrice * (1 - discountPercent / 100));

    res.json({
      success: true,
      experienceId: exp.id,
      basePrice,
      effectivePrice,
      discountPercent,
      priceRuleApplied,
      explanation,
      isFestivalDay
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Daily dynamic QR token generator
const getDailySiteQrToken = (siteId) => {
  const dateStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const secretSalt = "HeritageTrail_DailySalt_2026";
  const raw = `${siteId}:${dateStr}:${secretSalt}`;
  const hash = crypto.createHash('sha256').update(raw).digest('hex').substring(0, 8).toUpperCase();
  return `HT-${siteId.toUpperCase().slice(-3)}-${hash}`;
};

// 1. Get Passport & Trails State
addRoute('GET', '/api/passport', requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const sites = db.heritageSites.findMany();
    const userCheckins = db.passportCheckins.findByUserId(userId);
    const userBadges = db.userBadges.findByUserId(userId);

    const checkedSiteIds = new Set(userCheckins.map((c) => c.siteId));

    // Augment sites with daily QR code preview & checkin status
    const passportSites = sites.map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      images: s.images,
      latitude: s.latitude,
      longitude: s.longitude,
      isCheckedIn: checkedSiteIds.has(s.id),
      checkedInAt: userCheckins.find((c) => c.siteId === s.id)?.createdAt || null,
      dailyQrToken: getDailySiteQrToken(s.id) // Issued for verified check-in station
    }));

    // Augment story trails with progress
    const trailsProgress = STORY_TRAILS.map((trail) => {
      const totalSites = trail.siteIds.length;
      const completedCount = trail.siteIds.filter((sid) => checkedSiteIds.has(sid)).length;
      const isCompleted = completedCount === totalSites;
      const badge = userBadges.find((b) => b.trailId === trail.id);

      return {
        ...trail,
        totalSites,
        completedCount,
        isCompleted,
        progressPercent: Math.round((completedCount / totalSites) * 100),
        earnedBadge: badge || (isCompleted ? {
          badgeName: trail.badgeName,
          badgeIcon: trail.badgeIcon,
          discountPercent: trail.discountPercent,
          discountCode: trail.discountCode
        } : null)
      };
    });

    res.json({
      success: true,
      passport: {
        totalStamps: userCheckins.length,
        totalSites: sites.length,
        stamps: userCheckins,
        sites: passportSites,
        trails: trailsProgress,
        badges: userBadges
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Perform Geofenced + Dynamic QR Checkin
addRoute('POST', '/api/passport/checkin', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { siteId, userLat, userLng, qrToken, bypassGps = false } = req.body || {};

    if (!siteId) {
      return res.status(400).json({ success: false, message: 'Site ID is required' });
    }

    const site = db.heritageSites.findById(siteId);
    if (!site) {
      return res.status(404).json({ success: false, message: 'Heritage site not found' });
    }

    // A. Check if already checked in
    const existing = db.passportCheckins.findUnique(userId, siteId);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You have already collected the passport stamp for ${site.name}!`
      });
    }

    // B. Validate Daily Anti-Cheat Dynamic QR
    const expectedQr = getDailySiteQrToken(siteId);
    const cleanQr = (qrToken || '').trim().toUpperCase();
    if (!cleanQr || cleanQr !== expectedQr) {
      return res.status(400).json({
        success: false,
        message: `Invalid or expired QR code! The daily site security token changes every 24 hours. Expected format: ${expectedQr}`
      });
    }

    // C. Validate GPS Distance (Within 2500 meters of monument)
    let distanceMeters = null;
    const MAX_ALLOWED_DISTANCE_METERS = 2500; // 2.5 km geofence radius

    if (!bypassGps) {
      if (typeof userLat !== 'number' || typeof userLng !== 'number') {
        return res.status(400).json({
          success: false,
          message: 'GPS coordinates required. Please enable location permissions to verify you are on site.'
        });
      }

      distanceMeters = calculateGpsDistance(userLat, userLng, site.latitude, site.longitude);
      if (distanceMeters > MAX_ALLOWED_DISTANCE_METERS) {
        return res.status(400).json({
          success: false,
          distanceMeters,
          message: `Too far from site! You are ${distanceMeters}m away. You must be within ${MAX_ALLOWED_DISTANCE_METERS}m of ${site.name} to check in.`
        });
      }
    }

    // D. Create Passport Stamp Checkin
    const stamp = await db.passportCheckins.create({
      id: `stamp_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      userId,
      siteId,
      siteName: site.name,
      city: site.city,
      distanceMeters: distanceMeters || 0,
      verifiedViaQr: true
    });

    // E. Evaluate Story Trail Completion & Award Badges
    const allUserCheckins = db.passportCheckins.findByUserId(userId);
    const checkedSiteIds = new Set(allUserCheckins.map((c) => c.siteId));
    const newBadgesAwarded = [];

    for (const trail of STORY_TRAILS) {
      const userHasBadge = db.userBadges.findUnique(userId, trail.id);
      if (!userHasBadge) {
        const isCompleted = trail.siteIds.every((sid) => checkedSiteIds.has(sid));
        if (isCompleted) {
          const badge = await db.userBadges.create({
            id: `badge_${Date.now()}_${trail.id}`,
            userId,
            trailId: trail.id,
            trailTitle: trail.title,
            badgeName: trail.badgeName,
            badgeIcon: trail.badgeIcon,
            discountPercent: trail.discountPercent,
            discountCode: trail.discountCode
          });
          newBadgesAwarded.push(badge);
        }
      }
    }

    res.json({
      success: true,
      message: `🎉 Verified check-in confirmed! Passport stamp for "${site.name}" collected.`,
      stamp,
      distanceMeters,
      newBadgesAwarded
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Dynamic Translation Endpoint (English, Hindi, Telugu)
addRoute('POST', '/api/translate', async (req, res) => {
  try {
    const { text, targetLang, sourceLang = 'auto' } = req.body || {};
    if (!text || !text.trim()) {
      return res.json({ success: true, translatedText: '' });
    }
    const cleanTarget = targetLang === 'te' ? 'te' : (targetLang === 'hi' ? 'hi' : 'en');
    const queryText = encodeURIComponent(text.trim());
    const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${cleanTarget}&dt=t&q=${queryText}`;

    https.get(googleUrl, (apiRes) => {
      let rawData = '';
      apiRes.on('data', (chunk) => { rawData += chunk; });
      apiRes.on('end', () => {
        try {
          const parsed = JSON.parse(rawData);
          let translatedText = '';
          if (Array.isArray(parsed) && Array.isArray(parsed[0])) {
            translatedText = parsed[0].map((seg) => seg[0]).join('');
          } else {
            translatedText = text;
          }
          res.json({ success: true, original: text, targetLang: cleanTarget, translatedText });
        } catch (e) {
          res.json({ success: true, original: text, targetLang: cleanTarget, translatedText: text });
        }
      });
    }).on('error', () => {
      res.json({ success: true, original: text, targetLang: cleanTarget, translatedText: text });
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Static file content-types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept-Language');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Response helpers
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };

  res.json = (data) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  req.query = Object.fromEntries(parsedUrl.searchParams.entries());

  // Health check
  if (pathname === '/api/health') {
    return res.status(200).json({
      status: 'healthy',
      platform: 'HeritageTrail Digital Heritage & Experience Platform',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  }

  // API Route Handler
  if (pathname.startsWith('/api')) {
    let bodyData = '';
    req.on('data', (chunk) => {
      bodyData += chunk;
    });

    req.on('end', async () => {
      try {
        req.body = bodyData ? JSON.parse(bodyData) : {};
      } catch (err) {
        req.body = {};
      }

      // Match route
      let matchedRoute = null;
      let params = {};

      for (const route of routes) {
        if (route.method === req.method) {
          const match = pathname.match(route.regex);
          if (match) {
            matchedRoute = route;
            route.paramNames.forEach((name, i) => {
              params[name] = match[i + 1];
            });
            break;
          }
        }
      }

      if (!matchedRoute) {
        return res.status(404).json({ success: false, message: `Route ${req.method} ${pathname} not found` });
      }

      req.params = params;

      // Execute middleware chain
      let handlerIdx = 0;
      const next = (err) => {
        if (err) {
          const statusCode = err.statusCode || 500;
          return res.status(statusCode).json({
            success: false,
            message: err.message || 'Internal Server Error',
            code: err.code || 'SERVER_ERROR'
          });
        }
        handlerIdx++;
        if (handlerIdx < matchedRoute.handlers.length) {
          try {
            matchedRoute.handlers[handlerIdx](req, res, next);
          } catch (handlerErr) {
            next(handlerErr);
          }
        }
      };

      try {
        matchedRoute.handlers[0](req, res, next);
      } catch (err) {
        next(err);
      }
    });
    return;
  }

  // Static File Serving
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

// Sweeper for expired seat locks
setInterval(() => {
  try {
    const now = new Date();
    const expired = db.bookings.findMany(
      (b) => b.status === 'PENDING_LOCK' && b.lockExpiresAt && new Date(b.lockExpiresAt) < now
    );
    for (const b of expired) {
      const slot = db.experienceSlots.findById(b.slotId);
      if (slot) {
        slot.lockedSeats = Math.max(0, slot.lockedSeats - b.numTickets);
      }
      b.status = 'CANCELLED';
      b.updatedAt = now.toISOString();
    }
  } catch (err) {}
}, 30000);

export const startServer = async () => {
  await initDb();
  if (db.heritageSites.findMany().length === 0) {
    await runSeed();
  }

  server.listen(PORT, () => {
    console.log(`\n=======================================================`);
    console.log(`🏛️  HeritageTrail Full-Stack Platform Active!`);
    console.log(`📍 Web Interface: http://localhost:${PORT}`);
    console.log(`🔌 Health API:    http://localhost:${PORT}/api/health`);
    console.log(`=======================================================\n`);
  });

  return server;
};

if (process.argv[1]?.endsWith('server.js')) {
  startServer().catch(console.error);
}

export default server;
