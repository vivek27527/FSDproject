// Comprehensive Seed Data for HeritageTrail
// 5 Heritage Sites, 3 Local Providers, 10 Experiences, Slots, Festivals, Translations

export const seedUsers = [
  {
    id: "usr_admin_01",
    name: "Aarav Sharma (Admin)",
    email: "admin@heritagetrail.com",
    // hashed "Admin@123"
    passwordHash: "$2a$10$wT/tDk01a3n3bZ.q4Zc3cOCiKjH7gM2bK8g1Z2zB8m0v0/qF9d1a.",
    role: "ADMIN",
    phone: "+91 98765 00001",
    preferredLanguage: "en",
    walletBalance: 15000.0,
    interests: ["monuments", "culture", "conservation", "museums"]
  },
  {
    id: "usr_prov_01",
    name: "Mirza Farooq Baig",
    email: "farooq@deccanwalks.in",
    passwordHash: "$2a$10$wT/tDk01a3n3bZ.q4Zc3cOCiKjH7gM2bK8g1Z2zB8m0v0/qF9d1a.",
    role: "PROVIDER",
    phone: "+91 98765 11111",
    preferredLanguage: "en",
    walletBalance: 8400.0,
    interests: ["history", "food", "architecture"]
  },
  {
    id: "usr_prov_02",
    name: "Lakshmi Narayana",
    email: "lakshmi@telanganacrafts.org",
    passwordHash: "$2a$10$wT/tDk01a3n3bZ.q4Zc3cOCiKjH7gM2bK8g1Z2zB8m0v0/qF9d1a.",
    role: "PROVIDER",
    phone: "+91 98765 22222",
    preferredLanguage: "te",
    walletBalance: 12200.0,
    interests: ["handloom", "workshops", "crafts"]
  },
  {
    id: "usr_prov_03",
    name: "Ananya Deshpande",
    email: "ananya@natyamtrails.com",
    passwordHash: "$2a$10$wT/tDk01a3n3bZ.q4Zc3cOCiKjH7gM2bK8g1Z2zB8m0v0/qF9d1a.",
    role: "PROVIDER",
    phone: "+91 98765 33333",
    preferredLanguage: "en",
    walletBalance: 5600.0,
    interests: ["dance", "classical", "music", "festivals"]
  },
  {
    id: "usr_tourist_01",
    name: "Rohan Varma",
    email: "rohan@gmail.com",
    passwordHash: "$2a$10$wT/tDk01a3n3bZ.q4Zc3cOCiKjH7gM2bK8g1Z2zB8m0v0/qF9d1a.",
    role: "TOURIST",
    phone: "+91 98480 12345",
    preferredLanguage: "en",
    walletBalance: 3500.0,
    interests: ["food", "monuments", "photography"]
  },
  {
    id: "usr_tourist_02",
    name: "Sunita Reddy",
    email: "sunita@rediffmail.com",
    passwordHash: "$2a$10$wT/tDk01a3n3bZ.q4Zc3cOCiKjH7gM2bK8g1Z2zB8m0v0/qF9d1a.",
    role: "TOURIST",
    phone: "+91 98480 67890",
    preferredLanguage: "te",
    walletBalance: 1800.0,
    interests: ["temple", "handloom", "classical"]
  }
];

export const seedProviders = [
  {
    id: "prov_01",
    userId: "usr_prov_01",
    businessName: "Deccan Heritage Walks & Culinary Trails",
    bio: "Passionate historian and licensed storyteller curating immersive walks across Hyderabad's Charminar, Golconda, and royal Nawabi kitchens for over 12 years.",
    isVerified: true,
    commissionRate: 10.0,
    payoutAccount: { upiId: "farooq@okhdfcbank", bankName: "HDFC Bank", ifsc: "HDFC0001234" },
    ratingAvg: 4.9,
    ratingCount: 142
  },
  {
    id: "prov_02",
    userId: "usr_prov_02",
    businessName: "Telangana Artisan Guild & Handlooms",
    bio: "Master weaver collective dedicated to preserving Pochampally Ikat, Bidriware, and Pembarthi brass metal craft through hands-on masterclasses.",
    isVerified: true,
    commissionRate: 8.5,
    payoutAccount: { upiId: "lakshmi@oksbi", bankName: "SBI", ifsc: "SBIN0004567" },
    ratingAvg: 4.8,
    ratingCount: 98
  },
  {
    id: "prov_03",
    userId: "usr_prov_03",
    businessName: "Natyam Heritage Arts & Music",
    bio: "Classical Kuchipudi and Perini dance company offering curated temple performance evenings and interactive rhythm workshops in historic courtyard venues.",
    isVerified: true,
    commissionRate: 10.0,
    payoutAccount: { upiId: "ananya@okaxis", bankName: "Axis Bank", ifsc: "UTIB0007890" },
    ratingAvg: 4.9,
    ratingCount: 76
  }
];

