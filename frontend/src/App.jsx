import React, { useState, useEffect } from 'react';

export default function App() {
  const [lang, setLang] = useState('en');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if hosted inside backend or standalone
    console.log('HeritageTrail React App Loaded');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-md">
              🏛️
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Heritage<span className="text-orange-600">Trail</span>
              </span>
              <span className="text-[10px] block font-semibold text-slate-400 uppercase tracking-widest -mt-1">
                Culture & Experiences
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="text-xs bg-slate-100 border border-slate-300 rounded-lg py-1.5 px-2.5"
            >
              <option value="en">English (EN)</option>
              <option value="hi">हिन्दी (HI)</option>
              <option value="te">తెలుగు (TE)</option>
            </select>
            <a
              href="http://localhost:5000"
              className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white shadow"
            >
              Open Live Web App
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl mb-8">
          <span className="bg-orange-500/30 text-orange-200 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Full-Stack Digital Heritage Platform
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mt-4 leading-tight">
            HeritageTrail: Digital Heritage & Local Experience Booking
          </h1>
          <p className="text-slate-300 mt-4 max-w-2xl text-sm sm:text-base">
            Explore 360° virtual tours, book verified food walks & artisan workshops with transaction-safe seat locking, build custom itineraries, and celebrate cultural festivals in English, Hindi, and Telugu.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="http://localhost:5000"
              className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm shadow-lg transition"
            >
              🚀 Launch Full-Stack Experience
            </a>
            <a
              href="http://localhost:5000/api/health"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition"
            >
              🔌 REST API Health
            </a>
          </div>
        </div>

        {/* Modules Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="text-3xl">🏛️</div>
            <h3 className="font-bold text-base text-slate-900">Heritage Explorer</h3>
            <p className="text-xs text-slate-500">
              Interactive 360° panoramic virtual tours, accessible audio guides, visiting hours, and multilingual transcripts.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="text-3xl">🎭</div>
            <h3 className="font-bold text-base text-slate-900">Experiences & Locking</h3>
            <p className="text-xs text-slate-500">
              Culinary walks, artisan workshops, classical recitals with atomic 10-minute seat locking preventing overbooking.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="text-3xl">🧭</div>
            <h3 className="font-bold text-base text-slate-900">Itinerary & Festivals</h3>
            <p className="text-xs text-slate-500">
              Day-by-day itinerary creator with cost estimations, public links, and cultural festival date filters.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 HeritageTrail. All rights reserved.</p>
          <p>Roles: Tourist • Local Provider • Admin</p>
        </div>
      </footer>
    </div>
  );
}
