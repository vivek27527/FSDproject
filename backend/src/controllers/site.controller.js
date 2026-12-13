import { db } from '../database/db.js';

export const getSites = (req, res, next) => {
  try {
    const { city, siteType, maxFee, wheelchair, seniorFriendly, search, lang = 'en' } = req.query;

    let sites = db.heritageSites.findMany((s) => s.isActive);

    if (city) {
      sites = sites.filter((s) => s.city.toLowerCase() === city.toLowerCase());
    }

    if (siteType) {
      sites = sites.filter((s) => s.siteType.toUpperCase() === siteType.toUpperCase());
    }

    if (maxFee) {
      const feeNum = parseFloat(maxFee);
      if (!isNaN(feeNum)) {
        sites = sites.filter((s) => s.entryFee <= feeNum);
      }
    }

    if (wheelchair === 'true') {
      sites = sites.filter((s) => s.accessibilityInfo?.wheelchairAccessible === true);
    }

    if (seniorFriendly === 'true') {
      sites = sites.filter((s) => s.accessibilityInfo?.seniorFriendly === true);
    }

    if (search) {
      const q = search.toLowerCase();
      sites = sites.filter((s) => s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q));
    }

    // Attach translation if requested lang is hi or te
    const enriched = sites.map((s) => {
      let localizedName = s.name;
      let localizedDesc = null;
      if (lang !== 'en') {
        const transName = db.contentTranslations.findTranslation('HERITAGE_SITE', s.id, lang, 'name');
        if (transName) localizedName = transName.translation;

        const transDesc = db.contentTranslations.findTranslation('HERITAGE_SITE', s.id, lang, 'description');
        if (transDesc) localizedDesc = transDesc.translation;
      }
      return {
        ...s,
        displayName: localizedName,
        localizedDescription: localizedDesc
      };
    });

    res.json({ success: true, count: enriched.length, sites: enriched });
  } catch (err) {
    next(err);
  }
};

export const getSiteByIdOrSlug = (req, res, next) => {
  try {
    const { identifier } = req.params;
    const { lang = 'en' } = req.query;

    const site = db.heritageSites.findById(identifier) || db.heritageSites.findBySlug(identifier);
    if (!site) {
      return res.status(404).json({ success: false, message: 'Heritage site not found' });
    }

    // Dynamic translations
    let localizedName = site.name;
    let localizedDesc = null;
    if (lang !== 'en') {
      const transName = db.contentTranslations.findTranslation('HERITAGE_SITE', site.id, lang, 'name');
      if (transName) localizedName = transName.translation;
      const transDesc = db.contentTranslations.findTranslation('HERITAGE_SITE', site.id, lang, 'description');
      if (transDesc) localizedDesc = transDesc.translation;
    }

    // Find reviews for this site
    const reviews = db.reviews.findByTarget('SITE', site.id).filter((r) => r.status === 'PUBLISHED');

    // Transcripts
    const transcript = site.audioTranscript?.[lang] || site.audioTranscript?.en || '';

    res.json({
      success: true,
      site: {
        ...site,
        displayName: localizedName,
        localizedDescription: localizedDesc,
        currentTranscript: transcript,
        reviews
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createSite = async (req, res, next) => {
  try {
    const {
      name,
      slug,
      city,
      state,
      siteType = 'MONUMENT',
      entryFee = 0.0,
      visitingHours = {},
      address,
      latitude,
      longitude,
      images = [],
      virtualTour360Url = null,
      audioGuideUrl = null,
      audioTranscript = {},
      accessibilityInfo = {}
    } = req.body;

    if (!name || !city || !address) {
      return res.status(400).json({ success: false, message: 'Name, city, and address are required' });
    }

    const autoSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const site = await db.heritageSites.create({
      id: `site_${Date.now()}`,
      name,
      slug: autoSlug,
      city,
      state: state || 'Telangana',
      siteType,
      entryFee: parseFloat(entryFee) || 0.0,
      visitingHours,
      address,
      latitude: parseFloat(latitude) || 17.385,
      longitude: parseFloat(longitude) || 78.486,
      images,
      virtualTour360Url,
      audioGuideUrl,
      audioTranscript,
      accessibilityInfo,
      isActive: true
    });

    res.status(201).json({ success: true, site });
  } catch (err) {
    next(err);
  }
};

export const updateSite = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await db.heritageSites.update(id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Site not found' });
    res.json({ success: true, site: updated });
  } catch (err) {
    next(err);
  }
};