export const seedHeritageSites = [
  {
    id: "site_01",
    name: "Golconda Fort",
    slug: "golconda-fort",
    city: "Hyderabad",
    state: "Telangana",
    siteType: "FORT",
    entryFee: 25.0,
    visitingHours: {
      open: "09:00",
      close: "17:30",
      soundAndLight: "18:30 - 20:30",
      closedOn: "None"
    },
    address: "Ibrahim Bagh, Hyderabad, Telangana 500008",
    latitude: 17.3833,
    longitude: 78.4011,
    images: [
      "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/3581369/pexels-photo-3581369.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    virtualTour360Url: "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=2000",
    audioGuideUrl: "https://actions.google.com/sounds/v1/ambiences/outdoor_evening.ogg",
    audioTranscript: {
      en: "Welcome to Golconda Fort, the medieval citadel of the Qutb Shahi dynasty. Stand under the grand dome of the Balahisar gate and clap your hands—the acoustic phenomenon carries the sound a kilometer away to the topmost pavilion.",
      hi: "गोलकोंडा किले में आपका स्वागत है। कुतुब शाही राजवंश का यह भव्य दुर्ग अपनी अनूठी वास्तुकला और ध्वनिकी (acoustics) के लिए दुनिया भर में प्रसिद्ध है।",
      te: "గోల్కొండ కోటకు స్వాగతం. కుతుబ్ షాహీ వంశ వైభవానికి ప్రతీకగా నిలిచిన ఈ చారిత్రక కోట తన విశిష్ట శబ్ద తరంగాల నిర్మాణంతో ప్రపంచ ప్రసిద్ధి చెందింది."
    },
    accessibilityInfo: {
      wheelchairAccessible: false,
      seniorFriendly: true,
      restroomsAvailable: true,
      seatingAvailable: true,
      notes: "Lower courtyard and acoustic gate are accessible; upper summit has steep granite steps. Golf carts available at base."
    },
    safetyCard: {
      nearestHospital: "Olive Hospital / Golconda Area Hospital",
      hospitalDistance: "1.2 km (5 mins)",
      hospitalPhone: "+91 40 2351 2345",
      policeStation: "Golconda Police Station, Bada Bazaar",
      policePhone: "+91 40 2785 3583",
      emergencyNumbers: {
        police: "100 / 112",
        ambulance: "108",
        womenHelpline: "1091",
        touristHelpline: "1363"
      },
      firstAidAvailable: true,
      securityBooth: "Main Gate (Fateh Darwaza) & Ticket Counter"
    },
    isActive: true
  },
  {
    id: "site_02",
    name: "Charminar",
    slug: "charminar",
    city: "Hyderabad",
    state: "Telangana",
    siteType: "MONUMENT",
    entryFee: 20.0,
    visitingHours: {
      open: "09:30",
      close: "19:00",
      closedOn: "None"
    },
    address: "Charminar Rd, Char Kaman, Ghansi Bazaar, Hyderabad 500002",
    latitude: 17.3616,
    longitude: 78.4747,
    images: [
      "https://images.pexels.com/photos/14595317/pexels-photo-14595317.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/11321242/pexels-photo-11321242.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    virtualTour360Url: "https://images.pexels.com/photos/14595317/pexels-photo-14595317.jpeg?auto=compress&cs=tinysrgb&w=2000",
    audioGuideUrl: "https://actions.google.com/sounds/v1/ambiences/market_crowd.ogg",
    audioTranscript: {
      en: "Built in 1591 by Muhammad Quli Qutb Shah to commemorate the eradication of plague, Charminar stands as Hyderabad's enduring global icon.",
      hi: "1591 में सुल्तान मुहम्मद कुली कुतुब शाह द्वारा निर्मित चारमीनार हैदराबाद की आत्मा और संस्कृति का प्रमुख केंद्र है।",
      te: "1591 లో ముహమ్మద్ కులీ కుతుబ్ షా నిర్మించిన చార్మినార్, భాగ్యనగర సంస్కృతికి మరియు చారిత్రక ప్రాభవానికి నిలువెత్తు నిదర్శనం."
    },
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      restroomsAvailable: true,
      seatingAvailable: true,
      notes: "Pedestrian plaza around Charminar is fully barrier-free. Spiral staircase to first tier is narrow."
    },
    safetyCard: {
      nearestHospital: "Osmania General Hospital, Afzal Gunj",
      hospitalDistance: "900 meters (4 mins)",
      hospitalPhone: "+91 40 2460 0121",
      policeStation: "Charminar Police Station, Pathergatti",
      policePhone: "+91 40 2785 3574",
      emergencyNumbers: {
        police: "100 / 112",
        ambulance: "108",
        womenHelpline: "1091",
        touristHelpline: "1363"
      },
      firstAidAvailable: true,
      securityBooth: "Pedestrian Plaza Police Outpost & Helpdesk"
    },
    isActive: true
  },
  {
    id: "site_03",
    name: "Qutb Shahi Tombs",
    slug: "qutb-shahi-tombs",
    city: "Hyderabad",
    state: "Telangana",
    siteType: "CULTURAL_SITE",
    entryFee: 30.0,
    visitingHours: {
      open: "09:30",
      close: "16:30",
      closedOn: "Friday"
    },
    address: "Ibrahim Bagh, close to Golconda Fort, Hyderabad 500008",
    latitude: 17.3942,
    longitude: 78.3965,
    images: [
      "https://images.unsplash.com/photo-1667974442448-950dab8fbd82?auto=format&fit=crop&w=1200&q=80",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Qutb_Shahi_Tombs_Hyderabad_India.jpg/800px-Qutb_Shahi_Tombs_Hyderabad_India.jpg"
    ],
    virtualTour360Url: "https://images.unsplash.com/photo-1667974442448-950dab8fbd82?auto=format&fit=crop&w=2000&q=80",
    audioGuideUrl: "https://actions.google.com/sounds/v1/ambiences/garden_birds.ogg",
    audioTranscript: {
      en: "The Qutb Shahi Tombs constitute an extraordinary necropolis of domes and landscaped Persian gardens, combining Persian, Pathan, and Hindu architectural styles.",
      hi: "कुतुब शाही मकबरे सात सुल्तानों का राजसी विश्राम स्थल हैं, जहाँ इंडो-इस्लामिक और दक्कनी कला का संगम दिखाई देता है।",
      te: "కుతుబ్ షాహీ సమాధులు దక్కన్ వాస్తుశిల్పం, ఇండో-పర్షియన్ కళలకు అద్భుతమైన ప్రతీక. పచ్చని ఉద్యానవనాలతో కూడిన ప్రశాంతమైన ప్రదేశం."
    },
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      restroomsAvailable: true,
      seatingAvailable: true,
      notes: "Paved pathways connect all major mausoleums. Battery-operated shuttles available on-site."
    },
    safetyCard: {
      nearestHospital: "Care Hospital / Premier Hospital, Toli Chowki",
      hospitalDistance: "2.1 km (7 mins)",
      hospitalPhone: "+91 40 6165 6565",
      policeStation: "Golconda Police Station",
      policePhone: "+91 40 2785 3583",
      emergencyNumbers: {
        police: "100 / 112",
        ambulance: "108",
        womenHelpline: "1091",
        touristHelpline: "1363"
      },
      firstAidAvailable: true,
      securityBooth: "Aga Khan Trust Visitor Center & Entrance"
    },
    isActive: true
  },
  {
    id: "site_04",
    name: "Hampi Group of Monuments",
    slug: "hampi-ruins",
    city: "Hampi",
    state: "Karnataka",
    siteType: "MONUMENT",
    entryFee: 40.0,
    visitingHours: {
      open: "06:00",
      close: "18:00",
      closedOn: "None"
    },
    address: "Bellary District, Hampi, Karnataka 583239",
    latitude: 15.335,
    longitude: 76.46,
    images: [
      "https://images.pexels.com/photos/2161449/pexels-photo-2161449.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    virtualTour360Url: "https://images.pexels.com/photos/2161449/pexels-photo-2161449.jpeg?auto=compress&cs=tinysrgb&w=2000",
    audioGuideUrl: "https://actions.google.com/sounds/v1/water/gentle_river_flow.ogg",
    audioTranscript: {
      en: "UNESCO World Heritage Site Hampi was the capital of the Vijayanagara Empire in the 14th century, famous for the stone chariot of Vittala Temple and boulder-strewn Tungabhadra banks.",
      hi: "हम्पी विजयनगर साम्राज्य की वैभवशाली राजधानी थी। विट्ठल मंदिर का पत्थर का रथ और तुंगभद्रा नदी के तट इसके मुख्य आकर्षण हैं।",
      te: "హంపీ విజయనగర సామ్రాజ్య రాజధాని. యునెస్కో ప్రపంచ వారసత్వ సంపదగా గుర్తింపు పొందిన ఈ క్షేత్రం విఠల దేవాలయ రాతి రథానికి ప్రసిద్ధి."
    },
    accessibilityInfo: {
      wheelchairAccessible: false,
      seniorFriendly: true,
      restroomsAvailable: true,
      seatingAvailable: true,
      notes: "Vittala temple premises have ramp access. Bicycles and golf carts operate between monuments."
    },
    safetyCard: {
      nearestHospital: "Hospet Government District Hospital",
      hospitalDistance: "12.5 km (20 mins)",
      hospitalPhone: "+91 8394 228 100",
      policeStation: "Hampi Tourist Police Station, Near Virupaksha Temple",
      policePhone: "+91 8394 241 240",
      emergencyNumbers: {
        police: "100 / 112",
        ambulance: "108",
        womenHelpline: "1091",
        touristHelpline: "1363"
      },
      firstAidAvailable: true,
      securityBooth: "ASI Archaeological Museum Help Counter & Vittala Gate"
    },
    isActive: true
  },
  {
    id: "site_05",
    name: "Taj Mahal",
    slug: "taj-mahal",
    city: "Agra",
    state: "Uttar Pradesh",
    siteType: "MONUMENT",
    entryFee: 50.0,
    visitingHours: {
      open: "06:00",
      close: "18:30",
      closedOn: "Friday"
    },
    address: "Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh 282001",
    latitude: 27.1751,
    longitude: 78.0421,
    images: [
      "https://images.pexels.com/photos/1603650/pexels-photo-1603650.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    virtualTour360Url: "https://images.pexels.com/photos/1603650/pexels-photo-1603650.jpeg?auto=compress&cs=tinysrgb&w=2000",
    audioGuideUrl: "https://actions.google.com/sounds/v1/ambiences/fountain_water.ogg",
    audioTranscript: {
      en: "An immense mausoleum of white marble, built in Agra between 1631 and 1648 by the Mughal emperor Shah Jahan in memory of his favourite wife Mumtaz Mahal.",
      hi: "सफ़ेद संगमरमर का यह अद्भुत स्मारक मुग़ल वास्तुकला का सबसे उत्कृष्ट उदाहरण है, जिसे शाहजहाँ ने अपनी बेगम मुमताज़ महल की याद में बनवाया था।",
      te: "తెల్లని పాలరాతితో నిర్మితమైన తాజ్ మహల్ మొఘల్ చక్రవర్తి షాజహాన్ తన ప్రియసఖి ముంతాజ్ జ్ఞాపకార్థం నిర్మించిన ప్రేమ చిహ్నం."
    },
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      restroomsAvailable: true,
      seatingAvailable: true,
      notes: "Ramps provided on the outer platform. Free wheelchairs and battery golf carts available at gates."
    },
    safetyCard: {
      nearestHospital: "S.N. Medical College & Hospital / Pushpanjali Hospital",
      hospitalDistance: "3.5 km (10 mins)",
      hospitalPhone: "+91 562 258 0500",
      policeStation: "Tajganj Tourist Police Station",
      policePhone: "+91 562 222 6636",
      emergencyNumbers: {
        police: "100 / 112",
        ambulance: "108",
        womenHelpline: "1090",
        touristHelpline: "1363"
      },
      firstAidAvailable: true,
      securityBooth: "CISF Security Command Center (East & West Gates)"
    },
    isActive: true
  }
];

export const seedExperiences = [
  {
    id: "exp_01",
    providerId: "prov_01",
    title: "Old City Hyderabadi Biryani & Midnight Food Trail",
    slug: "hyderabadi-biryani-food-trail",
    category: "FOOD_WALK",
    description: "Savor authentic kachche gosht ki biryani, double ka meetha, Irani chai with Osmania biscuits, and royal kebabs across hidden 100-year-old culinary stalls near Charminar.",
    city: "Hyderabad",
    pricePerPerson: 799.0,
    durationMinutes: 180,
    languages: ["English", "Hindi", "Telugu"],
    maxCapacity: 12,
    meetingPoint: "Nimrah Cafe & Bakery, Charminar",
    images: [
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      walkingDistanceMeters: 900
    },
    isActive: true,
    ratingAvg: 4.95,
    ratingCount: 84
  },
  {
    id: "exp_02",
    providerId: "prov_02",
    title: "Bidriware Silver Inlay Metal Craft Masterclass",
    slug: "bidriware-silver-inlay-masterclass",
    category: "HANDICRAFT_WORKSHOP",
    description: "Learn the 500-year-old Sultanate technique of engraving pure silver wires into zinc-copper alloy and oxidizing it with Bidar fort clay. Take home your hand-crafted medallion.",
    city: "Hyderabad",
    pricePerPerson: 1299.0,
    durationMinutes: 150,
    languages: ["English", "Hindi"],
    maxCapacity: 8,
    meetingPoint: "Artisan Heritage Studio, Gunfoundry, Abids",
    images: [
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      seatedActivity: true
    },
    isActive: true,
    ratingAvg: 4.88,
    ratingCount: 42
  },
  {
    id: "exp_03",
    providerId: "prov_03",
    title: "Twilight Kuchipudi Dance & Temple Ragas Experience",
    slug: "twilight-kuchipudi-dance-recital",
    category: "DANCE_PERFORMANCE",
    description: "An intimate open-air twilight performance of classical Kuchipudi with live Carnatic violin and mridangam, followed by an interactive mudra storytelling session.",
    city: "Hyderabad",
    pricePerPerson: 950.0,
    durationMinutes: 120,
    languages: ["English", "Telugu"],
    maxCapacity: 25,
    meetingPoint: "Taramati Baradari Amphitheatre, Gandipet",
    images: [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      amphitheatreRamp: true
    },
    isActive: true,
    ratingAvg: 4.92,
    ratingCount: 56
  },
  {
    id: "exp_04",
    providerId: "prov_01",
    title: "Golconda Fort Secrets, Diamond Vaults & Sunset Walk",
    slug: "golconda-fort-secrets-walk",
    category: "HERITAGE_WALK",
    description: "Discover hidden acoustic whispering galleries, royal water-lifting hydraulics, and tales of the Koh-i-Noor diamond led by a senior Deccan archaeologist.",
    city: "Hyderabad",
    pricePerPerson: 650.0,
    durationMinutes: 150,
    languages: ["English", "Hindi", "Telugu"],
    maxCapacity: 16,
    meetingPoint: "Fateh Darwaza Ticket Counter, Golconda",
    images: [
      "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: false,
      seniorFriendly: false,
      moderateStairs: true
    },
    isActive: true,
    ratingAvg: 4.91,
    ratingCount: 65
  },
  {
    id: "exp_05",
    providerId: "prov_02",
    title: "Pochampally Ikat Handloom Village & Dyeing Trail",
    slug: "pochampally-ikat-weaving-trail",
    category: "HANDICRAFT_WORKSHOP",
    description: "Travel to Bhoodan Pochampally, explore traditional tie-and-dye warp preparations, sit at a pit loom with national award weavers, and shop at cooperative prices.",
    city: "Hyderabad",
    pricePerPerson: 1800.0,
    durationMinutes: 300,
    languages: ["English", "Telugu"],
    maxCapacity: 10,
    meetingPoint: "Weavers Cooperative Center, Pochampally",
    images: [
      "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      lunchIncluded: true
    },
    isActive: true,
    ratingAvg: 4.85,
    ratingCount: 38
  },
  {
    id: "exp_06",
    providerId: "prov_01",
    title: "Irani Chai, Osmania Biscuits & Old Hyderabad Cafes",
    slug: "irani-chai-cafe-culture-walk",
    category: "FOOD_WALK",
    description: "Hop through 4 historic cafes from 1950s, hear stories of Zoroastrian migration to the Deccan, watch bun-maska preparation and sip boiling dum chai.",
    city: "Hyderabad",
    pricePerPerson: 499.0,
    durationMinutes: 120,
    languages: ["English", "Hindi"],
    maxCapacity: 15,
    meetingPoint: "Grand Hotel & Tea Room, Abids",
    images: [
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      gentlePace: true
    },
    isActive: true,
    ratingAvg: 4.8,
    ratingCount: 52
  },
  {
    id: "exp_07",
    providerId: "prov_01",
    title: "Nizami Royal Pearls & Lacquer Bangle Workshop Walk",
    slug: "nizami-pearls-bangles-trail",
    category: "HANDICRAFT_WORKSHOP",
    description: "Explore the bustling lanes of Laad Bazaar, test genuine Basra pearls with master jewelers, and craft your own studded lacquer bangles over heated coal pans.",
    city: "Hyderabad",
    pricePerPerson: 850.0,
    durationMinutes: 150,
    languages: ["English", "Hindi", "Telugu"],
    maxCapacity: 10,
    meetingPoint: "Laad Bazaar Archway, Near Charminar",
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: false,
      seniorFriendly: true,
      bustlingMarket: true
    },
    isActive: true,
    ratingAvg: 4.75,
    ratingCount: 31
  },
  {
    id: "exp_08",
    providerId: "prov_01",
    title: "Restored Historic Stepwells of Telangana Heritage Walk",
    slug: "restored-stepwells-heritage-walk",
    category: "HERITAGE_WALK",
    description: "Visit the award-winning 17th-century Bansilalpet Stepwell and Gachibowli baolis. Learn about Deccan hydro-engineering, water harvesting, and architectural conservation.",
    city: "Hyderabad",
    pricePerPerson: 550.0,
    durationMinutes: 120,
    languages: ["English", "Telugu"],
    maxCapacity: 18,
    meetingPoint: "Bansilalpet Stepwell Gate, Secunderabad",
    images: [
      "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      stepwellViewingDeck: true
    },
    isActive: true,
    ratingAvg: 4.94,
    ratingCount: 47
  },
  {
    id: "exp_09",
    providerId: "prov_03",
    title: "Sufi Qawwali Evening & Dakhni Poetry Session",
    slug: "sufi-qawwali-dakhni-poetry",
    category: "FESTIVAL_TOUR",
    description: "Experience soul-stirring Qawwali renditions by hereditary dargah musicians, coupled with readings of 16th-century Dakhni poetry under candlelit courtyards.",
    city: "Hyderabad",
    pricePerPerson: 750.0,
    durationMinutes: 150,
    languages: ["Hindi", "English"],
    maxCapacity: 30,
    meetingPoint: "Dargah Yousufain Courtyard, Nampally",
    images: [
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      carpetingAndChairs: true
    },
    isActive: true,
    ratingAvg: 4.97,
    ratingCount: 63
  },
  {
    id: "exp_10",
    providerId: "prov_03",
    title: "Perini Shivatandavam Warrior Dance Lecture-Demonstration",
    slug: "perini-warrior-dance-workshop",
    category: "DANCE_PERFORMANCE",
    description: "Rediscover the invigorating Kakatiya-era warrior dance documented in Ramappa Temple sculptures. Learn foundational rhythms, stamps, and heroic postures.",
    city: "Hyderabad",
    pricePerPerson: 699.0,
    durationMinutes: 120,
    languages: ["English", "Telugu"],
    maxCapacity: 20,
    meetingPoint: "Ravindra Bharathi Mini Hall, Saifabad",
    images: [
      "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80"
    ],
    accessibilityInfo: {
      wheelchairAccessible: true,
      seniorFriendly: true,
      auditoriumSeating: true
    },
    isActive: true,
    ratingAvg: 4.89,
    ratingCount: 29
  }
];

