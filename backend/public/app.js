// HeritageTrail Full-Stack Client Application
// Multilingual Engine, 360° Virtual Tours, Audio Narration, Real-Time Seat Locking & Dashboards

const API_BASE = window.location.origin + '/api';

// State Management
let currentLanguage = localStorage.getItem('ht_lang') || 'en';
let currentUser = null;
let currentToken = localStorage.getItem('ht_token') || null;
let currentView = 'home';
let activeSiteForTour = null;
let activeExperienceForBooking = null;
let activeSlotForBooking = null;
let activeBookingLock = null;
let lockCountdownInterval = null;
let selectedTicketCount = 1;
let selectedPaymentMethod = 'WALLET';
let selectedReviewRating = 5;

// Translation Dictionary
const i18n = {
  en: {
    nav_sites: "Heritage Explorer",
    nav_experiences: "Experiences",
    nav_itinerary: "Trip Planner",
    nav_festivals: "Festivals",
    nav_safety: "Tourist Safety Card",
    nav_passport: "Heritage Passport & Trails",
    nav_provider_dash: "Provider Portal",
    nav_admin_dash: "Admin Moderation",
    btn_login: "Sign In",
    hero_title: "Discover India's Living Heritage & Cultural Trails",
    hero_subtitle: "Immersive 360° virtual tours, master artisan workshops, authentic food walks, and real-time guaranteed seat bookings.",
    explore_btn: "Explore Heritage Sites",
    book_exp_btn: "Browse Experiences",
    filter_city: "All Cities",
    filter_type: "All Types",
    filter_accessible: "Wheelchair Accessible",
    filter_senior: "Senior Friendly",
    entry_fee: "Entry Fee",
    duration: "Duration",
    capacity: "Capacity",
    available_seats: "seats left",
    book_now: "Book Slot",
    virtual_tour: "360° Virtual Tour & Audio",
    verified_review: "Verified Booker",
    recommended_for_you: "Curated For You",
    upcoming_festivals: "Cultural Festivals & Events"
  },
  hi: {
    nav_sites: "विरासत अन्वेषक",
    nav_experiences: "सांस्कृतिक अनुभव",
    nav_itinerary: "यात्रा योजनाकार",
    nav_festivals: "उत्सव एवं मेले",
    nav_safety: "पर्यटक सुरक्षा कार्ड",
    nav_passport: "हेरिटेज पासपोर्ट और स्टोरी ट्रेल्स",
    nav_provider_dash: "प्रदाता पोर्टल",
    nav_admin_dash: "एडमिन मॉडरेशन",
    btn_login: "लॉग इन",
    hero_title: "भारत की समृद्ध विरासत और सांस्कृतिक धरोहर की खोज करें",
    hero_subtitle: "360° वर्चुअल टूर, पारंपरिक हस्तशिल्प कार्यशालाएं, प्रसिद्ध फ़ूड वॉक और लाइव सीट बुकिंग।",
    explore_btn: "ऐतिहासिक स्थल देखें",
    book_exp_btn: "अनुभव बुक करें",
    filter_city: "सभी शहर",
    filter_type: "सभी प्रकार",
    filter_accessible: "व्हीलचेयर सुलभ",
    filter_senior: "वरिष्ठ नागरिकों हेतु सुलभ",
    entry_fee: "प्रवेश शुल्क",
    duration: "अवधि",
    capacity: "क्षमता",
    available_seats: "सीटें उपलब्ध",
    book_now: "स्लॉट बुक करें",
    virtual_tour: "360° वर्चुअल टूर और ऑडियो",
    verified_review: "सत्यापित यात्री",
    recommended_for_you: "आपके लिए अनुशंसित",
    upcoming_festivals: "आगामी सांस्कृतिक उत्सव"
  },
  te: {
    nav_sites: "వారసత్వ అన్వేషణ",
    nav_experiences: "సాంస్కృతిక అనుభవాలు",
    nav_itinerary: "ట్రిప్ ప్లానర్",
    nav_festivals: "ఉత్సవాలు",
    nav_safety: "టూరిస్ట్ సేఫ్టీ కార్డ్",
    nav_passport: "హెరిటేజ్ పాస్‌పోర్ట్ & ట్రైల్స్",
    nav_provider_dash: "గైడ్ పోర్టల్",
    nav_admin_dash: "అడ్మిన్ మోడరేషన్",
    btn_login: "లాగిన్",
    hero_title: "భారతీయ చారిత్రక వైభవం & సాంస్కృతిక వారసత్వాన్ని అన్వేషించండి",
    hero_subtitle: "360° వర్చువల్ టూర్లు, ప్రత్యక్ష శిల్పకళా శిక్షణ, చారిత్రక ఫుడ్ వాక్స్ మరియు రియల్-టైమ్ సీట్ బుకింగ్స్.",
    explore_btn: "చారిత్రక ప్రదేశాలు",
    book_exp_btn: "అనుభవాల బుకింగ్",
    filter_city: "అన్ని నగరాలు",
    filter_type: "అన్ని రకాలు",
    filter_accessible: "వీల్ చైర్ సౌకర్యం",
    filter_senior: "వృద్ధులకు అనుకూలం",
    entry_fee: "ప్రవేశ రుసుము",
    duration: "సమయం",
    capacity: "సామర్థ్యం",
    available_seats: "సీట్లు మిగిలి ఉన్నాయి",
    book_now: "స్లాట్ బుక్ చేయండి",
    virtual_tour: "360° వర్చువల్ టూర్ & ఆడియో గైడ్",
    verified_review: "ధృవీకరించబడిన యాత్రికుడు",
    recommended_for_you: "మీ కోసం ప్రత్యేక ఎంపికలు",
    upcoming_festivals: "స్థానిక పండుగలు మరియు వేడుకలు"
  }
};

const t = (key) => i18n[currentLanguage]?.[key] || i18n.en[key] || key;

// API Request Helper
const apiRequest = async (endpoint, method = 'GET', body = null) => {
  const headers = {
    'Content-Type': 'application/json',
    'Accept-Language': currentLanguage
  };
  if (currentToken) {
    headers['Authorization'] = `Bearer ${currentToken}`;
  }
  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await res.json();
  if (!res.ok) {
    throw data;
  }
  return data;
};

// ================= APP INITIALIZATION =================
window.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('lang-select').value = currentLanguage;
  applyLanguageTranslations();

  if (currentToken) {
    try {
      const data = await apiRequest('/auth/me');
      currentUser = data.user;
      updateAuthUI();
      loadWalletBalance();
      loadNotifications();
    } catch (err) {
      console.warn('Session expired, logging out');
      logout();
    }
  }

  // Handle URL hash routing
  const hash = window.location.hash.replace('#', '') || 'home';
  navigate(hash);
});

// Switch Language
window.switchLanguage = async (lang) => {
  currentLanguage = lang;
  localStorage.setItem('ht_lang', lang);
  applyLanguageTranslations();
  if (currentUser) {
    try {
      await apiRequest('/auth/profile', 'PUT', { preferredLanguage: lang });
    } catch (e) {}
  }
  // Translate Trip Notes if present on screen
  if (window.translateTripNotesOnLanguageSwitch) {
    await window.translateTripNotesOnLanguageSwitch(lang);
  }
  navigate(currentView);
};

const applyLanguageTranslations = () => {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.innerText = t(key);
  });
};

