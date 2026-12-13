import { db, initDb, persistDb } from './db.js';
import {
  seedUsers,
  seedProviders,
  seedHeritageSites,
  seedExperiences,
  seedExperienceSlots,
  seedFestivals,
  seedBookings,
  seedReviews,
  seedContentTranslations
} from './seedData.js';

export const runSeed = async () => {
  console.log('Seeding HeritageTrail database...');
  await initDb();

  const initialState = {
    users: seedUsers,
    providerProfiles: seedProviders,
    heritageSites: seedHeritageSites,
    experiences: seedExperiences,
    experienceSlots: seedExperienceSlots,
    bookings: seedBookings,
    walletTransactions: [
      {
        id: "tx_01",
        userId: "usr_tourist_01",
        bookingId: "book_01",
        type: "DEBIT",
        amount: 1598.0,
        paymentMethod: "MOCK_RAZORPAY",
        status: "SUCCESS",
        gatewayTransactionId: "pay_mock_982347101",
        notes: "Paid for Old City Food Walk",
        createdAt: "2026-10-25T10:05:00.000Z"
      },
      {
        id: "tx_02",
        userId: "usr_prov_01",
        bookingId: "book_01",
        type: "CREDIT",
        amount: 1438.2,
        paymentMethod: "WALLET",
        status: "SUCCESS",
        gatewayTransactionId: null,
        notes: "Earnings from Booking HT-2026-9A1F (minus 10% platform fee)",
        createdAt: "2026-10-25T10:05:01.000Z"
      }
    ],
    itineraries: [
      {
        id: "itin_01",
        userId: "usr_tourist_01",
        title: "Hyderabad Heritage & Culinary Weekend",
        startDate: "2026-11-01",
        endDate: "2026-11-03",
        estimatedCost: 2474.0,
        shareSlug: "hyderabad-heritage-weekend-x92",
        isPublic: true,
        createdAt: "2026-10-27T08:00:00.000Z",
        updatedAt: "2026-10-27T08:00:00.000Z"
      }
    ],
    itineraryItems: [
      {
        id: "item_01",
        itineraryId: "itin_01",
        dayNumber: 1,
        timeSlot: "Morning (09:30)",
        itemType: "SITE",
        siteId: "site_01",
        experienceId: null,
        festivalId: null,
        customNotes: "Clap at Balahisar gate, take golf cart to lower palace",
        cost: 25.0
      },
      {
        id: "item_02",
        itineraryId: "itin_01",
        dayNumber: 1,
        timeSlot: "Evening (18:00)",
        itemType: "EXPERIENCE",
        siteId: null,
        experienceId: "exp_01",
        festivalId: null,
        customNotes: "Food walk meeting at Nimrah Cafe",
        cost: 799.0
      }
    ],
    festivals: seedFestivals,
    reviews: seedReviews,
    notifications: [
      {
        id: "notif_01",
        userId: "usr_tourist_01",
        title: "Booking Confirmed! 🎉",
        message: "Your booking for 'Old City Hyderabadi Biryani & Midnight Food Trail' (Ref: HT-2026-9A1F) is confirmed for 2026-11-01.",
        type: "BOOKING",
        isRead: false,
        metadata: { bookingReference: "HT-2026-9A1F" },
        createdAt: "2026-10-25T10:05:00.000Z"
      },
      {
        id: "notif_02",
        userId: "usr_tourist_01",
        title: "Upcoming Festival Alert: Hyderabad Heritage Festival",
        message: "Hyderabad Heritage & Deccan Festival starts Nov 5 at Qutb Shahi Heritage Park. Add it to your trip planner!",
        type: "FESTIVAL",
        isRead: false,
        metadata: { festivalId: "fest_01" },
        createdAt: "2026-10-26T09:00:00.000Z"
      }
    ],
    contentTranslations: seedContentTranslations
  };

  await db._resetAll(initialState);
  console.log('✅ Database seeded successfully:');
  console.log(`- ${seedUsers.length} Users (Admin, 3 Providers, 2 Tourists)`);
  console.log(`- ${seedHeritageSites.length} Heritage Sites`);
  console.log(`- ${seedExperiences.length} Cultural Experiences`);
  console.log(`- ${seedExperienceSlots.length} Scheduled Slots`);
  console.log(`- ${seedFestivals.length} Cultural Festivals`);
  console.log(`- ${seedContentTranslations.length} Translations (EN, HI, TE)`);
};

if (process.argv[1]?.endsWith('seed.js')) {
  runSeed().catch(console.error);
}