export const seedExperienceSlots = [
  // Upcoming slots for exp_01 (Food Walk)
  {
    id: "slot_01",
    experienceId: "exp_01",
    date: "2026-11-01",
    startTime: "18:00",
    endTime: "21:00",
    totalCapacity: 12,
    bookedSeats: 4,
    lockedSeats: 0,
    isCancelled: false
  },
  {
    id: "slot_02",
    experienceId: "exp_01",
    date: "2026-11-02",
    startTime: "18:00",
    endTime: "21:00",
    totalCapacity: 12,
    bookedSeats: 8,
    lockedSeats: 0,
    isCancelled: false
  },
  {
    id: "slot_03",
    experienceId: "exp_01",
    date: "2026-11-03",
    startTime: "18:00",
    endTime: "21:00",
    totalCapacity: 12,
    bookedSeats: 0,
    lockedSeats: 0,
    isCancelled: false
  },
  // exp_02 (Bidriware)
  {
    id: "slot_04",
    experienceId: "exp_02",
    date: "2026-11-01",
    startTime: "10:30",
    endTime: "13:00",
    totalCapacity: 8,
    bookedSeats: 2,
    lockedSeats: 0,
    isCancelled: false
  },
  {
    id: "slot_05",
    experienceId: "exp_02",
    date: "2026-11-05",
    startTime: "15:00",
    endTime: "17:30",
    totalCapacity: 8,
    bookedSeats: 0,
    lockedSeats: 0,
    isCancelled: false
  },
  // exp_03 (Kuchipudi)
  {
    id: "slot_06",
    experienceId: "exp_03",
    date: "2026-11-02",
    startTime: "18:30",
    endTime: "20:30",
    totalCapacity: 25,
    bookedSeats: 15,
    lockedSeats: 0,
    isCancelled: false
  },
  // exp_04 (Golconda Walk)
  {
    id: "slot_07",
    experienceId: "exp_04",
    date: "2026-11-01",
    startTime: "15:30",
    endTime: "18:00",
    totalCapacity: 16,
    bookedSeats: 6,
    lockedSeats: 0,
    isCancelled: false
  },
  // exp_08 (Stepwells)
  {
    id: "slot_08",
    experienceId: "exp_08",
    date: "2026-11-04",
    startTime: "09:00",
    endTime: "11:00",
    totalCapacity: 18,
    bookedSeats: 5,
    lockedSeats: 0,
    isCancelled: false
  }
];

