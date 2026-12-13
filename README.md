# HeritageTrail: Digital Heritage Tourism and Local Experience Booking Platform

An end-to-end full-stack web application for exploring digital cultural heritage sites, discovering local artisan and culinary experiences, planning custom itineraries, and reserving slots with real-time seat locking.

---

## 🌟 Core Modules & Architecture

1. **Heritage & Destination Explorer**:
   - Browse monuments, museums, forts, and cultural sites with images, descriptions, visiting hours, and entry fees.
   - Search and filter by city, type, and max fee.
   - **Accessibility Filters**: Wheelchair accessible, senior-friendly routes, restrooms, and seating availability.
   - **360° Virtual Tours & Audio Guides**: Interactive cylindrical panoramic viewer and synchronized audio guide narration with multilingual transcripts.

2. **Cultural Experiences Marketplace**:
   - Discover food walks, classical dance performances, handicraft workshops, festivals, and local guides.
   - Shows price, duration, languages spoken, capacity, provider profile, and verified traveler ratings.

3. **Booking & Reservation System**:
   - Real-time slot availability check.
   - **Transaction-Safe Atomic Seat Locking**: Prevents overbooking under high concurrency by locking seats for 10 minutes with live countdown.
   - Dual-wallet settlement with provider earnings and platform commission (10%).
   - **Tiered Cancellation & Refund Policy**:
     - > 24 hours before slot: 100% refund
     - 12 to 24 hours before slot: 50% refund
     - < 12 hours before slot: 0% refund

4. **Trip & Itinerary Planner**:
   - Create multi-day trips with custom titles and dates.
   - Arrange sites, experiences, and festivals by day and time slot.
   - Real-time total budget cost calculation.
   - Generate public shareable itinerary links (`/api/itineraries/share/:shareSlug`).

5. **Local Provider Dashboard**:
   - Provider overview: total earnings, total bookings, active experiences, wallet balance.
   - Schedule new date slots and view live attendee guest rosters.
   - Request payout withdrawals to registered UPI / bank accounts.

6. **Verified Reviews & Ratings**:
   - Restricted strictly to verified bookers who hold a confirmed booking.
   - 1-5 star ratings, text comments, and photo uploads with instant rating recalculation.
   - Admin moderation interface to publish, flag, or remove reviews.

7. **Payments & Digital Wallet**:
   - Built-in wallet with welcome credits for tourists.
   - Mock Razorpay payment gateway integration for test checkout.
   - Complete transaction ledger tracking credits, debits, refunds, and payouts.

8. **Multilingual Support (i18n)**:
   - Available in **English**, **Hindi (हिन्दी)**, and **Telugu (తెలుగు)**.
   - Dynamic content translations for site descriptions, experience titles, and audio transcripts stored in the database.

---

## 📁 Project Directory Structure

```
D:\fsd\
├── backend/
│   ├── prisma/
│   │   └── schema.prisma              # Complete Prisma Schema with relational models
│   ├── public/
│   │   ├── index.html                 # Complete responsive single-page web application
│   │   └── app.js                     # Multilingual client, 360 viewer, seat lock & booking
│   ├── src/
│   │   ├── controllers/               # Auth, Sites, Experiences, Bookings, Provider, Itinerary, Reviews, Wallet
│   │   ├── database/
│   │   │   ├── db.js                  # ACID transactional engine with mutex seat locking
│   │   │   ├── seedData.js            # 5 sites, 10 experiences, 3 providers, festivals, translations
│   │   │   └── seed.js                # Seed runner script
│   │   ├── middleware/                # JWT auth, role-based access control, input validation
│   │   ├── routes/                    # REST API routing table
│   │   ├── services/                  # Booking engine, seat lock sweeper, notifications
│   │   └── server.js                  # Zero-dependency HTTP server & Express entrypoint
│   ├── tests/
│   │   └── booking-concurrency.test.js # Concurrency & refund test suite (17/17 PASS)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── locales/                   # en.json, hi.json, te.json translation bundles
│   │   ├── App.jsx                    # React component shell
│   │   ├── main.jsx                   # React entry point
│   │   └── index.css                  # Tailwind styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## 🚀 How to Run the Project

### 1. Start the Server & Full-Stack Platform
Open terminal or PowerShell in `D:\fsd\backend`:
```powershell
cd D:\fsd\backend
node src/server.js
```

The server will automatically bootstrap the database and start:
```
=======================================================
🏛️  HeritageTrail Full-Stack Platform Active!
📍 Web Interface: http://localhost:5000
🔌 Health API:    http://localhost:5000/api/health
=======================================================
```

### 2. Open in Your Browser
Open: **[http://localhost:5000](http://localhost:5000)**

You can use the **Demo Role Switcher** banner at the top of the webpage to instantly test:
- **Tourist**: Rohan Varma (`rohan@gmail.com`)
- **Local Provider**: Mirza Farooq Baig (`farooq@deccanwalks.in`)
- **Admin**: Aarav Sharma (`admin@heritagetrail.com`)
- Password for all seed accounts: `Password@123`

---

## 🧪 Running the Concurrency & Refund Test Suite
In `D:\fsd\backend`:
```powershell
node tests/booking-concurrency.test.js
```
Expected output:
```
🧪 RUNNING HERITAGETRAIL TEST SUITE: CONCURRENCY & BOOKINGS
Test 1: Concurrent Seat Locking (10 parallel requests for 5 available seats)...
  ✅ PASS: Exactly 5 requests succeeded
  ✅ PASS: Exactly 5 requests failed with insufficient seats
  ✅ PASS: Locked seats in slot equals total capacity of 5
  ✅ PASS: Available seats is 0, overbooking completely prevented

Test 2: Booking Confirmation & Dual-Wallet Settlement...
  ✅ PASS: Booking confirmed successfully
  ✅ PASS: User wallet debited exactly ₹500
  ✅ PASS: Provider credited ₹450 (10% platform fee deducted)

Test 3: Cancellation Policy & Refund Calculation...
  ✅ PASS: Full 100% refund applied for >24h notice
  ✅ PASS: Booked seats released back to slot

Test 4: Expired Lock Auto-Release...
  ✅ PASS: Expired lock cleared automatically

🏁 TEST RESULTS: 17 PASSED, 0 FAILED
```
