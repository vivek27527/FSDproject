import { db } from '../database/db.js';
import { checkSlotAvailability } from '../services/booking.service.js';

export const getExperiences = (req, res, next) => {
  try {
    const { category, city, language, maxPrice, search, lang = 'en' } = req.query;

    let exps = db.experiences.findMany((e) => e.isActive);

    if (category) {
      exps = exps.filter((e) => e.category.toUpperCase() === category.toUpperCase());
    }

    if (city) {
      exps = exps.filter((e) => e.city.toLowerCase() === city.toLowerCase());
    }

    if (maxPrice) {
      const priceNum = parseFloat(maxPrice);
      if (!isNaN(priceNum)) {
        exps = exps.filter((e) => e.pricePerPerson <= priceNum);
      }
    }

    if (language) {
      exps = exps.filter((e) =>
        e.languages?.some((l) => l.toLowerCase().includes(language.toLowerCase()))
      );
    }

    if (search) {
      const q = search.toLowerCase();
      exps = exps.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q)
      );
    }

    // Attach provider profile & localized titles
    const enriched = exps.map((e) => {
      const provider = db.providerProfiles.findById(e.providerId);
      let localizedTitle = e.title;
      if (lang !== 'en') {
        const trans = db.contentTranslations.findTranslation('EXPERIENCE', e.id, lang, 'title');
        if (trans) localizedTitle = trans.translation;
      }
      return {
        ...e,
        displayTitle: localizedTitle,
        provider: provider
          ? {
              id: provider.id,
              businessName: provider.businessName,
              ratingAvg: provider.ratingAvg,
              isVerified: provider.isVerified
            }
          : null
      };
    });

    res.json({ success: true, count: enriched.length, experiences: enriched });
  } catch (err) {
    next(err);
  }
};

export const getExperienceByIdOrSlug = (req, res, next) => {
  try {
    const { identifier } = req.params;
    const { lang = 'en' } = req.query;

    const exp = db.experiences.findById(identifier) || db.experiences.findBySlug(identifier);
    if (!exp) {
      return res.status(404).json({ success: false, message: 'Experience listing not found' });
    }

    const provider = db.providerProfiles.findById(exp.providerId);
    const providerUser = provider ? db.users.findById(provider.userId) : null;

    // Get upcoming slots with dynamic real-time availability
    const slots = db.experienceSlots
      .findByExperienceId(exp.id)
      .filter((s) => !s.isCancelled)
      .map((s) => {
        const avail = checkSlotAvailability(s.id);
        return {
          ...s,
          availableSeats: avail ? avail.availableSeats : s.totalCapacity - s.bookedSeats
        };
      })
      .sort((a, b) => new Date(`${a.date}T${a.startTime}`) - new Date(`${b.date}T${b.startTime}`));

    // Reviews
    const reviews = db.reviews.findByTarget('EXPERIENCE', exp.id).filter((r) => r.status === 'PUBLISHED');

    // Localized title
    let localizedTitle = exp.title;
    if (lang !== 'en') {
      const trans = db.contentTranslations.findTranslation('EXPERIENCE', exp.id, lang, 'title');
      if (trans) localizedTitle = trans.translation;
    }

    res.json({
      success: true,
      experience: {
        ...exp,
        displayTitle: localizedTitle,
        provider: provider
          ? {
              id: provider.id,
              businessName: provider.businessName,
              bio: provider.bio,
              isVerified: provider.isVerified,
              ratingAvg: provider.ratingAvg,
              ratingCount: provider.ratingCount,
              contactName: providerUser?.name
            }
          : null,
        slots,
        reviews
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createExperience = async (req, res, next) => {
  try {
    const provider = db.providerProfiles.findByUserId(req.user.id);
    if (!provider && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'You must have a provider profile to create an experience' });
    }

    const {
      title,
      slug,
      category = 'HERITAGE_WALK',
      description,
      city,
      pricePerPerson,
      durationMinutes = 120,
      languages = ['English'],
      maxCapacity = 15,
      meetingPoint,
      images = [],
      accessibilityInfo = {}
    } = req.body;

    if (!title || !description || !pricePerPerson || !meetingPoint) {
      return res.status(400).json({ success: false, message: 'Title, description, price, and meeting point are required' });
    }

    const autoSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const exp = await db.experiences.create({
      id: `exp_${Date.now()}`,
      providerId: provider ? provider.id : req.body.providerId || 'prov_01',
      title,
      slug: autoSlug,
      category,
      description,
      city: city || 'Hyderabad',
      pricePerPerson: parseFloat(pricePerPerson),
      durationMinutes: parseInt(durationMinutes, 10),
      languages,
      maxCapacity: parseInt(maxCapacity, 10),
      meetingPoint,
      images,
      accessibilityInfo,
      isActive: true,
      ratingAvg: 5.0,
      ratingCount: 0
    });

    res.status(201).json({ success: true, experience: exp });
  } catch (err) {
    next(err);
  }
};