export const seedFestivals = [
  {
    id: "fest_01",
    title: "Hyderabad Heritage & Deccan Festival",
    description: "A week-long celebration of Hyderabadi ghazals, royal cuisine competitions, kite flying, and illuminated heritage walks across Golconda Fort and Qutb Shahi Tombs.",
    city: "Hyderabad",
    venue: "Qutb Shahi Heritage Park & Golconda Amphitheatre",
    startDate: "2026-11-05",
    endDate: "2026-11-12",
    entryType: "FREE",
    ticketPrice: 0.0,
    images: ["https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80"]
  },
  {
    id: "fest_02",
    title: "Bathukamma Floral & Cultural Festival",
    description: "The vibrant floral festival of Telangana where women arrange seasonal wild flowers in conical towers, singing folk melodies celebrating Mother Earth.",
    city: "Hyderabad",
    venue: "Hussain Sagar Lakefront & Tank Bund",
    startDate: "2026-10-15",
    endDate: "2026-10-24",
    entryType: "FREE",
    ticketPrice: 0.0,
    images: ["https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80"]
  },
  {
    id: "fest_03",
    title: "Hampi Utsav",
    description: "Grand cultural extravaganza amidst the ruins of Hampi with illuminated monuments, classical music recitals, light and sound spectacles, and folk processions.",
    city: "Hampi",
    venue: "Virupaksha Temple Complex, Hampi",
    startDate: "2026-11-15",
    endDate: "2026-11-18",
    entryType: "FREE",
    ticketPrice: 0.0,
    images: ["https://images.unsplash.com/photo-1600100397608-f010f443834a?auto=format&fit=crop&w=800&q=80"]
  }
];

