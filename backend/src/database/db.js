import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// Global in-memory state
let data = {
  users: [],
  providerProfiles: [],
  heritageSites: [],
  experiences: [],
  experienceSlots: [],
  bookings: [],
  walletTransactions: [],
  itineraries: [],
  itineraryItems: [],
  festivals: [],
  reviews: [],
  notifications: [],
  contentTranslations: [],
  passportCheckins: [],
  userBadges: []
};

// Async mutex to guarantee atomic ACID transactions and concurrency safety
class Mutex {
  constructor() {
    this._queue = [];
    this._locked = false;
  }

  acquire() {
    return new Promise((resolve) => {
      if (!this._locked) {
        this._locked = true;
        resolve();
      } else {
        this._queue.push(resolve);
      }
    });
  }

  release() {
    if (this._queue.length > 0) {
      const nextResolve = this._queue.shift();
      nextResolve();
    } else {
      this._locked = false;
    }
  }
}

const dbMutex = new Mutex();

export const initDb = async () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      data = JSON.parse(raw);
    } else {
      await persistDb();
    }
  } catch (err) {
    console.error('Error loading data file, initializing fresh:', err);
  }
};

export const persistDb = async () => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist database file:', err);
  }
};

/**
 * Execute an atomic transaction with a mutual exclusion lock
 */
export const transaction = async (callback) => {
  await dbMutex.acquire();
  // Deep clone data to allow rollback on failure
  const snapshot = JSON.parse(JSON.stringify(data));
  try {
    const result = await callback(db);
    await persistDb();
    return result;
  } catch (error) {
    // Rollback to previous snapshot
    data = snapshot;
    throw error;
  } finally {
    dbMutex.release();
  }
};