// View Router
window.navigate = async (view, param = null) => {
  currentView = view;
  window.location.hash = view;
  const root = document.getElementById('app-root');

  switch (view) {
    case 'home':
      await renderHomePage(root);
      break;
    case 'explorer':
      await renderExplorerPage(root);
      break;
    case 'experiences':
      await renderExperiencesPage(root);
      break;
    case 'itinerary':
      await renderItineraryPage(root);
      break;
    case 'festivals':
      await renderFestivalsPage(root);
      break;
    case 'safety':
      await renderSafetyCardPage(root);
      break;
    case 'passport':
      await renderPassportPage(root);
      break;
    case 'provider-dash':
      await renderProviderDashboard(root);
      break;
    case 'admin-dash':
      await renderAdminDashboard(root);
      break;
    case 'my-bookings':
      await renderMyBookingsPage(root);
      break;
    default:
      await renderHomePage(root);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ================= AUTH MANAGEMENT =================
let authMode = 'login'; // or 'register'

window.openAuthModal = (mode = 'login') => {
  authMode = mode;
  document.getElementById('auth-modal').classList.remove('hidden');
  document.getElementById('auth-modal-title').innerText = mode === 'login' ? 'Sign In to HeritageTrail' : 'Create HeritageTrail Account';
  document.getElementById('auth-submit-btn').innerText = mode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('auth-role-select').classList.toggle('hidden', mode === 'login');
  document.getElementById('auth-name-container').classList.toggle('hidden', mode === 'login');
  // Hide guide extra fields on mode switch
  const guideFields = document.getElementById('guide-extra-fields');
  if (guideFields) guideFields.classList.add('hidden');
  // Reset role dropdown to TOURIST on register open
  if (mode === 'register') {
    const roleEl = document.getElementById('reg-role');
    if (roleEl) roleEl.value = 'TOURIST';
  }
  document.getElementById('auth-toggle-prompt').innerText = mode === 'login' ? "Don't have an account?" : 'Already have an account?';
  document.getElementById('auth-toggle-btn').innerText = mode === 'login' ? 'Sign Up' : 'Sign In';
};

window.onRoleChange = (role) => {
  const guideFields = document.getElementById('guide-extra-fields');
  if (guideFields) guideFields.classList.toggle('hidden', role !== 'TOURIST_GUIDE');
};

window.closeAuthModal = () => {
  document.getElementById('auth-modal').classList.add('hidden');
};

window.toggleAuthMode = () => {
  openAuthModal(authMode === 'login' ? 'register' : 'login');
};

window.submitAuthForm = async () => {
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value.trim();
  if (!email || !password) return alert('Please enter email and password');

  try {
    let res;
    if (authMode === 'login') {
      res = await apiRequest('/auth/login', 'POST', { email, password });
    } else {
      const name = document.getElementById('auth-name').value.trim() || 'Explorer';
      const role = document.getElementById('reg-role').value;
      const payload = { name, email, password, role, preferredLanguage: currentLanguage };
      // Extra fields for Tourist Guide
      if (role === 'TOURIST_GUIDE') {
        payload.city = (document.getElementById('guide-city')?.value || '').trim();
        payload.bio = (document.getElementById('guide-bio')?.value || '').trim();
        payload.languages = (document.getElementById('guide-languages')?.value || '').trim();
      }
      res = await apiRequest('/auth/register', 'POST', payload);
    }

    currentToken = res.token;
    localStorage.setItem('ht_token', currentToken);
    currentUser = res.user;

    closeAuthModal();
    updateAuthUI();
    loadWalletBalance();
    loadNotifications();
    navigate('home');
  } catch (err) {
    alert(err.message || 'Authentication failed');
  }
};



window.logout = () => {
  currentToken = null;
  currentUser = null;
  localStorage.removeItem('ht_token');
  updateAuthUI();
  navigate('home');
};

const updateAuthUI = () => {
  const authContainer = document.getElementById('auth-buttons-container');
  const userContainer = document.getElementById('user-profile-container');
  const walletBadge = document.getElementById('wallet-badge-btn');
  const providerNav = document.getElementById('provider-nav-btn');
  const adminNav = document.getElementById('admin-nav-btn');

  if (currentUser) {
    authContainer.classList.add('hidden');
    userContainer.classList.remove('hidden');
    walletBadge.classList.remove('hidden');
    document.getElementById('user-avatar').innerText = currentUser.name.charAt(0);
    document.getElementById('user-display-name').innerText = currentUser.name.split(' ')[0];
    document.getElementById('dropdown-user-role').innerText = currentUser.role;

    providerNav.classList.toggle('hidden', currentUser.role !== 'PROVIDER' && currentUser.role !== 'ADMIN');
    adminNav.classList.toggle('hidden', currentUser.role !== 'ADMIN');
  } else {
    authContainer.classList.remove('hidden');
    userContainer.classList.add('hidden');
    walletBadge.classList.add('hidden');
    providerNav.classList.add('hidden');
    adminNav.classList.add('hidden');
  }
};

window.toggleUserDropdown = () => {
  document.getElementById('user-dropdown').classList.toggle('hidden');
};

// ================= WALLET & NOTIFICATIONS =================
const loadWalletBalance = async () => {
  if (!currentToken) return;
  try {
    const res = await apiRequest('/wallet');
    document.getElementById('wallet-balance-text').innerText = `₹${res.walletBalance.toLocaleString('en-IN')}`;
    document.getElementById('modal-wallet-balance').innerText = `₹${res.walletBalance.toLocaleString('en-IN')}`;
    renderWalletLedger(res.transactions);
  } catch (e) {}
};

window.openWalletModal = () => {
  if (!currentUser) return openAuthModal('login');
  loadWalletBalance();
  document.getElementById('wallet-modal').classList.remove('hidden');
};

window.closeWalletModal = () => {
  document.getElementById('wallet-modal').classList.add('hidden');
};

window.showTopUpInput = () => {
  const topupBox = document.getElementById('topup-box');
  if (topupBox) topupBox.classList.toggle('hidden');
  const transferBox = document.getElementById('transfer-box');
  if (transferBox) transferBox.classList.add('hidden');
};

window.showTransferInput = () => {
  const transferBox = document.getElementById('transfer-box');
  if (transferBox) transferBox.classList.toggle('hidden');
  const topupBox = document.getElementById('topup-box');
  if (topupBox) topupBox.classList.add('hidden');
};

window.executeMoneyTransfer = async () => {
  const recipientEmail = document.getElementById('transfer-recipient').value.trim();
  const amount = parseFloat(document.getElementById('transfer-amount').value);
  const password = document.getElementById('transfer-password').value.trim();

  if (!recipientEmail || !amount || amount <= 0) {
    return alert('Please enter a valid recipient email and transfer amount.');
  }
  if (!password) {
    return alert('Account password is required to authorize money transfer.');
  }

  try {
    const res = await apiRequest('/wallet/transfer', 'POST', {
      recipientEmail,
      amount,
      password
    });
    alert(res.message || 'Money transferred successfully!');
    document.getElementById('transfer-recipient').value = '';
    document.getElementById('transfer-amount').value = '';
    document.getElementById('transfer-password').value = '';
    document.getElementById('transfer-box').classList.add('hidden');
    loadWalletBalance();
  } catch (err) {
    alert(err.message || 'Money transfer failed');
  }
};

window.executeWalletTopUp = async () => {
  const amount = parseFloat(document.getElementById('topup-amount').value);
  if (!amount || amount <= 0) return alert('Enter valid amount');

  try {
    await apiRequest('/wallet/top-up', 'POST', { amount, paymentMethod: 'MOCK_RAZORPAY' });
    alert(`₹${amount} added to wallet successfully!`);
    document.getElementById('topup-box').classList.add('hidden');
    loadWalletBalance();
  } catch (err) {
    alert(err.message);
  }
};

const renderWalletLedger = (txs) => {
  const container = document.getElementById('wallet-tx-list');
  if (!txs || txs.length === 0) {
    container.innerHTML = '<p class="text-slate-400 py-3 text-center">No transaction history yet.</p>';
    return;
  }
  container.innerHTML = txs.map((tx) => `
    <div class="py-2.5 flex items-center justify-between">
      <div>
        <p class="font-bold text-slate-800">${tx.notes || tx.type}</p>
        <p class="text-[10px] text-slate-400">${new Date(tx.createdAt).toLocaleString()} • ${tx.paymentMethod}</p>
      </div>
      <span class="font-bold ${tx.type === 'CREDIT' || tx.type === 'REFUND' ? 'text-emerald-600' : 'text-red-500'}">
        ${tx.type === 'CREDIT' || tx.type === 'REFUND' ? '+' : '-'}₹${tx.amount}
      </span>
    </div>
  `).join('');
};

window.toggleNotifications = () => {
  document.getElementById('notifications-drawer').classList.toggle('hidden');
};

const loadNotifications = async () => {
  if (!currentToken) return;
  try {
    const res = await apiRequest('/notifications');
    const badge = document.getElementById('notif-badge');
    badge.classList.toggle('hidden', res.unreadCount === 0);

    const list = document.getElementById('notifications-list');
    if (res.notifications.length === 0) {
      list.innerHTML = '<p class="text-slate-400 p-4 text-center">No notifications yet.</p>';
      return;
    }

    list.innerHTML = res.notifications.map((n) => `
      <div onclick="markNotificationRead('${n.id}')" class="p-3 hover:bg-slate-50 cursor-pointer ${n.isRead ? 'opacity-70' : 'bg-orange-50/40 font-semibold'}">
        <p class="text-slate-900">${n.title}</p>
        <p class="text-slate-500 text-[11px] mt-0.5">${n.message}</p>
        <span class="text-[10px] text-slate-400 mt-1 block">${new Date(n.createdAt).toLocaleDateString()}</span>
      </div>
    `).join('');
  } catch (e) {}
};

window.markNotificationRead = async (id) => {
  try {
    await apiRequest(`/notifications/${id}/read`, 'PUT');
    loadNotifications();
  } catch (e) {}
};

window.markAllNotificationsRead = async () => {
  try {
    await apiRequest('/notifications/mark-all-read', 'PUT');
    loadNotifications();
  } catch (e) {}
};

// ================= PAGE 1: HOME PAGE =================
const renderHomePage = async (root) => {
  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading heritage trails...</div>';

  const [recData, sitesData, expData, festData] = await Promise.all([
    apiRequest('/recommendations'),
    apiRequest(`/sites?lang=${currentLanguage}`),
    apiRequest(`/experiences?lang=${currentLanguage}`),
    apiRequest('/festivals')
  ]);

  root.innerHTML = `
    <!-- Hero Banner -->
    <div class="relative rounded-3xl overflow-hidden bg-royal-900 text-white shadow-2xl mb-12">
      <img src="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1600&q=80" alt="Heritage Banner" class="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay">
      <div class="relative z-10 max-w-3xl px-6 py-16 sm:px-12 sm:py-20 space-y-6">
        <div class="inline-flex items-center space-x-2 bg-heritage-500/30 border border-orange-400/40 text-orange-200 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
          <span>✨</span> <span>${recData.season}</span>
        </div>
        <h1 class="text-3xl sm:text-5xl font-black tracking-tight leading-tight">${t('hero_title')}</h1>
        <p class="text-sm sm:text-base text-slate-300 leading-relaxed font-light">${t('hero_subtitle')}</p>
        <div class="flex flex-wrap gap-3 pt-2">
          <button onclick="navigate('explorer')" class="px-6 py-3 rounded-xl bg-heritage-600 hover:bg-heritage-500 text-white font-bold text-sm shadow-lg shadow-orange-600/30 transition">
            🏛️ ${t('explore_btn')}
          </button>
          <button onclick="navigate('experiences')" class="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold text-sm border border-white/20 transition">
            🎭 ${t('book_exp_btn')}
          </button>
        </div>
      </div>
    </div>

    <!-- Smart Rule-Based Recommendations ("Recommended for You") -->
    <section class="mb-12">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold text-royal-900 flex items-center space-x-2">
            <span>✨</span> <span>${t('recommended_for_you')}</span>
          </h2>
          <p class="text-xs text-slate-500">Suggested based on your travel interests, seasonality, and verified ratings.</p>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        ${recData.recommendedExperiences.map((exp) => renderExperienceCard(exp)).join('')}
      </div>
    </section>

    <!-- Featured Monuments with 360 & Audio Guides -->
    <section class="mb-12">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold text-royal-900 flex items-center space-x-2">
            <span>🏛️</span> <span>Heritage Sites & Forts</span>
          </h2>
          <p class="text-xs text-slate-500">Virtual 360° explorations, accessible routes, and multi-language audio narration.</p>
        </div>
        <button onclick="navigate('explorer')" class="text-xs font-bold text-heritage-600 hover:underline">View All Sites &rarr;</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        ${sitesData.sites.slice(0, 3).map((site) => renderSiteCard(site)).join('')}
      </div>
    </section>

    <!-- Cultural Festivals & Events -->
    <section class="mb-12">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold text-royal-900 flex items-center space-x-2">
            <span>🎪</span> <span>${t('upcoming_festivals')}</span>
          </h2>
          <p class="text-xs text-slate-500">Celebrate regional art, poetry, and temple traditions during your travels.</p>
        </div>
        <button onclick="navigate('festivals')" class="text-xs font-bold text-heritage-600 hover:underline">Full Festival Calendar &rarr;</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        ${festData.festivals.map((fest) => renderFestivalCard(fest)).join('')}
      </div>
    </section>
  `;
};

// ================= PAGE 2: HERITAGE EXPLORER =================
const renderExplorerPage = async (root) => {
  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading sites catalog...</div>';
  const data = await apiRequest(`/sites?lang=${currentLanguage}`);

  root.innerHTML = `
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">🏛️ Heritage & Destination Explorer</h1>
      <p class="text-xs sm:text-sm text-slate-500 mt-1">Browse forts, monuments, and palaces with 360° virtual tours and multilingual audio transcripts.</p>

      <!-- Search & Filters -->
      <div class="mt-6 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-center">
        <input id="site-search" oninput="filterSites()" type="text" placeholder="Search by monument or city..." class="flex-1 min-w-[200px] text-xs p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-heritage-500 focus:outline-none" />
        
        <select id="site-city" onchange="filterSites()" class="text-xs p-2.5 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-heritage-500">
          <option value="">All Cities</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Hampi">Hampi</option>
          <option value="Agra">Agra</option>
        </select>

        <select id="site-type" onchange="filterSites()" class="text-xs p-2.5 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-heritage-500">
          <option value="">All Site Types</option>
          <option value="FORT">Fort</option>
          <option value="MONUMENT">Monument</option>
          <option value="CULTURAL_SITE">Cultural Site</option>
        </select>

        <label class="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
          <input id="site-wheelchair" onchange="filterSites()" type="checkbox" class="rounded text-heritage-600 focus:ring-heritage-500">
          <span>♿ Wheelchair Access</span>
        </label>

        <label class="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
          <input id="site-senior" onchange="filterSites()" type="checkbox" class="rounded text-heritage-600 focus:ring-heritage-500">
          <span>👴 Senior Friendly</span>
        </label>
      </div>
    </div>

    <!-- Sites Grid -->
    <div id="sites-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${data.sites.map((site) => renderSiteCard(site)).join('')}
    </div>
  `;
};

window.filterSites = async () => {
  const search = document.getElementById('site-search').value.trim();
  const city = document.getElementById('site-city').value;
  const siteType = document.getElementById('site-type').value;
  const wheelchair = document.getElementById('site-wheelchair').checked;
  const seniorFriendly = document.getElementById('site-senior').checked;

  let query = `?lang=${currentLanguage}`;
  if (search) query += `&search=${encodeURIComponent(search)}`;
  if (city) query += `&city=${encodeURIComponent(city)}`;
  if (siteType) query += `&siteType=${encodeURIComponent(siteType)}`;
  if (wheelchair) query += `&wheelchair=true`;
  if (seniorFriendly) query += `&seniorFriendly=true`;

  const data = await apiRequest(`/sites${query}`);
  document.getElementById('sites-grid').innerHTML = data.sites.map((site) => renderSiteCard(site)).join('');
};

// ================= PAGE 3: EXPERIENCES MARKETPLACE =================
const renderExperiencesPage = async (root) => {
  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading experiences marketplace...</div>';
  const data = await apiRequest(`/experiences?lang=${currentLanguage}`);

  root.innerHTML = `
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">🎭 Cultural Experiences Marketplace</h1>
      <p class="text-xs sm:text-sm text-slate-500 mt-1">Book authentic culinary walks, classical performances, artisan workshops, and heritage trails with real-time seat locking.</p>

      <!-- Category Filter Pills -->
      <div class="flex flex-wrap gap-2 mt-5">
        <button onclick="filterExperienceCategory('')" class="category-pill active px-3.5 py-1.5 rounded-full text-xs font-bold bg-royal-900 text-white shadow-sm">All Categories</button>
        <button onclick="filterExperienceCategory('FOOD_WALK')" class="category-pill px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200">🍛 Food Walks</button>
        <button onclick="filterExperienceCategory('HANDICRAFT_WORKSHOP')" class="category-pill px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200">🧵 Artisan Workshops</button>
        <button onclick="filterExperienceCategory('DANCE_PERFORMANCE')" class="category-pill px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200">💃 Dance Recitals</button>
        <button onclick="filterExperienceCategory('HERITAGE_WALK')" class="category-pill px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200">🚶 Guided Walks</button>
      </div>
    </div>

    <!-- Experiences Grid -->
    <div id="experiences-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${data.experiences.map((exp) => renderExperienceCard(exp)).join('')}
    </div>
  `;
};

window.filterExperienceCategory = async (cat) => {
  const data = await apiRequest(`/experiences?lang=${currentLanguage}${cat ? `&category=${cat}` : ''}`);
  document.getElementById('experiences-grid').innerHTML = data.experiences.map((exp) => renderExperienceCard(exp)).join('');
};

// ================= PAGE 4: ITINERARY PLANNER =================
const renderItineraryPage = async (root) => {
  if (!currentUser) {
    root.innerHTML = `
      <div class="py-16 text-center max-w-md mx-auto space-y-4">
        <span class="text-4xl">🧭</span>
        <h2 class="text-xl font-bold text-royal-900">Sign in to Plan Your Custom Heritage Trip</h2>
        <p class="text-xs text-slate-500">Organize monuments, experiences, and festivals day-by-day with automatic budget estimation and public shareable links.</p>
        <button onclick="openAuthModal('login')" class="px-5 py-2.5 rounded-xl bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-xs shadow-md">Sign In</button>
      </div>
    `;
    return;
  }

  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading your itineraries...</div>';
  const data = await apiRequest('/itineraries');

  root.innerHTML = `
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">🧭 Trip & Itinerary Planner</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">Design day-by-day itineraries, track your budget, and share links with fellow travelers.</p>
      </div>
      <button onclick="showCreateItineraryModal()" class="px-4 py-2.5 bg-heritage-600 hover:bg-heritage-700 text-white rounded-xl text-xs font-bold shadow transition flex items-center space-x-1.5 self-start">
        <span>+</span> <span>Create New Itinerary</span>
      </button>
    </div>

    <!-- Create Itinerary Form Modal -->
    <div id="create-itin-form" class="hidden mb-8 p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <h3 class="text-sm font-bold text-royal-900">Plan a New Journey</h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input id="itin-title" type="text" placeholder="Trip Title (e.g. Hyderabad Winter Trail)" class="text-xs p-2.5 border border-slate-300 rounded-xl" />
        <input id="itin-start" type="date" class="text-xs p-2.5 border border-slate-300 rounded-xl" />
        <input id="itin-end" type="date" class="text-xs p-2.5 border border-slate-300 rounded-xl" />
      </div>
      <div class="flex justify-end space-x-2">
        <button onclick="showCreateItineraryModal()" class="px-3 py-1.5 text-xs text-slate-600 font-bold hover:underline">Cancel</button>
        <button onclick="submitNewItinerary()" class="px-4 py-2 bg-royal-900 text-white text-xs font-bold rounded-xl shadow">Save Trip</button>
      </div>
    </div>

    <!-- Interactive Multilingual Trip Notes Notepad -->
    <div class="mb-8 p-5 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50 rounded-2xl border border-amber-200 shadow-sm space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-100 pb-3">
        <div class="flex items-center space-x-2">
          <span class="text-xl">📝</span>
          <div>
            <h3 class="text-sm font-bold text-royal-900 flex items-center gap-2">
              <span id="trip-notes-heading">Trip Notes & Custom Travel Ideas</span>
              <span id="trip-notes-lang-tag" class="text-[10px] bg-heritage-100 text-heritage-800 font-bold px-2 py-0.5 rounded-full uppercase">EN</span>
            </h3>
            <p id="trip-notes-subheading" class="text-[11px] text-slate-500">Write custom plans, reminders, or packing notes. Text automatically translates when you switch languages.</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <span id="trip-notes-save-status" class="text-[10px] font-semibold text-emerald-600">Saved</span>
          <button onclick="clearTripNotes()" class="text-[11px] font-bold text-slate-400 hover:text-rose-600 px-2 py-1 rounded transition">Clear</button>
        </div>
      </div>

      <div class="relative">
        <textarea id="trip-notepad" rows="3" oninput="handleTripNotesInput(this.value)" placeholder="Write anything here... (e.g. Must try Irani chai near Charminar at sunrise, wear comfortable shoes for Golconda, book tickets for night sound & light show)" class="w-full text-xs p-3.5 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-heritage-500 focus:outline-none leading-relaxed transition"></textarea>
        <div id="trip-notes-translating-spinner" class="hidden absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-heritage-600 shadow-sm border border-orange-100 flex items-center space-x-1">
          <span class="animate-spin text-xs">⏳</span>
          <span>Translating...</span>
        </div>
      </div>
    </div>

    <!-- User Itineraries List -->
    <div id="itineraries-list" class="space-y-6">
      ${data.itineraries.length === 0 ? '<p class="text-slate-400 p-6 text-center bg-white rounded-2xl border">You have not created any trips yet. Click "+ Create New Itinerary" above to start!</p>' : ''}
      ${data.itineraries.map((it) => `
        <div class="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 class="text-base font-bold text-royal-900">${it.title}</h3>
              <p class="text-xs text-slate-500">📅 ${it.startDate} to ${it.endDate} • ${it.itemCount || 0} scheduled stops</p>
            </div>
            <div class="flex items-center space-x-3">
              <span class="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">Estimated Budget: ₹${it.estimatedCost}</span>
              <button onclick="copyShareLink('${it.shareSlug}')" class="text-xs font-bold text-heritage-600 hover:bg-orange-50 px-2.5 py-1.5 rounded-lg border border-orange-200 transition">
                🔗 Share Link
              </button>
            </div>
          </div>

          <!-- Add Item Shortcuts -->
          <div class="flex flex-wrap gap-2 text-xs">
            <span class="text-slate-400 self-center">Add Stop:</span>
            <button onclick="addItemToTrip('${it.id}', 'SITE', 'site_01', 'Golconda Fort', 25)" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium">+ Golconda Fort (₹25)</button>
            <button onclick="addItemToTrip('${it.id}', 'EXPERIENCE', 'exp_01', 'Food Walk', 799)" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium">+ Old City Food Walk (₹799)</button>
            <button onclick="addItemToTrip('${it.id}', 'FESTIVAL', 'fest_01', 'Heritage Festival', 0)" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium">+ Deccan Festival (Free)</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  // Initialize Trip Notes State & UI
  initTripNotesUI();
};

// ================= MULTILINGUAL TRIP NOTES NOTEPAD =================
let tripNotesDebounceTimer = null;

const getStoredTripNotes = () => {
  try {
    const raw = localStorage.getItem('ht_trip_notes_bundle');
    return raw ? JSON.parse(raw) : { en: '', hi: '', te: '', lastSourceLang: 'en' };
  } catch (e) {
    return { en: '', hi: '', te: '', lastSourceLang: 'en' };
  }
};

const saveTripNotesBundle = (bundle) => {
  localStorage.setItem('ht_trip_notes_bundle', JSON.stringify(bundle));
};

const initTripNotesUI = () => {
  const textarea = document.getElementById('trip-notepad');
  if (!textarea) return;

  const bundle = getStoredTripNotes();
  const currentText = bundle[currentLanguage] || '';
  textarea.value = currentText;

  const tag = document.getElementById('trip-notes-lang-tag');
  if (tag) tag.innerText = (currentLanguage || 'EN').toUpperCase();

  const heading = document.getElementById('trip-notes-heading');
  const subheading = document.getElementById('trip-notes-subheading');
  const placeholder = document.getElementById('trip-notepad');

  if (currentLanguage === 'hi') {
    if (heading) heading.innerText = 'यात्रा नोट्स और व्यक्तिगत विचार';
    if (subheading) subheading.innerText = 'अपनी पसंद के अनुसार नोट्स लिखें। भाषा बदलने पर यह स्वतः अनुवादित हो जाएगा।';
    if (placeholder) placeholder.placeholder = 'यहाँ कुछ भी लिखें... (उदा. चारमीनार के पास ईरानी चाय पीना, गोलकोंडा के लिए आरामदायक जूते पहनना)';
  } else if (currentLanguage === 'te') {
    if (heading) heading.innerText = 'ట్రిప్ నోట్స్ & ప్రయాణ ఆలోచనలు';
    if (subheading) subheading.innerText = 'మీ ప్రయాణ గమనికలను రాయండి. మీరు భాష మార్చినప్పుడు ఇది స్వయంచాలకంగా అనువదించబడుతుంది.';
    if (placeholder) placeholder.placeholder = 'ఇక్కడ ఏదైనా రాయండి... (ఉదా. చార్మినార్ వద్ద ఇరానీ చాయ్ రుచి చూడటం, గోల్కొండ కోసం సౌకర్యవంతమైన బూట్లు ధరించడం)';
  } else {
    if (heading) heading.innerText = 'Trip Notes & Custom Travel Ideas';
    if (subheading) subheading.innerText = 'Write custom plans, reminders, or packing notes. Text automatically translates when you switch languages.';
    if (placeholder) placeholder.placeholder = 'Write anything here... (e.g. Must try Irani chai near Charminar at sunrise, wear comfortable shoes for Golconda)';
  }
};

window.handleTripNotesInput = (text) => {
  const bundle = getStoredTripNotes();
  bundle[currentLanguage] = text;
  bundle.lastSourceLang = currentLanguage;
  saveTripNotesBundle(bundle);

  const status = document.getElementById('trip-notes-save-status');
  if (status) status.innerText = 'Saving...';

  clearTimeout(tripNotesDebounceTimer);
  tripNotesDebounceTimer = setTimeout(async () => {
    if (status) status.innerText = 'Saved';
    // Pre-translate to other languages in background
    if (text && text.trim().length > 1) {
      await translateNotesToOtherLanguages(text.trim(), currentLanguage);
    }
  }, 800);
};

window.clearTripNotes = () => {
  const bundle = { en: '', hi: '', te: '', lastSourceLang: 'en' };
  saveTripNotesBundle(bundle);
  const textarea = document.getElementById('trip-notepad');
  if (textarea) textarea.value = '';
  const status = document.getElementById('trip-notes-save-status');
  if (status) status.innerText = 'Cleared';
  setTimeout(() => { if (status) status.innerText = 'Saved'; }, 1500);
};

const translateNotesToOtherLanguages = async (sourceText, sourceLang) => {
  const targets = ['en', 'hi', 'te'].filter((l) => l !== sourceLang);
  for (const targetLang of targets) {
    try {
      const res = await apiRequest('/translate', 'POST', {
        text: sourceText,
        sourceLang,
        targetLang
      });
      if (res && res.translatedText) {
        const bundle = getStoredTripNotes();
        bundle[targetLang] = res.translatedText;
        saveTripNotesBundle(bundle);
      }
    } catch (e) {
      console.warn('Note translation warning:', e);
    }
  }
};

window.translateTripNotesOnLanguageSwitch = async (newLang) => {
  const bundle = getStoredTripNotes();
  const textarea = document.getElementById('trip-notepad');
  const spinner = document.getElementById('trip-notes-translating-spinner');

  // If already have translation in target language
  if (bundle[newLang] && bundle[newLang].trim()) {
    if (textarea) textarea.value = bundle[newLang];
    return;
  }

  // Find source language text
  const sourceLang = bundle.lastSourceLang || Object.keys(bundle).find((k) => ['en', 'hi', 'te'].includes(k) && bundle[k]?.trim()) || 'en';
  const sourceText = bundle[sourceLang];

  if (!sourceText || !sourceText.trim()) {
    if (textarea) textarea.value = '';
    return;
  }

  if (spinner) spinner.classList.remove('hidden');

  try {
    const res = await apiRequest('/translate', 'POST', {
      text: sourceText,
      sourceLang,
      targetLang: newLang
    });

    if (res && res.translatedText) {
      bundle[newLang] = res.translatedText;
      saveTripNotesBundle(bundle);
      if (textarea) textarea.value = res.translatedText;
    }
  } catch (err) {
    console.warn('Translation failed on language switch:', err);
    if (textarea) textarea.value = sourceText;
  } finally {
    if (spinner) spinner.classList.add('hidden');
  }
};

window.showCreateItineraryModal = () => {
  document.getElementById('create-itin-form').classList.toggle('hidden');
};

window.submitNewItinerary = async () => {
  const title = document.getElementById('itin-title').value.trim();
  const startDate = document.getElementById('itin-start').value;
  const endDate = document.getElementById('itin-end').value;
  if (!title || !startDate || !endDate) return alert('Enter title and travel dates');

  try {
    await apiRequest('/itineraries', 'POST', { title, startDate, endDate });
    renderItineraryPage(document.getElementById('app-root'));
  } catch (err) {
    alert(err.message);
  }
};

window.addItemToTrip = async (itineraryId, itemType, targetId, title, cost) => {
  try {
    const payload = {
      dayNumber: 1,
      timeSlot: 'Morning',
      itemType,
      customNotes: `Exploring ${title}`
    };
    if (itemType === 'SITE') payload.siteId = targetId;
    if (itemType === 'EXPERIENCE') payload.experienceId = targetId;
    if (itemType === 'FESTIVAL') payload.festivalId = targetId;

    await apiRequest(`/itineraries/${itineraryId}/items`, 'POST', payload);
    alert(`Added ${title} to your trip!`);
    renderItineraryPage(document.getElementById('app-root'));
  } catch (err) {
    alert(err.message);
  }
};

window.copyShareLink = (slug) => {
  const link = `${window.location.origin}/api/itineraries/share/${slug}`;
  navigator.clipboard.writeText(link);
  alert(`Shareable itinerary link copied to clipboard:\n${link}`);
};

// ================= PAGE 5: FESTIVAL CALENDAR =================
const renderFestivalsPage = async (root) => {
  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading festival calendar...</div>';
  const data = await apiRequest('/festivals');

  root.innerHTML = `
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">🎪 Festival & Cultural Event Calendar</h1>
      <p class="text-xs sm:text-sm text-slate-500 mt-1">Discover cultural festivities, ghazal nights, and temple processions during your travel dates.</p>

      <!-- Date Range Filter -->
      <div class="mt-6 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-center text-xs">
        <span class="font-bold text-slate-700">What's on during my trip:</span>
        <input id="fest-start" type="date" class="p-2 border border-slate-300 rounded-xl" />
        <span class="text-slate-400">to</span>
        <input id="fest-end" type="date" class="p-2 border border-slate-300 rounded-xl" />
        <button onclick="filterFestivalsByDate()" class="px-4 py-2 bg-heritage-600 hover:bg-heritage-700 text-white font-bold rounded-xl shadow">Filter</button>
      </div>
    </div>

    <!-- Festivals Grid -->
    <div id="festivals-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${data.festivals.map((fest) => renderFestivalCard(fest)).join('')}
    </div>
  `;
};

window.filterFestivalsByDate = async () => {
  const start = document.getElementById('fest-start').value;
  const end = document.getElementById('fest-end').value;
  let q = '';
  if (start && end) q = `?startDate=${start}&endDate=${end}`;
  const data = await apiRequest(`/festivals${q}`);
  document.getElementById('festivals-grid').innerHTML = data.festivals.map((fest) => renderFestivalCard(fest)).join('');
};

// ================= PAGE 5.5: TOURIST SAFETY CARD =================
let selectedSafetySiteId = 'all';

const renderSafetyCardPage = async (root) => {
  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading safety cards and emergency contacts...</div>';
  const data = await apiRequest('/sites');
  const sites = data.sites || [];

  const filteredSites = selectedSafetySiteId === 'all'
    ? sites
    : sites.filter((s) => s.id === selectedSafetySiteId);

  root.innerHTML = `
    <!-- Top Hero Banner -->
    <div class="mb-8 bg-gradient-to-r from-rose-900 via-royal-900 to-amber-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
      <div class="relative z-10 max-w-3xl space-y-3">
        <div class="inline-flex items-center space-x-2 bg-rose-500/20 border border-rose-400/30 px-3 py-1 rounded-full text-xs font-bold text-rose-200">
          <span>🛡️</span>
          <span>Official Tourist Safety & Support Matrix</span>
        </div>
        <h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Tourist Safety Card
        </h1>
        <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Site-specific emergency response network. Instant access to nearest hospitals, police stations, dedicated tourist helplines, and a real-time live location sharing tool for your family and emergency contacts.
        </p>

        <!-- National Emergency Speed Dials -->
        <div class="pt-2 flex flex-wrap gap-2 text-xs">
          <a href="tel:112" class="flex items-center space-x-1.5 px-3 py-1.5 bg-white text-rose-700 font-extrabold rounded-xl shadow-md hover:bg-rose-50 transition">
            <span>🚨</span><span>National Emergency: 112</span>
          </a>
          <a href="tel:108" class="flex items-center space-x-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition">
            <span>🚑</span><span>Ambulance: 108</span>
          </a>
          <a href="tel:100" class="flex items-center space-x-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition">
            <span>👮</span><span>Police: 100</span>
          </a>
          <a href="tel:1363" class="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-400 text-royal-900 font-extrabold rounded-xl shadow transition hover:bg-amber-300">
            <span>📞</span><span>24/7 Tourist Helpline: 1363</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Live Location Sharing Action Card -->
    <div class="mb-8 p-5 sm:p-6 bg-gradient-to-br from-amber-50 via-white to-orange-50 border border-amber-200 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center space-x-2">
          <span class="text-xl">📍</span>
          <h3 class="text-base font-bold text-royal-900">Share My Current Location with Family</h3>
          <span class="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">GPS Live</span>
        </div>
        <p class="text-xs text-slate-600">
          Generate a direct Google Maps coordinates link with an emergency check-in message you can send via WhatsApp or SMS to your family.
        </p>
      </div>
      <div class="flex items-center space-x-2 flex-shrink-0">
        <button onclick="shareCurrentLocationWithFamily()" class="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/20 flex items-center space-x-1.5 transition">
          <span>📲</span>
          <span>Share My GPS Location</span>
        </button>
      </div>
    </div>

    <!-- Filter by Heritage Site -->
    <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold text-royal-900">Site-Specific Safety Directories</h2>
        <p class="text-xs text-slate-500">Nearest medical facilities, jurisdiction police, and on-ground security booths for each heritage site.</p>
      </div>
      <div class="flex items-center space-x-2">
        <label class="text-xs font-bold text-slate-600">Select Site:</label>
        <select onchange="filterSafetyBySite(this.value)" class="text-xs p-2 bg-white border border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-heritage-500">
          <option value="all" ${selectedSafetySiteId === 'all' ? 'selected' : ''}>All Heritage Sites (5)</option>
          ${sites.map((s) => `<option value="${s.id}" ${selectedSafetySiteId === s.id ? 'selected' : ''}>${s.name} (${s.city})</option>`).join('')}
        </select>
      </div>
    </div>

    <!-- Safety Cards Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      ${filteredSites.map((site) => renderSiteSafetyCard(site)).join('')}
    </div>
  `;
};

const renderSiteSafetyCard = (site) => {
  const card = site.safetyCard || {
    nearestHospital: 'City General Hospital',
    hospitalDistance: '2 km',
    hospitalPhone: '108',
    policeStation: 'Local Police Station',
    policePhone: '100',
    emergencyNumbers: { police: '100', ambulance: '108', womenHelpline: '1091', touristHelpline: '1363' },
    firstAidAvailable: true,
    securityBooth: 'Main Entry Counter'
  };

  const mapsShareUrl = `https://www.google.com/maps?q=${site.latitude},${site.longitude}`;
  const whatsappMsg = encodeURIComponent(`🚨 Tourist Safety Update:\nI am visiting ${site.name} in ${site.city}.\n📍 Location coordinates: ${mapsShareUrl}\nNearest Hospital: ${card.nearestHospital} (${card.hospitalPhone})\nPolice Outpost: ${card.policeStation}`);
  const whatsappUrl = `https://api.whatsapp.com/send?text=${whatsappMsg}`;

  return `
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
      <div>
        <!-- Card Header with Monument Preview -->
        <div class="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <div class="flex items-center space-x-2">
              <h3 class="font-extrabold text-base text-amber-300">${site.name}</h3>
              <span class="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-400/30 font-bold px-2 py-0.5 rounded-full">${site.city}</span>
            </div>
            <p class="text-[11px] text-slate-300 mt-0.5">📍 ${site.address}</p>
          </div>
          <a href="${mapsShareUrl}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition flex items-center space-x-1">
            <span>🗺️</span>
            <span>View Map</span>
          </a>
        </div>

        <div class="p-5 space-y-4 text-xs">
          <!-- Hospital Section -->
          <div class="p-3.5 bg-rose-50/50 border border-rose-100 rounded-2xl space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-rose-900 flex items-center space-x-1.5">
                <span>🏥</span><span>Nearest Hospital / Trauma Care</span>
              </span>
              <span class="text-[10px] bg-rose-100 text-rose-800 font-extrabold px-2 py-0.5 rounded-full">${card.hospitalDistance || 'Nearby'}</span>
            </div>
            <p class="font-bold text-slate-900 text-sm">${card.nearestHospital}</p>
            <div class="flex items-center justify-between pt-1 text-[11px]">
              <span class="text-slate-600">Emergency Desk: <strong class="text-slate-800">${card.hospitalPhone}</strong></span>
              <a href="tel:${card.hospitalPhone.replace(/[^0-9+]/g, '')}" class="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg shadow-sm transition">
                📞 Call Hospital
              </a>
            </div>
          </div>

          <!-- Police Station Section -->
          <div class="p-3.5 bg-blue-50/50 border border-blue-100 rounded-2xl space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-blue-900 flex items-center space-x-1.5">
                <span>👮</span><span>Jurisdiction Police Station</span>
              </span>
              <span class="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-2 py-0.5 rounded-full">24x7 Active</span>
            </div>
            <p class="font-bold text-slate-900 text-sm">${card.policeStation}</p>
            <div class="flex items-center justify-between pt-1 text-[11px]">
              <span class="text-slate-600">Station Helpline: <strong class="text-slate-800">${card.policePhone}</strong></span>
              <a href="tel:${card.policePhone.replace(/[^0-9+]/g, '')}" class="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition">
                📞 Call Police
              </a>
            </div>
          </div>

          <!-- Emergency Numbers Matrix -->
          <div>
            <h4 class="font-bold text-slate-700 text-[11px] uppercase tracking-wider mb-2">Emergency Hotlines</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <a href="tel:100" class="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition">
                <span class="block text-[10px] text-slate-500 font-semibold">Police</span>
                <span class="font-black text-slate-900 text-xs">${card.emergencyNumbers?.police || '100'}</span>
              </a>
              <a href="tel:108" class="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition">
                <span class="block text-[10px] text-slate-500 font-semibold">Ambulance</span>
                <span class="font-black text-slate-900 text-xs">${card.emergencyNumbers?.ambulance || '108'}</span>
              </a>
              <a href="tel:1091" class="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition">
                <span class="block text-[10px] text-slate-500 font-semibold">Women Helpline</span>
                <span class="font-black text-slate-900 text-xs">${card.emergencyNumbers?.womenHelpline || '1091'}</span>
              </a>
              <a href="tel:1363" class="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition">
                <span class="block text-[10px] text-slate-500 font-semibold">Tourist Guide</span>
                <span class="font-black text-slate-900 text-xs">1363</span>
              </a>
            </div>
          </div>

          <!-- On-ground security & First Aid -->
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
            <div>
              <span class="font-bold text-slate-800">Security Outpost:</span> ${card.securityBooth}
            </div>
            <span class="font-bold text-emerald-700 flex items-center space-x-1">
              <span>🩺</span><span>First Aid On-Site</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Card Action Footer: Share Location with Family -->
      <div class="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
        <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition text-center flex items-center justify-center space-x-1.5">
          <span>💬</span>
          <span>Send Location via WhatsApp</span>
        </a>
        <button onclick="copySiteLocationLink('${site.name}', '${mapsShareUrl}')" class="py-2 px-3 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-1">
          <span>📋</span>
          <span>Copy Link</span>
        </button>
      </div>
    </div>
  `;
};

window.filterSafetyBySite = (siteId) => {
  selectedSafetySiteId = siteId;
  renderSafetyCardPage(document.getElementById('app-root'));
};

window.copySiteLocationLink = (siteName, link) => {
  navigator.clipboard.writeText(link);
  alert(`Location link for ${siteName} copied to clipboard!\n\nYou can paste and share this with your family:\n${link}`);
};

window.shareCurrentLocationWithFamily = () => {
  if (!navigator.geolocation) {
    return alert('Geolocation is not supported by your browser.');
  }

  alert('Requesting your current GPS coordinates to generate a family sharing link...');

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
      const msg = encodeURIComponent(`🚨 Tourist Safety Check-in:\nI am sharing my live GPS coordinates with you for safety:\n📍 Live Location: ${mapsUrl}\nTime: ${new Date().toLocaleTimeString()}`);
      const whatsappUrl = `https://api.whatsapp.com/send?text=${msg}`;

      const choice = confirm(`GPS Location Captured:\nLatitude: ${lat.toFixed(4)}, Longitude: ${lng.toFixed(4)}\n\nClick OK to open WhatsApp and send this to your family, or Cancel to copy the link.`);
      if (choice) {
        window.open(whatsappUrl, '_blank');
      } else {
        navigator.clipboard.writeText(mapsUrl);
        alert(`Location link copied to clipboard:\n${mapsUrl}`);
      }
    },
    (err) => {
      alert(`Unable to retrieve GPS coordinates (${err.message}). Using monument default coordinates instead.`);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
};

// ================= PAGE 5.6: HERITAGE PASSPORT & STORY TRAILS =================
let activeCheckinSiteId = null;

const renderPassportPage = async (root) => {
  if (!currentUser) {
    root.innerHTML = `
      <div class="py-16 text-center max-w-md mx-auto space-y-4">
        <span class="text-5xl">🛂</span>
        <h2 class="text-xl font-bold text-royal-900">Sign in to Open Your Digital Heritage Passport</h2>
        <p class="text-xs text-slate-500">Collect verified on-site stamps, conquer themed Story Trails, earn exclusive badges, and unlock booking discounts!</p>
        <button onclick="openAuthModal('login')" class="px-5 py-2.5 rounded-xl bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-xs shadow-md">Sign In to Continue</button>
      </div>
    `;
    return;
  }

  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading your Heritage Passport & Story Trails...</div>';

  try {
    const res = await apiRequest('/passport');
    const p = res.passport || { totalStamps: 0, totalSites: 5, sites: [], trails: [], badges: [] };

    root.innerHTML = `
      <!-- Passport Header Banner -->
      <div class="mb-8 bg-gradient-to-r from-amber-900 via-royal-900 to-heritage-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div class="relative z-10 max-w-3xl space-y-3">
          <div class="inline-flex items-center space-x-2 bg-amber-500/20 border border-amber-400/30 px-3 py-1 rounded-full text-xs font-bold text-amber-200">
            <span>🛂</span>
            <span>Official Explorer Credential</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Heritage Passport &amp; Story Trails
          </h1>
          <p class="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            Check-in at monuments to collect official digital stamps. Complete thematic Story Trails to earn prestigious historian badges and unlock special discount codes for local cultural experiences!
          </p>

          <!-- Passport Stats Bar -->
          <div class="pt-2 flex flex-wrap gap-3">
            <div class="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center space-x-2.5">
              <span class="text-2xl">🔖</span>
              <div>
                <span class="block text-lg font-black leading-none">${p.totalStamps} / ${p.totalSites}</span>
                <span class="text-[10px] text-amber-200 uppercase tracking-wider font-semibold">Stamps Collected</span>
              </div>
            </div>
            <div class="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center space-x-2.5">
              <span class="text-2xl">🏅</span>
              <div>
                <span class="block text-lg font-black leading-none">${p.badges?.length || 0}</span>
                <span class="text-[10px] text-amber-200 uppercase tracking-wider font-semibold">Trail Badges</span>
              </div>
            </div>
            <div class="px-4 py-2 bg-emerald-500/20 border border-emerald-400/30 rounded-2xl flex items-center space-x-2.5">
              <span class="text-2xl">🎁</span>
              <div>
                <span class="block text-lg font-black text-emerald-300 leading-none">${p.badges?.filter(b => b.discountCode).length || 0} Active</span>
                <span class="text-[10px] text-emerald-200 uppercase tracking-wider font-semibold">Experience Discounts</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 1: Thematic Story Trails -->
      <div class="mb-10 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-black text-royal-900 flex items-center gap-2">
              <span>🗺️</span>
              <span>Thematic Story Trails</span>
            </h2>
            <p class="text-xs text-slate-500">Journey through historical epochs. Collect all site stamps on a route to win badges and voucher perks.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${p.trails.map((trail) => `
            <div class="p-6 bg-white rounded-3xl border ${trail.isCompleted ? 'border-emerald-300 ring-2 ring-emerald-500/20' : 'border-slate-200'} shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition">
              <div class="space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center space-x-2.5">
                    <span class="text-3xl p-2.5 bg-amber-50 rounded-2xl border border-amber-100">${trail.badgeIcon}</span>
                    <div>
                      <h3 class="font-extrabold text-base text-royal-900">${trail.title}</h3>
                      <span class="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">${trail.theme} • ${trail.city}</span>
                    </div>
                  </div>
                  ${trail.isCompleted
                    ? '<span class="text-xs font-black bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-xl">✓ COMPLETED</span>'
                    : `<span class="text-xs font-bold text-slate-500">${trail.completedCount}/${trail.totalSites} sites</span>`
                  }
                </div>

                <p class="text-xs text-slate-600 leading-relaxed">${trail.description}</p>
                <div class="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-700 font-medium">
                  <strong>Trail Route:</strong> ${trail.routeHint}
                </div>

                <!-- Progress Bar -->
                <div class="space-y-1">
                  <div class="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>Trail Progress</span>
                    <span>${trail.progressPercent}%</span>
                  </div>
                  <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-amber-500 to-heritage-600 transition-all duration-500" style="width: ${trail.progressPercent}%"></div>
                  </div>
                </div>
              </div>

              <!-- Reward Box -->
              <div class="p-3.5 bg-gradient-to-r ${trail.isCompleted ? 'from-emerald-50 to-teal-50 border-emerald-200' : 'from-amber-50/60 to-orange-50/60 border-amber-200'} border rounded-2xl flex items-center justify-between text-xs">
                <div class="flex items-center space-x-2">
                  <span class="text-xl">${trail.badgeIcon}</span>
                  <div>
                    <span class="block font-extrabold text-slate-900">${trail.badgeName}</span>
                    <span class="text-[10px] text-slate-500">Reward: <strong>${trail.discountPercent}% OFF</strong> Experiences</span>
                  </div>
                </div>
                ${trail.isCompleted
                  ? `<div class="text-right">
                       <span class="text-[9px] uppercase tracking-wider text-emerald-700 font-bold block">Coupon Code</span>
                       <span class="font-mono font-black text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-md shadow-sm">${trail.discountCode}</span>
                     </div>`
                  : `<span class="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-1 rounded-lg">In Progress</span>`
                }
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Section 2: Monument Check-in Stamp Book -->
      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 class="text-xl font-black text-royal-900 flex items-center gap-2">
              <span>🏛️</span>
              <span>Monument Passport Stamps</span>
            </h2>
            <p class="text-xs text-slate-500">Anti-cheat check-in: Requires being on-site (within 2.5 km GPS distance) and entering/scanning the daily rotating security QR token.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${p.sites.map((site) => `
            <div class="bg-white rounded-3xl border ${site.isCheckedIn ? 'border-amber-300 ring-2 ring-amber-400/20' : 'border-slate-200'} shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div class="h-36 relative overflow-hidden bg-slate-100">
                  <img src="${site.images[0]}" alt="${site.name}" class="w-full h-full object-cover" />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <div>
                      <span class="text-[10px] bg-heritage-500 text-white font-extrabold px-2 py-0.5 rounded-full">${site.city}</span>
                      <h3 class="font-black text-white text-base leading-tight mt-1">${site.name}</h3>
                    </div>
                  </div>
                  ${site.isCheckedIn ? `
                    <div class="absolute top-3 right-3 bg-amber-400 text-royal-900 font-black text-[11px] px-2.5 py-1 rounded-xl shadow-lg border border-white/50 flex items-center space-x-1">
                      <span>✓</span><span>STAMPED</span>
                    </div>
                  ` : ''}
                </div>

                <div class="p-5 space-y-3 text-xs">
                  <!-- Stamp Status -->
                  ${site.isCheckedIn ? `
                    <div class="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center space-x-3 text-amber-900">
                      <span class="text-3xl">💮</span>
                      <div>
                        <p class="font-extrabold text-xs">Official Heritage Stamp</p>
                        <p class="text-[10px] text-amber-700">Verified: ${new Date(site.checkedInAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ` : `
                    <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5 text-slate-600">
                      <div class="flex items-center justify-between text-[11px]">
                        <span class="font-bold text-slate-800">Check-in Status:</span>
                        <span class="text-rose-600 font-semibold">Not Collected</span>
                      </div>
                      <p class="text-[10px] text-slate-400">Visit monument & scan daily rotating physical QR board at ticket counter.</p>
                      <!-- Anti-cheat Daily QR Hint / Simulation Display -->
                      <div class="pt-1 flex items-center justify-between text-[10px] bg-white p-1.5 rounded-lg border border-slate-200">
                        <span class="text-slate-500">Today's Station QR:</span>
                        <code class="font-mono font-bold text-royal-900 bg-slate-100 px-1.5 py-0.5 rounded">${site.dailyQrToken}</code>
                      </div>
                    </div>
                  `}
                </div>
              </div>

              <!-- Checkin Button -->
              <div class="p-4 bg-slate-50 border-t border-slate-100">
                ${site.isCheckedIn ? `
                  <button disabled class="w-full py-2 bg-slate-100 text-slate-400 font-bold rounded-xl text-xs cursor-default">
                    ✓ Stamp in Passport
                  </button>
                ` : `
                  <button onclick="openCheckinModal('${site.id}', '${site.name.replace(/'/g, "\\'")}', '${site.dailyQrToken}')" class="w-full py-2.5 bg-gradient-to-r from-heritage-600 to-amber-600 hover:from-heritage-700 hover:to-amber-700 text-white font-bold rounded-xl text-xs shadow-md shadow-orange-500/20 transition flex items-center justify-center space-x-1.5">
                    <span>📍</span>
                    <span>Verify Location &amp; Check-In</span>
                  </button>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Verification & Check-in Modal -->
      <div id="checkin-modal" class="hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl p-6 space-y-4">
          <div class="flex items-center justify-between border-b pb-2">
            <div>
              <h3 class="font-bold text-sm text-royal-900">Site Check-In Verification</h3>
              <p id="checkin-site-title" class="text-xs text-heritage-600 font-bold mt-0.5"></p>
            </div>
            <button onclick="closeCheckinModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
          </div>

          <div class="space-y-3 text-xs">
            <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
              <p class="font-bold text-amber-900">Anti-Cheat Verification Rules:</p>
              <ul class="list-disc list-inside text-[11px] text-amber-800 space-y-0.5">
                <li>Your GPS location must be within 2.5 km of the site</li>
                <li>Enter the daily rotating QR Token from the site's counter</li>
              </ul>
            </div>

            <div>
              <label class="block text-slate-700 font-bold mb-1">Enter Site QR Token</label>
              <input id="checkin-qr-input" type="text" placeholder="e.g. HT-001-ABCD1234" class="w-full text-xs font-mono font-bold p-2.5 border border-slate-300 rounded-xl uppercase focus:ring-2 focus:ring-heritage-500" />
            </div>

            <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 space-y-1">
              <div class="flex items-center justify-between">
                <span>GPS Geofence:</span>
                <span id="checkin-gps-status" class="font-bold text-slate-700">Ready to locate</span>
              </div>
              <label class="flex items-center space-x-2 pt-1 cursor-pointer">
                <input id="checkin-demo-gps-toggle" type="checkbox" checked class="rounded text-heritage-600" />
                <span class="text-[10px] text-slate-500 font-medium">Simulate On-Site GPS (Developer/Demo Mode)</span>
              </label>
            </div>

            <button id="checkin-verify-btn" onclick="executePassportCheckin()" class="w-full py-2.5 bg-heritage-600 hover:bg-heritage-700 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center space-x-1.5">
              <span>✅</span>
              <span>Verify &amp; Collect Stamp</span>
            </button>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    root.innerHTML = `<div class="p-8 text-center text-red-500 font-bold">Failed to load passport: ${err.message}</div>`;
  }
};

window.openCheckinModal = (siteId, siteName, dailyQr) => {
  activeCheckinSiteId = siteId;
  const modal = document.getElementById('checkin-modal');
  if (modal) modal.classList.remove('hidden');
  const title = document.getElementById('checkin-site-title');
  if (title) title.innerText = siteName;
  const qrInput = document.getElementById('checkin-qr-input');
  if (qrInput) qrInput.value = dailyQr || ''; // Pre-fill daily token for smooth experience
};

window.closeCheckinModal = () => {
  const modal = document.getElementById('checkin-modal');
  if (modal) modal.classList.add('hidden');
};

window.executePassportCheckin = async () => {
  const qrToken = (document.getElementById('checkin-qr-input')?.value || '').trim();
  const demoGps = document.getElementById('checkin-demo-gps-toggle')?.checked;
  const btn = document.getElementById('checkin-verify-btn');

  if (!qrToken) return alert('Please enter the daily security QR Token.');

  if (btn) btn.innerHTML = '<span>⏳</span><span>Verifying Coordinates & QR...</span>';

  const sendPayload = async (lat, lng, bypass = false) => {
    try {
      const res = await apiRequest('/passport/checkin', 'POST', {
        siteId: activeCheckinSiteId,
        userLat: lat,
        userLng: lng,
        qrToken,
        bypassGps: bypass
      });

      closeCheckinModal();
      alert(res.message);
      if (res.newBadgesAwarded && res.newBadgesAwarded.length > 0) {
        const b = res.newBadgesAwarded[0];
        alert(`🏆 CONGRATULATIONS! You completed "${b.trailTitle}"!\n\nAwarded Badge: ${b.badgeIcon} ${b.badgeName}\nDiscount Code: ${b.discountCode} (${b.discountPercent}% OFF)`);
      }
      renderPassportPage(document.getElementById('app-root'));
    } catch (err) {
      alert(`Check-in failed: ${err.message}`);
    } finally {
      if (btn) btn.innerHTML = '<span>✅</span><span>Verify & Collect Stamp</span>';
    }
  };

  if (demoGps) {
    // Simulated on-site coordinates
    sendPayload(17.3833, 78.4011, true);
  } else {
    if (!navigator.geolocation) {
      alert('Geolocation not supported. Falling back to simulation mode.');
      return sendPayload(17.3833, 78.4011, true);
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => sendPayload(pos.coords.latitude, pos.coords.longitude, false),
      (err) => {
        alert(`Could not fetch GPS (${err.message}). Using simulation.`);
        sendPayload(17.3833, 78.4011, true);
      },
      { timeout: 8000 }
    );
  }
};

// ================= PAGE 6: PROVIDER DASHBOARD =================
const renderProviderDashboard = async (root) => {
  if (!currentUser || (currentUser.role !== 'PROVIDER' && currentUser.role !== 'ADMIN')) {
    root.innerHTML = '<div class="p-12 text-center text-red-500 font-bold">Access Denied. Provider role required.</div>';
    return;
  }

  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading provider portal...</div>';
  const [dash, slotsData] = await Promise.all([
    apiRequest('/provider/dashboard'),
    apiRequest('/provider/slots')
  ]);

  root.innerHTML = `
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">💼 Local Provider Dashboard</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">Manage experience listings, upcoming schedules, guest rosters, and track earnings.</p>
      </div>
      <div class="flex space-x-2">
        <button onclick="showScheduleSlotModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow">
          + Schedule New Slot
        </button>
        <button onclick="showPayoutModal()" class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow">
          💸 Request Payout
        </button>
      </div>
    </div>

    <!-- Stat KPI Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
      <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <p class="text-xs text-slate-400 font-semibold uppercase">Total Earnings</p>
        <p class="text-2xl font-black text-emerald-600 mt-1">₹${dash.stats.totalEarnings.toLocaleString('en-IN')}</p>
      </div>
      <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <p class="text-xs text-slate-400 font-semibold uppercase">Total Bookings</p>
        <p class="text-2xl font-black text-royal-900 mt-1">${dash.stats.totalBookings}</p>
      </div>
      <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <p class="text-xs text-slate-400 font-semibold uppercase">Tickets Reserved</p>
        <p class="text-2xl font-black text-heritage-600 mt-1">${dash.stats.totalTicketsSold}</p>
      </div>
      <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <p class="text-xs text-slate-400 font-semibold uppercase">Provider Rating</p>
        <p class="text-2xl font-black text-amber-500 mt-1">★ ${dash.stats.ratingAvg} <span class="text-xs font-normal text-slate-400">(${dash.stats.ratingCount})</span></p>
      </div>
    </div>

    <!-- Upcoming Schedule Slots & Attendee Roster -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
      <h3 class="text-base font-bold text-royal-900 mb-4">Upcoming Scheduled Slots</h3>
      <div class="divide-y divide-slate-100 text-xs">
        ${slotsData.slots.map((s) => `
          <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p class="font-bold text-slate-800">${s.experienceTitle}</p>
              <p class="text-slate-400">📅 ${s.date} • ⏰ ${s.startTime} - ${s.endTime}</p>
            </div>
            <div class="flex items-center space-x-3">
              <span class="px-2.5 py-1 rounded-full text-xs font-bold ${s.bookedSeats >= s.totalCapacity ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}">
                ${s.bookedSeats} / ${s.totalCapacity} Booked (${s.lockedSeats} pending)
              </span>
              <button onclick="viewAttendees('${s.id}')" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg text-slate-700">
                View Guests
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

window.viewAttendees = async (slotId) => {
  const data = await apiRequest(`/provider/slots/${slotId}/attendees`);
  if (data.attendees.length === 0) {
    alert('No booked guests for this slot yet.');
    return;
  }
  const list = data.attendees.map((a) => `• ${a.customerName} (${a.tickets} tickets) - Ref: ${a.bookingReference}`).join('\n');
  alert(`Confirmed Guest Roster:\n\n${list}`);
};

window.showPayoutModal = async () => {
  const amount = prompt('Enter withdrawal payout amount (₹):', '2000');
  if (!amount) return;
  const password = prompt('Enter your account password to authorize payout transfer:');
  if (!password) {
    return alert('Account password is required to authorize money transfer.');
  }
  try {
    const res = await apiRequest('/provider/payout-request', 'POST', { amount, password });
    alert(res.message);
    loadWalletBalance();
    renderProviderDashboard(document.getElementById('app-root'));
  } catch (err) {
    alert(err.message || 'Payout transfer failed');
  }
};

// ================= PAGE 7: ADMIN DASHBOARD =================
const renderAdminDashboard = async (root) => {
  if (!currentUser || currentUser.role !== 'ADMIN') {
    root.innerHTML = '<div class="p-12 text-center text-red-500 font-bold">Access Denied. Admin privileges required.</div>';
    return;
  }

  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading admin moderation center...</div>';
  const reviewsData = await apiRequest('/reviews');
  let providersData = { providers: [] };
  try {
    providersData = await apiRequest('/admin/providers');
  } catch (e) {
    console.warn('Failed to load providers list:', e);
  }

  root.innerHTML = `
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">🛡️ Admin Moderation Center</h1>
      <p class="text-xs sm:text-sm text-slate-500 mt-1">Platform moderation, guide management, reviews verification, and community integrity.</p>
    </div>

    <!-- Guides & Providers Management Table -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h3 class="text-base font-bold text-royal-900">Registered Tourist Guides & Providers</h3>
          <p class="text-xs text-slate-400">Review licensed providers and remove guides violating platform guidelines.</p>
        </div>
        <span class="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
          ${providersData.providers.length} Registered Guides
        </span>
      </div>

      <div class="divide-y divide-slate-100 text-xs">
        ${providersData.providers.length === 0 ? '<p class="text-slate-400 py-4 text-center">No tourist guides registered yet.</p>' : ''}
        ${providersData.providers.map((p) => `
          <div class="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div class="space-y-1 max-w-xl">
              <div class="flex items-center space-x-2">
                <span class="font-extrabold text-sm text-slate-900">${p.businessName}</span>
                <span class="text-[10px] ${p.isVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'} px-2 py-0.5 rounded font-bold">
                  ${p.isVerified ? 'Verified Guide' : 'Pending Verification'}
                </span>
                <span class="text-[10px] text-slate-400 font-mono">ID: ${p.id}</span>
              </div>
              <p class="text-slate-600 line-clamp-2">${p.bio || 'Local heritage guide'}</p>
              <div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                <span>👤 Name: <strong class="text-slate-700">${p.user?.name || 'Guide'}</strong></span>
                <span>✉️ Email: <strong class="text-slate-700">${p.user?.email || 'N/A'}</strong></span>
                <span>⭐ Rating: <strong class="text-amber-600">${p.ratingAvg || 5.0}</strong> (${p.ratingCount || 0} reviews)</span>
                <span>🎭 Active Listings: <strong class="text-heritage-600">${p.experiencesCount || 0}</strong></span>
              </div>
            </div>

            <div class="flex items-center space-x-2 self-start md:self-auto">
              <button onclick="adminRemoveGuide('${p.id}', '${(p.businessName || 'Guide').replace(/'/g, "\\'")}')" class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold transition flex items-center space-x-1 shadow-sm">
                <span>🗑️</span>
                <span>Remove Guide</span>
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Reviews Moderation Table -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <h3 class="text-base font-bold text-royal-900 mb-4">Community Reviews Moderation</h3>
      <div class="divide-y divide-slate-100 text-xs">
        ${reviewsData.reviews.map((r) => `
          <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="max-w-xl">
              <div class="flex items-center space-x-2">
                <span class="text-amber-500 font-bold">★ ${r.rating}</span>
                <span class="font-bold text-slate-800">${r.reviewerName}</span>
                <span class="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">Verified Booker</span>
              </div>
              <p class="text-slate-600 mt-1">"${r.comment}"</p>
            </div>
            <div class="flex items-center space-x-2">
              <span class="px-2.5 py-1 rounded text-xs font-bold ${r.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}">${r.status}</span>
              <button onclick="moderateReview('${r.id}', 'FLAGGED')" class="px-2.5 py-1 bg-amber-100 text-amber-800 font-bold rounded hover:bg-amber-200">Flag</button>
              <button onclick="moderateReview('${r.id}', 'REMOVED')" class="px-2.5 py-1 bg-red-100 text-red-800 font-bold rounded hover:bg-red-200">Remove</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

window.adminRemoveGuide = async (providerId, businessName) => {
  const confirmed = confirm(`Are you sure you want to remove guide "${businessName}"?\n\nThis will remove their profile and all associated experience listings.`);
  if (!confirmed) return;

  try {
    const res = await apiRequest(`/admin/providers/${providerId}`, 'DELETE');
    alert(res.message || 'Guide removed successfully');
    renderAdminDashboard(document.getElementById('app-root'));
  } catch (err) {
    alert(err.message || 'Failed to remove guide');
  }
};

window.moderateReview = async (id, status) => {
  try {
    await apiRequest(`/reviews/${id}/moderate`, 'PUT', { status });
    alert(`Review marked as ${status}`);
    renderAdminDashboard(document.getElementById('app-root'));
  } catch (err) {
    alert(err.message);
  }
};

// ================= PAGE 8: MY BOOKINGS =================
const renderMyBookingsPage = async (root) => {
  if (!currentUser) {
    return navigate('home');
  }

  root.innerHTML = '<div class="py-12 text-center text-slate-400">Loading your tickets...</div>';
  const data = await apiRequest('/bookings/my-bookings');

  root.innerHTML = `
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-royal-900">🎫 My Experience Bookings & Passes</h1>
      <p class="text-xs sm:text-sm text-slate-500 mt-1">View digital passes, slot timings, cancellations, and leave verified reviews.</p>
    </div>

    <div class="space-y-4">
      ${data.bookings.length === 0 ? '<div class="p-8 text-center bg-white rounded-2xl border text-slate-400">No bookings yet. Explore experiences and book your first trail!</div>' : ''}
      ${data.bookings.map((b) => `
        <div class="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex items-center space-x-2">
              <span class="text-xs font-extrabold px-2.5 py-0.5 rounded-full ${b.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}">
                ${b.status}
              </span>
              <span class="font-mono text-xs font-bold text-slate-500">${b.bookingReference}</span>
            </div>
            <h3 class="text-base font-bold text-royal-900">${b.experience?.title || 'Cultural Site Pass'}</h3>
            <p class="text-xs text-slate-500">📅 Date: ${b.slot ? `${b.slot.date} (${b.slot.startTime} - ${b.slot.endTime})` : 'Open Pass'} • 👥 ${b.numTickets} Guest(s)</p>
            <p class="text-xs text-slate-400">📍 Meeting Point: ${b.experience?.meetingPoint || 'Main Gate'}</p>
          </div>

          <div class="flex flex-col sm:items-end space-y-2">
            <span class="text-base font-black text-heritage-600">₹${b.totalAmount}</span>
            <div class="flex items-center space-x-2">
              ${b.status === 'CONFIRMED' ? `
                <button onclick="cancelUserBooking('${b.id}')" class="text-xs font-bold text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 transition">
                  Cancel & Refund
                </button>
                <button onclick="openReviewModal('${b.id}', '${b.experienceId}')" class="text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-300 transition">
                  ⭐ Write Review
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
};

window.cancelUserBooking = async (id) => {
  if (!confirm('Are you sure you want to cancel? Refund will be credited immediately to your digital wallet according to cancellation policy (>24h: 100%, 12-24h: 50%).')) return;
  try {
    const res = await apiRequest(`/bookings/${id}/cancel`, 'POST', { reason: 'Customer requested' });
    alert(`Booking cancelled! Refund of ₹${res.refundAmount} (${res.refundPercentage}%) credited to your wallet.`);
    loadWalletBalance();
    renderMyBookingsPage(document.getElementById('app-root'));
  } catch (err) {
    alert(err.message);
  }
};

// ================= COMPONENT CARDS =================
const renderSiteCard = (site) => `
  <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col">
    <div class="relative h-48 overflow-hidden group">
      <img src="${site.images[0]}" alt="${site.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
      <div class="absolute top-3 left-3 bg-royal-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
        ${site.siteType}
      </div>
      <div class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md text-slate-800 text-xs font-black px-2.5 py-1 rounded-full shadow">
        ${site.entryFee === 0 ? 'FREE' : `₹${site.entryFee}`}
      </div>
    </div>

    <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
      <div>
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">📍 ${site.city}, ${site.state}</span>
          <div class="flex items-center space-x-1.5 text-xs text-slate-500">
            ${site.accessibilityInfo?.wheelchairAccessible ? '<span title="Wheelchair accessible">♿</span>' : ''}
            ${site.accessibilityInfo?.seniorFriendly ? '<span title="Senior friendly">👴</span>' : ''}
          </div>
        </div>
        <h3 class="font-bold text-base text-royal-900 mt-1">${site.displayName || site.name}</h3>
        <p class="text-xs text-slate-500 line-clamp-2 mt-1">${site.localizedDescription || site.audioTranscript?.[currentLanguage] || site.audioTranscript?.en}</p>
      </div>

      <div class="flex items-center space-x-2 pt-1">
        <button onclick="openVirtualTourModal('${site.id}')" class="flex-1 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition">
          <span>🔄</span> <span>${t('virtual_tour')}</span>
        </button>
        <button onclick="openCrowdSmartModal('${site.id}')" class="px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-bold text-xs flex items-center space-x-1 transition" title="View crowd prediction & off-peak hours">
          <span>📊</span> <span>Crowd &amp; Timing</span>
        </button>
      </div>
    </div>
  </div>
`;

const renderExperienceCard = (exp) => `
  <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col">
    <div class="relative h-48 overflow-hidden group">
      <img src="${exp.images[0]}" alt="${exp.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
      <div class="absolute top-3 left-3 bg-heritage-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
        ${exp.category.replace('_', ' ')}
      </div>
      <div class="absolute bottom-3 right-3 bg-royal-900/90 text-white text-xs font-black px-2.5 py-1 rounded-full shadow">
        ₹${exp.pricePerPerson} <span class="text-[10px] font-normal text-slate-300">/ person</span>
      </div>
    </div>

    <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
      <div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-400">📍 ${exp.city}</span>
          <span class="text-amber-500 font-bold">★ ${exp.ratingAvg} <span class="text-slate-400 font-normal">(${exp.ratingCount})</span></span>
        </div>
        <h3 class="font-bold text-sm text-royal-900 mt-1 line-clamp-2">${exp.displayTitle || exp.title}</h3>
        <p class="text-xs text-slate-500 line-clamp-2 mt-1">${exp.description}</p>
        
        <div class="flex flex-wrap gap-1.5 mt-2.5">
          ${exp.languages?.map((l) => `<span class="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded">${l}</span>`).join('') || ''}
        </div>
      </div>

      <div class="border-t border-slate-100 pt-3 flex items-center justify-between">
        <span class="text-xs text-slate-400">⏱️ ${exp.durationMinutes} mins</span>
        <button onclick="openBookingModal('${exp.id}')" class="px-4 py-2 bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-xs rounded-xl shadow-sm transition">
          ${t('book_now')}
        </button>
      </div>
    </div>
  </div>
`;

const renderFestivalCard = (fest) => `
  <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col">
    <div class="h-40 overflow-hidden">
      <img src="${fest.images[0]}" alt="${fest.title}" class="w-full h-full object-cover">
    </div>
    <div class="p-4 flex-1 flex flex-col justify-between space-y-2">
      <div>
        <span class="text-[11px] font-bold text-heritage-600 uppercase">📅 ${fest.startDate} to ${fest.endDate}</span>
        <h3 class="font-bold text-sm text-royal-900 mt-1">${fest.title}</h3>
        <p class="text-xs text-slate-500 line-clamp-2 mt-1">${fest.description}</p>
      </div>
      <p class="text-[11px] text-slate-400 font-medium">📍 ${fest.venue}</p>
    </div>
  </div>
`;

// ================= 360° PANORAMA & AUDIO PLAYER ENGINE =================
let canvas360, ctx360;
let img360 = new Image();
let isDragging360 = false;
let startX360 = 0, currentPanX = 0;

window.openVirtualTourModal = async (siteId) => {
  const data = await apiRequest(`/sites/${siteId}?lang=${currentLanguage}`);
  activeSiteForTour = data.site;

  document.getElementById('tour-modal-title').innerText = activeSiteForTour.displayName || activeSiteForTour.name;
  document.getElementById('tour-modal-subtitle').innerText = `360° Interactive Panoramic Tour • ${activeSiteForTour.city}`;
  document.getElementById('transcript-content').innerText = activeSiteForTour.currentTranscript || 'Narration transcript available in selected language.';
  document.getElementById('virtual-tour-modal').classList.remove('hidden');

  // Initialize Canvas 360 Viewport
  canvas360 = document.getElementById('panorama-canvas');
  ctx360 = canvas360.getContext('2d');
  canvas360.width = canvas360.clientWidth;
  canvas360.height = 360;

  img360.crossOrigin = 'anonymous';
  img360.src = activeSiteForTour.virtualTour360Url || activeSiteForTour.images[0];
  img360.onload = () => {
    draw360Panorama();
  };

  // Setup pan/drag controls
  canvas360.onmousedown = (e) => {
    isDragging360 = true;
    startX360 = e.clientX;
  };
  window.onmouseup = () => {
    isDragging360 = false;
  };
  canvas360.onmousemove = (e) => {
    if (!isDragging360) return;
    const dx = e.clientX - startX360;
    currentPanX = (currentPanX - dx * 1.5) % img360.width;
    if (currentPanX < 0) currentPanX += img360.width;
    startX360 = e.clientX;
    draw360Panorama();
  };

  // Touch drag for mobile
  canvas360.ontouchstart = (e) => {
    isDragging360 = true;
    startX360 = e.touches[0].clientX;
  };
  window.ontouchend = () => {
    isDragging360 = false;
  };
  canvas360.ontouchmove = (e) => {
    if (!isDragging360) return;
    const dx = e.touches[0].clientX - startX360;
    currentPanX = (currentPanX - dx * 1.5) % img360.width;
    if (currentPanX < 0) currentPanX += img360.width;
    startX360 = e.touches[0].clientX;
    draw360Panorama();
  };
};

const draw360Panorama = () => {
  if (!ctx360 || !img360.complete) return;
  const cw = canvas360.width;
  const ch = canvas360.height;

  ctx360.clearRect(0, 0, cw, ch);
  // Cylindrical wrapped panorama projection
  const sourceWidth = img360.width;
  const sourceHeight = img360.height;

  let x = currentPanX % sourceWidth;
  ctx360.drawImage(img360, x, 0, cw, sourceHeight, 0, 0, cw, ch);
  if (x + cw > sourceWidth) {
    const overflow = (x + cw) - sourceWidth;
    ctx360.drawImage(img360, 0, 0, overflow, sourceHeight, cw - overflow, 0, overflow, ch);
  }
};

window.closeVirtualTourModal = () => {
  document.getElementById('virtual-tour-modal').classList.add('hidden');
  const player = document.getElementById('audio-player');
  player.pause();
  document.getElementById('audio-play-btn').innerText = '▶';
};

window.toggleAudioGuide = () => {
  const player = document.getElementById('audio-player');
  const btn = document.getElementById('audio-play-btn');
  const status = document.getElementById('audio-status-text');

  if (player.paused) {
    player.src = activeSiteForTour.audioGuideUrl;
    player.play().catch(() => {});
    btn.innerText = '⏸';
    status.innerText = 'Now playing audio guide...';
  } else {
    player.pause();
    btn.innerText = '▶';
    status.innerText = 'Audio paused.';
  }
};

window.toggleTranscriptView = () => {
  const box = document.getElementById('transcript-box');
  const btn = document.getElementById('transcript-toggle-btn');
  box.classList.toggle('hidden');
  btn.innerText = box.classList.contains('hidden') ? 'Show Localized Transcript' : 'Hide Transcript';
};

// ================= REAL-TIME SEAT LOCKING & BOOKING SYSTEM =================
window.openBookingModal = async (expId) => {
  if (!currentUser) {
    return openAuthModal('login');
  }

  const data = await apiRequest(`/experiences/${expId}`);
  activeExperienceForBooking = data.experience;
  selectedTicketCount = 1;
  activeBookingLock = null;
  clearInterval(lockCountdownInterval);

  document.getElementById('book-modal-title').innerText = activeExperienceForBooking.title;
  document.getElementById('seat-lock-banner').classList.add('hidden');
  document.getElementById('book-action-btn').innerHTML = '<span>🔒 Lock Seats & Proceed</span>';

  // Render Slots
  const slotsContainer = document.getElementById('slots-picker-container');
  if (activeExperienceForBooking.slots.length === 0) {
    slotsContainer.innerHTML = '<p class="text-xs text-red-500">No upcoming slots scheduled.</p>';
    return;
  }

  activeSlotForBooking = activeExperienceForBooking.slots[0];
  slotsContainer.innerHTML = activeExperienceForBooking.slots.map((s, idx) => `
    <button onclick="selectBookingSlot('${s.id}')" id="slot-btn-${s.id}" class="slot-select-btn p-3 rounded-xl border text-left text-xs transition flex justify-between items-center ${idx === 0 ? 'border-heritage-600 bg-orange-50/50' : 'border-slate-200 hover:bg-slate-50'}">
      <div>
        <p class="font-bold text-slate-800">📅 ${s.date} • ⏰ ${s.startTime} - ${s.endTime}</p>
        <p class="text-[11px] text-emerald-600 font-semibold">${s.availableSeats} seats remaining</p>
      </div>
      <span class="text-xs font-bold text-slate-400">Select</span>
    </button>
  `).join('');

  updateBookingPriceBreakdown();
  document.getElementById('booking-modal').classList.remove('hidden');
};

window.selectBookingSlot = (slotId) => {
  activeSlotForBooking = activeExperienceForBooking.slots.find((s) => s.id === slotId);
  document.querySelectorAll('.slot-select-btn').forEach((btn) => {
    btn.classList.remove('border-heritage-600', 'bg-orange-50/50');
    btn.classList.add('border-slate-200');
  });
  document.getElementById(`slot-btn-${slotId}`).classList.add('border-heritage-600', 'bg-orange-50/50');
  updateBookingPriceBreakdown();
};

window.changeTicketCount = (delta) => {
  if (activeBookingLock) return alert('Seats are already locked. Cancel to re-select.');
  const maxAvail = activeSlotForBooking ? activeSlotForBooking.availableSeats : 10;
  const newCount = selectedTicketCount + delta;
  if (newCount >= 1 && newCount <= maxAvail) {
    selectedTicketCount = newCount;
    document.getElementById('ticket-count-display').innerText = selectedTicketCount;
    updateBookingPriceBreakdown();
  }
};

let currentDynamicPricingInfo = null;

const updateBookingPriceBreakdown = async () => {
  const baseRate = activeExperienceForBooking.pricePerPerson;
  let effectiveRate = baseRate;
  let discountNote = '';

  // Check off-peak dynamic pricing quote
  try {
    const slotId = activeSlotForBooking?.id;
    const dynamicRes = await apiRequest(`/experiences/${activeExperienceForBooking.id}/dynamic-pricing${slotId ? `?slotId=${slotId}` : ''}`);
    if (dynamicRes && dynamicRes.success) {
      currentDynamicPricingInfo = dynamicRes;
      effectiveRate = dynamicRes.effectivePrice;
      if (dynamicRes.discountPercent > 0) {
        discountNote = `⚡ Off-Peak Discount Active: ${dynamicRes.discountPercent}% OFF (${dynamicRes.explanation})`;
      } else if (dynamicRes.isFestivalDay) {
        discountNote = `🛡️ Festival Price Cap Active: Protected fare during festival week.`;
      }
    }
  } catch (e) {
    console.warn('Dynamic pricing quote fallback:', e);
  }

  const base = effectiveRate * selectedTicketCount;
  const originalBase = baseRate * selectedTicketCount;
  const fee = Math.round(base * 0.1 * 100) / 100;

  const basePriceEl = document.getElementById('breakdown-base-price');
  if (basePriceEl) {
    if (effectiveRate < baseRate) {
      basePriceEl.innerHTML = `<span class="line-through text-slate-400 mr-1.5">₹${originalBase}</span> <span class="text-emerald-700 font-extrabold">₹${base}</span>`;
    } else {
      basePriceEl.innerText = `₹${base}`;
    }
  }

  const feeEl = document.getElementById('breakdown-fee');
  if (feeEl) feeEl.innerText = `₹${fee}`;

  const totalEl = document.getElementById('breakdown-total');
  if (totalEl) totalEl.innerText = `₹${base}`;

  const capStatus = document.getElementById('slot-capacity-status');
  if (capStatus) {
    capStatus.innerText = `${activeSlotForBooking?.availableSeats || 0} seats left in this slot`;
  }

  // Update or insert dynamic pricing banner in modal if present
  let dynamicBanner = document.getElementById('booking-dynamic-pricing-banner');
  if (!dynamicBanner) {
    const breakdownBox = document.getElementById('breakdown-base-price')?.closest('.p-2\\.5, .p-3');
    if (breakdownBox && breakdownBox.parentNode) {
      dynamicBanner = document.createElement('div');
      dynamicBanner.id = 'booking-dynamic-pricing-banner';
      dynamicBanner.className = 'p-2 rounded-xl text-[10px] font-bold border transition';
      breakdownBox.parentNode.insertBefore(dynamicBanner, breakdownBox);
    }
  }

  if (dynamicBanner) {
    if (discountNote) {
      dynamicBanner.classList.remove('hidden');
      dynamicBanner.className = 'p-2 rounded-xl text-[10px] font-bold border bg-emerald-50 text-emerald-800 border-emerald-200';
      dynamicBanner.innerText = discountNote;
    } else {
      dynamicBanner.classList.add('hidden');
    }
  }
};

window.setPaymentMethod = (method) => {
  selectedPaymentMethod = method;
  const pwBox = document.getElementById('booking-wallet-password-box');
  if (pwBox) {
    pwBox.classList.toggle('hidden', method !== 'WALLET');
  }
};

window.closeBookingModal = () => {
  clearInterval(lockCountdownInterval);
  document.getElementById('booking-modal').classList.add('hidden');
};

// ================= CROWD-SMART VISIT TIMES MODAL =================
window.openCrowdSmartModal = async (siteId) => {
  let modal = document.getElementById('crowd-smart-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'crowd-smart-modal';
    modal.className = 'fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
      <div class="p-4 bg-royal-900 text-white flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <span class="text-xl">📊</span>
          <div>
            <h3 class="font-extrabold text-sm" id="crowd-modal-sitename">Crowd-Smart Visit Times &amp; Dynamic Pricing</h3>
            <p class="text-[10px] text-amber-200">Rule-Based Footfall Forecasting &amp; Off-Peak Incentives</p>
          </div>
        </div>
        <button onclick="closeCrowdSmartModal()" class="text-slate-400 hover:text-white text-lg font-bold">✕</button>
      </div>

      <div class="p-5 overflow-y-auto space-y-4 text-xs">
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start space-x-2.5">
          <span class="text-xl">💡</span>
          <div>
            <span class="font-bold text-amber-950 block">Viva Feature Point:</span>
            <p class="text-[11px] text-amber-800 leading-relaxed">
              "Rule-based dynamic pricing that spreads tourists across the day." Off-peak hours unlock up to 20% discounts to prevent congestion, while festival days enforce consumer price caps.
            </p>
          </div>
        </div>

        <div id="crowd-modal-loading" class="py-8 text-center text-slate-400">Loading crowd analysis...</div>
        <div id="crowd-modal-content" class="hidden space-y-4"></div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  try {
    const res = await apiRequest(`/sites/${siteId}/crowd-smart`);
    const c = res.crowdData;
    const s = res.site;

    document.getElementById('crowd-modal-sitename').innerText = `${s.name} • Crowd Forecast`;
    document.getElementById('crowd-modal-loading').classList.add('hidden');
    const content = document.getElementById('crowd-modal-content');
    content.classList.remove('hidden');

    content.innerHTML = `
      <!-- Today's General Alert Banner -->
      <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <span class="font-bold text-slate-700">Date: ${c.date} ${c.isWeekend ? '<span class="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">Weekend Traffic</span>' : '<span class="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Weekday</span>'}</span>
          <p class="text-[11px] text-slate-500 mt-0.5">🌟 Recommended Quiet Window: <strong class="text-emerald-700">${c.recommendedQuietHour}</strong></p>
        </div>
        ${c.isFestivalDay ? `
          <div class="text-right">
            <span class="text-[10px] bg-purple-100 text-purple-800 font-extrabold px-2 py-0.5 rounded-full">Festival Week</span>
            <span class="block text-[10px] text-purple-700 mt-0.5 font-semibold">Fare Capping Active</span>
          </div>
        ` : ''}
      </div>

      <!-- Hourly Crowd Matrix -->
      <div>
        <h4 class="font-bold text-slate-800 text-xs mb-2">Hourly Crowd Level &amp; Off-Peak Incentive Matrix</h4>
        <div class="space-y-2">
          ${c.hourlyBreakdown.map((item) => `
            <div class="p-2.5 rounded-xl border ${item.crowdLevel === 'LOW' ? 'bg-emerald-50/60 border-emerald-200' : (item.crowdLevel === 'MEDIUM' ? 'bg-amber-50/60 border-amber-200' : 'bg-rose-50/60 border-rose-200')} flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div class="space-y-0.5">
                <div class="flex items-center space-x-2">
                  <span class="font-mono font-bold text-slate-900">${item.hour}</span>
                  <span class="text-[10px] text-slate-500 font-medium">(${item.label})</span>
                </div>
                <p class="text-[10px] text-slate-600">${item.crowdTip}</p>
              </div>

              <div class="flex items-center space-x-2 self-start sm:self-auto">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${item.crowdLevel === 'LOW' ? 'bg-emerald-200 text-emerald-900' : (item.crowdLevel === 'MEDIUM' ? 'bg-amber-200 text-amber-900' : 'bg-rose-200 text-rose-900')}">
                  ${item.crowdLevel} CROWD
                </span>
                ${item.offPeakDiscount > 0 ? `
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-sm">
                    ${item.offPeakDiscount}% OFF
                  </span>
                ` : `
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                    Standard Rate
                  </span>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Methodology Clarification Note -->
      <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[10px] text-slate-500 leading-relaxed">
        <strong>Report Note:</strong> Crowd projections are synthesized via our rule engine evaluating confirmed bookings count, calendar festival dates, and historical weekday/weekend footfall distributions.
      </div>
    `;
  } catch (err) {
    alert('Failed to load crowd forecast: ' + err.message);
    closeCrowdSmartModal();
  }
};

window.closeCrowdSmartModal = () => {
  const modal = document.getElementById('crowd-smart-modal');
  if (modal) modal.classList.add('hidden');
};

window.handleLockOrConfirm = async () => {
  // If not locked yet, execute ATOMIC SEAT LOCK
  if (!activeBookingLock) {
    try {
      const lockRes = await apiRequest('/bookings/lock-slot', 'POST', {
        slotId: activeSlotForBooking.id,
        experienceId: activeExperienceForBooking.id,
        numTickets: selectedTicketCount
      });

      activeBookingLock = lockRes.booking;
      document.getElementById('seat-lock-banner').classList.remove('hidden');
      document.getElementById('book-action-btn').innerHTML = '<span>💳 Confirm & Complete Payment</span>';

      // Start 10-minute countdown
      let remainingSeconds = 600;
      clearInterval(lockCountdownInterval);
      lockCountdownInterval = setInterval(() => {
        remainingSeconds--;
        const mins = Math.floor(remainingSeconds / 60);
        const secs = remainingSeconds % 60;
        document.getElementById('lock-timer-text').innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        if (remainingSeconds <= 0) {
          clearInterval(lockCountdownInterval);
          alert('Seat lock reservation expired! Please try booking again.');
          closeBookingModal();
        }
      }, 1000);

    } catch (err) {
      alert(err.message || 'Failed to lock seats');
    }
  } else {
    // Confirm booking
    let password = null;
    if (selectedPaymentMethod === 'WALLET') {
      const pwInput = document.getElementById('booking-wallet-password');
      password = pwInput ? pwInput.value.trim() : null;
      if (!password) {
        return alert('Please enter your account password to authorize the money transfer from your wallet.');
      }
    }

    try {
      const res = await apiRequest('/bookings/confirm', 'POST', {
        bookingId: activeBookingLock.id,
        paymentMethod: selectedPaymentMethod,
        password
      });

      clearInterval(lockCountdownInterval);
      closeBookingModal();
      alert(`🎉 Booking Confirmed!\nReference Code: ${res.reference}\nTickets have been added to 'My Bookings'.`);
      loadWalletBalance();
      navigate('my-bookings');
    } catch (err) {
      alert(err.message || 'Payment confirmation failed');
    }
  }
};

// ================= VERIFIED REVIEWS =================
let activeBookingIdForReview = null;
let activeExperienceIdForReview = null;

window.openReviewModal = (bookingId, experienceId) => {
  activeBookingIdForReview = bookingId;
  activeExperienceIdForReview = experienceId;
  selectedReviewRating = 5;
  setRating(5);
  document.getElementById('review-comment').value = '';
  document.getElementById('review-modal').classList.remove('hidden');
};

window.closeReviewModal = () => {
  document.getElementById('review-modal').classList.add('hidden');
};

window.setRating = (val) => {
  selectedReviewRating = val;
  const stars = document.getElementById('star-selector').children;
  for (let i = 0; i < 5; i++) {
    stars[i].classList.toggle('text-amber-400', i < val);
    stars[i].classList.toggle('text-slate-300', i >= val);
  }
};

window.submitVerifiedReview = async () => {
  const comment = document.getElementById('review-comment').value.trim();
  const photo = document.getElementById('review-photo-url').value.trim();
  if (!comment) return alert('Please enter your review text');

  try {
    await apiRequest('/reviews', 'POST', {
      bookingId: activeBookingIdForReview,
      experienceId: activeExperienceIdForReview,
      rating: selectedReviewRating,
      comment,
      photos: photo ? [photo] : []
    });

    alert('Thank you! Your verified review has been published.');
    closeReviewModal();
    navigate('my-bookings');
  } catch (err) {
    alert(err.message);
  }
};

// ================= AI HERITAGE CHATBOT CLIENT =================
window.toggleAiChatWindow = () => {
  const win = document.getElementById('ai-chat-window');
  if (!win) return;
  win.classList.toggle('hidden');
  if (!win.classList.contains('hidden')) {
    const input = document.getElementById('ai-chat-input');
    if (input) input.focus();
    scrollAiChatToBottom();
  }
};

window.sendQuickAiPrompt = (question) => {
  const input = document.getElementById('ai-chat-input');
  if (input) {
    input.value = question;
    submitAiChat();
  }
};

window.submitAiChat = async (e) => {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('ai-chat-input');
  if (!input) return;
  const question = input.value.trim();
  if (!question) return;

  input.value = '';
  appendAiChatMessage('user', question);

  // Show thinking indicator
  const typingId = appendAiThinkingIndicator();

  try {
    const res = await apiRequest('/ai-chat', 'POST', {
      message: question,
      lang: currentLanguage || 'en'
    });

    removeAiThinkingIndicator(typingId);
    if (res && res.reply) {
      appendAiChatMessage('bot', res.reply);
    } else {
      appendAiChatMessage('bot', 'I could not find detailed historical archives on that topic. Try asking about Golconda Fort, Charminar, Qutb Shahi Tombs, Hampi, or Bathukamma festival!');
    }
  } catch (err) {
    removeAiThinkingIndicator(typingId);
    appendAiChatMessage('bot', 'Connection issue. Please ask again in a moment.');
  }
};

const appendAiChatMessage = (sender, text) => {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = sender === 'user' ? 'flex justify-end' : 'flex items-start space-x-2';

  if (sender === 'user') {
    msgDiv.innerHTML = `
      <div class="p-3 bg-gradient-to-r from-heritage-600 to-orange-600 text-white rounded-2xl rounded-tr-none shadow-sm max-w-[85%] text-xs leading-relaxed">
        ${escapeHtml(text)}
      </div>
    `;
  } else {
    // Format basic markdown like bold text and lists
    const formattedHtml = formatChatMarkdown(text);
    msgDiv.innerHTML = `
      <div class="w-7 h-7 rounded-full bg-heritage-100 text-heritage-700 flex-shrink-0 flex items-center justify-center font-bold text-xs mt-0.5">
        🤖
      </div>
      <div class="p-3 bg-white border border-slate-200 rounded-2xl rounded-tl-none shadow-sm max-w-[85%] text-slate-800 text-xs leading-relaxed space-y-1">
        ${formattedHtml}
      </div>
    `;
  }

  container.appendChild(msgDiv);
  scrollAiChatToBottom();
};

const appendAiThinkingIndicator = () => {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return null;

  const id = 'typing_' + Date.now();
  const typingDiv = document.createElement('div');
  typingDiv.id = id;
  typingDiv.className = 'flex items-start space-x-2';
  typingDiv.innerHTML = `
    <div class="w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex-shrink-0 flex items-center justify-center text-xs">
      🏛️
    </div>
    <div class="p-2.5 bg-white border border-amber-200 rounded-2xl rounded-tl-none text-slate-500 text-[11px] flex items-center space-x-1.5 shadow-sm">
      <span class="animate-spin text-xs">⏳</span>
      <span>Consulting heritage chronicles...</span>
    </div>
  `;
  container.appendChild(typingDiv);
  scrollAiChatToBottom();
  return id;
};

const removeAiThinkingIndicator = (id) => {
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.remove();
};

const scrollAiChatToBottom = () => {
  const container = document.getElementById('ai-chat-messages');
  if (container) {
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }
};

const formatChatMarkdown = (str) => {
  if (!str) return '';
  return str
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n• /g, '<br/>• ')
    .replace(/\n(\d+\.) /g, '<br/>$1 ');
};

const escapeHtml = (unsafe) => {
  return (unsafe || '')
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};