export const seedBookings = [
  {
    id: "book_01",
    bookingReference: "HT-2026-9A1F",
    userId: "usr_tourist_01",
    bookingType: "EXPERIENCE",
    experienceId: "exp_01",
    slotId: "slot_01",
    siteId: null,
    numTickets: 2,
    totalAmount: 1598.0,
    platformFee: 159.8,
    providerEarnings: 1438.2,
    status: "CONFIRMED",
    refundAmount: 0.0,
    lockExpiresAt: null,
    createdAt: "2026-10-25T10:00:00.000Z",
    updatedAt: "2026-10-25T10:05:00.000Z"
  },
  {
    id: "book_02",
    bookingReference: "HT-2026-4B8C",
    userId: "usr_tourist_02",
    bookingType: "EXPERIENCE",
    experienceId: "exp_03",
    slotId: "slot_06",
    siteId: null,
    numTickets: 1,
    totalAmount: 950.0,
    platformFee: 95.0,
    providerEarnings: 855.0,
    status: "CONFIRMED",
    refundAmount: 0.0,
    lockExpiresAt: null,
    createdAt: "2026-10-26T14:30:00.000Z",
    updatedAt: "2026-10-26T14:32:00.000Z"
  }
];

export const seedReviews = [
  {
    id: "rev_01",
    userId: "usr_tourist_01",
    bookingId: "book_01",
    targetType: "EXPERIENCE",
    siteId: null,
    experienceId: "exp_01",
    rating: 5,
    comment: "Farooq Baig was incredible! The secret biryani stop and the hot double ka meetha were out of this world. Highly recommend!",
    photos: ["https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"],
    isVerifiedBooker: true,
    status: "PUBLISHED"
  },
  {
    id: "rev_02",
    userId: "usr_tourist_02",
    bookingId: "book_02",
    targetType: "EXPERIENCE",
    siteId: null,
    experienceId: "exp_03",
    rating: 5,
    comment: "The sunset Kuchipudi performance in the open amphitheatre was mesmerizing. The mudra explanation was wonderful.",
    photos: [],
    isVerifiedBooker: true,
    status: "PUBLISHED"
  }
];