// Data Access Layer with Collection Handlers
export const db = {
  transaction,

  users: {
    findMany: (filter = () => true) => data.users.filter(filter),
    findUnique: (predicate) => data.users.find(predicate),
    findById: (id) => data.users.find((u) => u.id === id),
    findByEmail: (email) => data.users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
    create: async (item) => {
      const user = { ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      data.users.push(user);
      await persistDb();
      return user;
    },
    update: async (id, updates) => {
      const idx = data.users.findIndex((u) => u.id === id);
      if (idx === -1) return null;
      data.users[idx] = { ...data.users[idx], ...updates, updatedAt: new Date().toISOString() };
      await persistDb();
      return data.users[idx];
    }
  },

  providerProfiles: {
    findMany: (filter = () => true) => data.providerProfiles.filter(filter),
    findUnique: (predicate) => data.providerProfiles.find(predicate),
    findByUserId: (userId) => data.providerProfiles.find((p) => p.userId === userId),
    findById: (id) => data.providerProfiles.find((p) => p.id === id),
    create: async (item) => {
      const profile = { ...item, createdAt: new Date().toISOString() };
      data.providerProfiles.push(profile);
      await persistDb();
      return profile;
    },
    update: async (id, updates) => {
      const idx = data.providerProfiles.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      data.providerProfiles[idx] = { ...data.providerProfiles[idx], ...updates };
      await persistDb();
      return data.providerProfiles[idx];
    },
    delete: async (id) => {
      const profile = data.providerProfiles.find((p) => p.id === id);
      if (!profile) return false;
      // Remove provider profile
      data.providerProfiles = data.providerProfiles.filter((p) => p.id !== id);
      // Remove or deactivate associated experiences
      const expIds = data.experiences.filter((e) => e.providerId === id).map((e) => e.id);
      data.experiences = data.experiences.filter((e) => e.providerId !== id);
      data.experienceSlots = data.experienceSlots.filter((s) => !expIds.includes(s.experienceId));
      // Revert user role back to TOURIST
      const userIdx = data.users.findIndex((u) => u.id === profile.userId);
      if (userIdx !== -1) {
        data.users[userIdx].role = 'TOURIST';
      }
      await persistDb();
      return true;
    }
  },

  heritageSites: {
    findMany: (filter = () => true) => data.heritageSites.filter(filter),
    findById: (id) => data.heritageSites.find((s) => s.id === id),
    findBySlug: (slug) => data.heritageSites.find((s) => s.slug === slug),
    create: async (item) => {
      const site = { ...item, createdAt: new Date().toISOString() };
      data.heritageSites.push(site);
      await persistDb();
      return site;
    },
    update: async (id, updates) => {
      const idx = data.heritageSites.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      data.heritageSites[idx] = { ...data.heritageSites[idx], ...updates };
      await persistDb();
      return data.heritageSites[idx];
    }
  },

  experiences: {
    findMany: (filter = () => true) => data.experiences.filter(filter),
    findById: (id) => data.experiences.find((e) => e.id === id),
    findBySlug: (slug) => data.experiences.find((e) => e.slug === slug),
    findByProviderId: (providerId) => data.experiences.filter((e) => e.providerId === providerId),
    create: async (item) => {
      const exp = { ...item, createdAt: new Date().toISOString() };
      data.experiences.push(exp);
      await persistDb();
      return exp;
    },
    update: async (id, updates) => {
      const idx = data.experiences.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      data.experiences[idx] = { ...data.experiences[idx], ...updates };
      await persistDb();
      return data.experiences[idx];
    }
  },

  experienceSlots: {
    findMany: (filter = () => true) => data.experienceSlots.filter(filter),
    findById: (id) => data.experienceSlots.find((s) => s.id === id),
    findByExperienceId: (expId) => data.experienceSlots.filter((s) => s.experienceId === expId),
    create: async (item) => {
      data.experienceSlots.push(item);
      await persistDb();
      return item;
    },
    update: async (id, updates) => {
      const idx = data.experienceSlots.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      data.experienceSlots[idx] = { ...data.experienceSlots[idx], ...updates };
      await persistDb();
      return data.experienceSlots[idx];
    }
  },

  bookings: {
    findMany: (filter = () => true) => data.bookings.filter(filter),
    findById: (id) => data.bookings.find((b) => b.id === id),
    findByReference: (ref) => data.bookings.find((b) => b.bookingReference === ref),
    findByUserId: (userId) => data.bookings.filter((b) => b.userId === userId),
    findBySlotId: (slotId) => data.bookings.filter((b) => b.slotId === slotId),
    create: async (item) => {
      const booking = { ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      data.bookings.push(booking);
      await persistDb();
      return booking;
    },
    update: async (id, updates) => {
      const idx = data.bookings.findIndex((b) => b.id === id);
      if (idx === -1) return null;
      data.bookings[idx] = { ...data.bookings[idx], ...updates, updatedAt: new Date().toISOString() };
      await persistDb();
      return data.bookings[idx];
    }
  },

  walletTransactions: {
    findMany: (filter = () => true) => data.walletTransactions.filter(filter),
    findByUserId: (userId) => data.walletTransactions.filter((w) => w.userId === userId),
    create: async (item) => {
      const tx = { ...item, createdAt: new Date().toISOString() };
      data.walletTransactions.push(tx);
      await persistDb();
      return tx;
    }
  },

  itineraries: {
    findMany: (filter = () => true) => data.itineraries.filter(filter),
    findById: (id) => data.itineraries.find((i) => i.id === id),
    findBySlug: (slug) => data.itineraries.find((i) => i.shareSlug === slug),
    findByUserId: (userId) => data.itineraries.filter((i) => i.userId === userId),
    create: async (item) => {
      const it = { ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      data.itineraries.push(it);
      await persistDb();
      return it;
    },
    update: async (id, updates) => {
      const idx = data.itineraries.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      data.itineraries[idx] = { ...data.itineraries[idx], ...updates, updatedAt: new Date().toISOString() };
      await persistDb();
      return data.itineraries[idx];
    },
    delete: async (id) => {
      data.itineraries = data.itineraries.filter((i) => i.id !== id);
      data.itineraryItems = data.itineraryItems.filter((item) => item.itineraryId !== id);
      await persistDb();
      return true;
    }
  },

  itineraryItems: {
    findMany: (filter = () => true) => data.itineraryItems.filter(filter),
    findByItineraryId: (itineraryId) => data.itineraryItems.filter((item) => item.itineraryId === itineraryId),
    create: async (item) => {
      data.itineraryItems.push(item);
      await persistDb();
      return item;
    },
    delete: async (id) => {
      data.itineraryItems = data.itineraryItems.filter((i) => i.id !== id);
      await persistDb();
      return true;
    }
  },

  festivals: {
    findMany: (filter = () => true) => data.festivals.filter(filter),
    findById: (id) => data.festivals.find((f) => f.id === id),
    create: async (item) => {
      const f = { ...item, createdAt: new Date().toISOString() };
      data.festivals.push(f);
      await persistDb();
      return f;
    }
  },

  reviews: {
    findMany: (filter = () => true) => data.reviews.filter(filter),
    findById: (id) => data.reviews.find((r) => r.id === id),
    findByTarget: (targetType, targetId) =>
      data.reviews.filter((r) => r.targetType === targetType && (r.siteId === targetId || r.experienceId === targetId)),
    create: async (item) => {
      const r = { ...item, createdAt: new Date().toISOString() };
      data.reviews.push(r);
      await persistDb();
      return r;
    },
    update: async (id, updates) => {
      const idx = data.reviews.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      data.reviews[idx] = { ...data.reviews[idx], ...updates };
      await persistDb();
      return data.reviews[idx];
    }
  },

  notifications: {
    findMany: (filter = () => true) => data.notifications.filter(filter),
    findByUserId: (userId) =>
      data.notifications
        .filter((n) => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    create: async (item) => {
      const n = { ...item, isRead: false, createdAt: new Date().toISOString() };
      data.notifications.push(n);
      await persistDb();
      return n;
    },
    update: async (id, updates) => {
      const idx = data.notifications.findIndex((n) => n.id === id);
      if (idx === -1) return null;
      data.notifications[idx] = { ...data.notifications[idx], ...updates };
      await persistDb();
      return data.notifications[idx];
    },
    markAllRead: async (userId) => {
      data.notifications.forEach((n) => {
        if (n.userId === userId) n.isRead = true;
      });
      await persistDb();
      return true;
    }
  },

  contentTranslations: {
    findMany: (filter = () => true) => data.contentTranslations.filter(filter),
    findTranslation: (entityType, entityId, language, fieldName) =>
      data.contentTranslations.find(
        (t) =>
          t.entityType === entityType &&
          t.entityId === entityId &&
          t.language === language &&
          t.fieldName === fieldName
      ),
    create: async (item) => {
      data.contentTranslations.push(item);
      await persistDb();
      return item;
    }
  },

  passportCheckins: {
    findMany: (filter = () => true) => (data.passportCheckins || []).filter(filter),
    findByUserId: (userId) => (data.passportCheckins || []).filter((c) => c.userId === userId),
    findUnique: (userId, siteId) => (data.passportCheckins || []).find((c) => c.userId === userId && c.siteId === siteId),
    create: async (item) => {
      if (!data.passportCheckins) data.passportCheckins = [];
      const checkin = { ...item, createdAt: new Date().toISOString() };
      data.passportCheckins.push(checkin);
      await persistDb();
      return checkin;
    }
  },

  userBadges: {
    findMany: (filter = () => true) => (data.userBadges || []).filter(filter),
    findByUserId: (userId) => (data.userBadges || []).filter((b) => b.userId === userId),
    findUnique: (userId, trailId) => (data.userBadges || []).find((b) => b.userId === userId && b.trailId === trailId),
    create: async (item) => {
      if (!data.userBadges) data.userBadges = [];
      const badge = { ...item, createdAt: new Date().toISOString() };
      data.userBadges.push(badge);
      await persistDb();
      return badge;
    }
  },

  // Reset helper for tests
  _resetAll: async (initialState) => {
    data = JSON.parse(JSON.stringify(initialState));
    await persistDb();
  },

  _getRawData: () => data
};
