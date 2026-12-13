import { initDb, db } from '../src/database/db.js';
import * as bookingService from '../src/services/booking.service.js';
import * as reviewCtrl from '../src/controllers/review.controller.js';

let passedTests = 0;
let failedTests = 0;

const assert = (condition, testName) => {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failedTests++;
  }
};

const runAllTests = async () => {
  console.log('\n======================================================');
  console.log('🧪 RUNNING HERITAGETRAIL TEST SUITE: CONCURRENCY & BOOKINGS');
  console.log('======================================================\n');

  await initDb();

  // Test setup: create test users and slot
  const testTourist = {
    id: `test_usr_${Date.now()}`,
    name: 'Test Concurrency Tourist',
    email: `tourist_${Date.now()}@test.com`,
    passwordHash: 'hash',
    role: 'TOURIST',
    walletBalance: 10000.0,
    interests: ['monuments']
  };
  await db.users.create(testTourist);

  const testProviderUser = {
    id: `test_prov_user_${Date.now()}`,
    name: 'Test Artisan Provider',
    email: `provider_${Date.now()}@test.com`,
    passwordHash: 'hash',
    role: 'PROVIDER',
    walletBalance: 0.0,
    interests: ['crafts']
  };
  await db.users.create(testProviderUser);

  const testProviderProfile = {
    id: `test_prov_${Date.now()}`,
    userId: testProviderUser.id,
    businessName: 'Artisan Crafts Guild',
    bio: 'Preserving Deccan Heritage',
    isVerified: true,
    commissionRate: 10.0,
    ratingAvg: 5.0,
    ratingCount: 0
  };
  await db.providerProfiles.create(testProviderProfile);

  const testExperience = {
    id: `test_exp_${Date.now()}`,
    providerId: testProviderProfile.id,
    title: 'Test Masterclass on Wood Carving',
    slug: `test-wood-carving-${Date.now()}`,
    category: 'HANDICRAFT_WORKSHOP',
    description: 'Testing slot booking concurrency',
    city: 'Hyderabad',
    pricePerPerson: 500.0,
    durationMinutes: 120,
    languages: ['English'],
    maxCapacity: 5,
    meetingPoint: 'Studio 101',
    images: [],
    accessibilityInfo: {},
    isActive: true,
    ratingAvg: 5.0,
    ratingCount: 0
  };
  await db.experiences.create(testExperience);

  // Slot with total capacity = 5
  const testSlot = {
    id: `test_slot_${Date.now()}`,
    experienceId: testExperience.id,
    date: '2026-11-20',
    startTime: '10:00',
    endTime: '12:00',
    totalCapacity: 5,
    bookedSeats: 0,
    lockedSeats: 0,
    isCancelled: false
  };
  await db.experienceSlots.create(testSlot);

  // -----------------------------------------------------------
  // TEST 1: Booking Concurrency & Zero-Overbooking Test
  // -----------------------------------------------------------
  console.log('Test 1: Concurrent Seat Locking (10 parallel requests for 5 available seats)...');
  const attempts = 10;
  const promises = [];

  for (let i = 0; i < attempts; i++) {
    promises.push(
      bookingService.lockSlot({
        userId: testTourist.id,
        slotId: testSlot.id,
        experienceId: testExperience.id,
        numTickets: 1
      }).then(
        (res) => ({ success: true, res }),
        (err) => ({ success: false, err })
      )
    );
  }

  const results = await Promise.all(promises);
  const successes = results.filter((r) => r.success);
  const failures = results.filter((r) => !r.success);

  assert(successes.length === 5, `Exactly 5 requests succeeded (got ${successes.length})`);
  assert(failures.length === 5, `Exactly 5 requests failed with insufficient seats (got ${failures.length})`);

  const availabilityAfter = bookingService.checkSlotAvailability(testSlot.id);
  assert(availabilityAfter.lockedSeats === 5, `Locked seats in slot equals total capacity of 5 (got ${availabilityAfter.lockedSeats})`);
  assert(availabilityAfter.availableSeats === 0, `Available seats is 0, overbooking completely prevented (got ${availabilityAfter.availableSeats})`);

  // -----------------------------------------------------------
  // TEST 2: Booking Confirmation, Payment & Platform Commission
  // -----------------------------------------------------------
  console.log('\nTest 2: Booking Confirmation & Dual-Wallet Settlement...');
  const firstBooking = successes[0].res.booking;
  const initialUserBalance = testTourist.walletBalance;
  const initialProviderBalance = testProviderUser.walletBalance;

  const confirmRes = await bookingService.confirmBooking({
    userId: testTourist.id,
    bookingId: firstBooking.id,
    paymentMethod: 'WALLET',
    password: 'Password@123'
  });

  assert(confirmRes.success === true, 'Booking confirmed successfully');
  assert(confirmRes.booking.status === 'CONFIRMED', 'Booking status is now CONFIRMED');

  const updatedUser = db.users.findById(testTourist.id);
  const updatedProviderUser = db.users.findById(testProviderUser.id);

  assert(
    updatedUser.walletBalance === initialUserBalance - 500.0,
    `User wallet debited exactly ₹500 (balance: ₹${updatedUser.walletBalance})`
  );
  assert(
    updatedProviderUser.walletBalance === initialProviderBalance + 450.0,
    `Provider credited ₹450 (ticket ₹500 minus 10% platform fee of ₹50)`
  );

  const slotAfterConfirm = db.experienceSlots.findById(testSlot.id);
  assert(slotAfterConfirm.bookedSeats === 1, `Slot bookedSeats transitioned to 1 (got ${slotAfterConfirm.bookedSeats})`);
  assert(slotAfterConfirm.lockedSeats === 4, `Slot lockedSeats decreased from 5 to 4 (got ${slotAfterConfirm.lockedSeats})`);

  // -----------------------------------------------------------
  // TEST 3: Cancellation & Dynamic Refund Calculation
  // -----------------------------------------------------------
  console.log('\nTest 3: Cancellation Policy & Refund Calculation...');
  // The test slot is scheduled for 2026-11-20 (> 24 hours in future), so refund should be 100%
  const cancelRes = await bookingService.cancelBooking({
    userId: testTourist.id,
    bookingId: firstBooking.id,
    reason: 'Schedule change'
  });

  assert(cancelRes.success === true, 'Cancellation request succeeded');
  assert(cancelRes.refundPercentage === 100, `Full 100% refund applied for >24h notice (got ${cancelRes.refundPercentage}%)`);
  assert(cancelRes.refundAmount === 500.0, `Refund amount is exactly ₹500 (got ₹${cancelRes.refundAmount})`);

  const userAfterRefund = db.users.findById(testTourist.id);
  assert(
    userAfterRefund.walletBalance === initialUserBalance,
    `User wallet restored to original balance ₹${initialUserBalance} (got ₹${userAfterRefund.walletBalance})`
  );

  const slotAfterCancel = db.experienceSlots.findById(testSlot.id);
  assert(slotAfterCancel.bookedSeats === 0, `Booked seats released back to slot (got ${slotAfterCancel.bookedSeats})`);

  // -----------------------------------------------------------
  // TEST 4: Expired Lock Sweeper
  // -----------------------------------------------------------
  console.log('\nTest 4: Expired Lock Auto-Release...');
  // Find second booking directly from DB and set its expiration timestamp to 1 hour ago
  const secondBookingId = successes[1].res.booking.id;
  const bookingInDb = db.bookings.findById(secondBookingId);
  bookingInDb.lockExpiresAt = new Date(Date.now() - 3600 * 1000).toISOString();

  // Availability check should auto-sweep the expired lock
  const availAfterExpire = bookingService.checkSlotAvailability(testSlot.id);
  assert(availAfterExpire.lockedSeats === 3, `Expired lock cleared automatically (lockedSeats: ${availAfterExpire.lockedSeats})`);
  assert(availAfterExpire.availableSeats === 2, `Available seats increased from 1 to 2 (availableSeats: ${availAfterExpire.availableSeats})`);

  // -----------------------------------------------------------
  // SUMMARY
  // -----------------------------------------------------------
  console.log('\n======================================================');
  console.log(`🏁 TEST RESULTS: ${passedTests} PASSED, ${failedTests} FAILED`);
  console.log('======================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
};

runAllTests().catch((err) => {
  console.error('Unhandled test failure:', err);
  process.exit(1);
});