export const seedContentTranslations = [
  // Translations for Golconda Fort
  {
    id: "trans_01",
    entityType: "HERITAGE_SITE",
    entityId: "site_01",
    language: "hi",
    fieldName: "name",
    translation: "गोलकोंडा किला"
  },
  {
    id: "trans_02",
    entityType: "HERITAGE_SITE",
    entityId: "site_01",
    language: "hi",
    fieldName: "description",
    translation: "गोलकोंडा किला हैदराबाद का एक ऐतिहासिक दुर्ग है, जो अपनी भव्यता और अनूठी वास्तुकला के लिए प्रसिद्ध है।"
  },
  {
    id: "trans_03",
    entityType: "HERITAGE_SITE",
    entityId: "site_01",
    language: "te",
    fieldName: "name",
    translation: "గోల్కొండ కోట"
  },
  {
    id: "trans_04",
    entityType: "HERITAGE_SITE",
    entityId: "site_01",
    language: "te",
    fieldName: "description",
    translation: "గోల్కొండ కోట హైదరాబాద్ లోని ప్రముఖ చారిత్రక కట్టడం. కుతుబ్ షాహీ రాజుల పాలనలో ఇది ప్రధాన రాజధానిగా ఉండేది."
  },
  // Translations for Charminar
  {
    id: "trans_05",
    entityType: "HERITAGE_SITE",
    entityId: "site_02",
    language: "hi",
    fieldName: "name",
    translation: "चारमीनार"
  },
  {
    id: "trans_06",
    entityType: "HERITAGE_SITE",
    entityId: "site_02",
    language: "te",
    fieldName: "name",
    translation: "చార్మినార్"
  },
  // Translations for Experience 1
  {
    id: "trans_07",
    entityType: "EXPERIENCE",
    entityId: "exp_01",
    language: "hi",
    fieldName: "title",
    translation: "ओल्ड सिटी हैदराबादी बिरयानी और फ़ूड ट्रेल"
  },
  {
    id: "trans_08",
    entityType: "EXPERIENCE",
    entityId: "exp_01",
    language: "te",
    fieldName: "title",
    translation: "ఓల్డ్ సిటీ హైదరాబాదీ బిర్యానీ & ఫుడ్ ట్రయిల్"
  }
];
