import { db } from '../database/db.js';

export const getMyItineraries = (req, res, next) => {
  try {
    const itineraries = db.itineraries.findByUserId(req.user.id);
    const enriched = itineraries.map((it) => {
      const items = db.itineraryItems.findByItineraryId(it.id);
      return {
        ...it,
        itemCount: items.length
      };
    });
    res.json({ success: true, count: enriched.length, itineraries: enriched });
  } catch (err) {
    next(err);
  }
};

export const getItineraryById = (req, res, next) => {
  try {
    const { id } = req.params;
    const it = db.itineraries.findById(id);
    if (!it) return res.status(404).json({ success: false, message: 'Itinerary not found' });

    if (it.userId !== req.user.id && !it.isPublic && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const items = db.itineraryItems.findByItineraryId(it.id).map((item) => {
      const site = item.siteId ? db.heritageSites.findById(item.siteId) : null;
      const exp = item.experienceId ? db.experiences.findById(item.experienceId) : null;
      const fest = item.festivalId ? db.festivals.findById(item.festivalId) : null;
      return {
        ...item,
        site,
        experience: exp,
        festival: fest
      };
    });

    res.json({ success: true, itinerary: { ...it, items } });
  } catch (err) {
    next(err);
  }
};

export const getSharedItinerary = (req, res, next) => {
  try {
    const { shareSlug } = req.params;
    const it = db.itineraries.findBySlug(shareSlug);
    if (!it) return res.status(404).json({ success: false, message: 'Itinerary not found' });

    const creator = db.users.findById(it.userId);
    const items = db.itineraryItems.findByItineraryId(it.id).map((item) => {
      const site = item.siteId ? db.heritageSites.findById(item.siteId) : null;
      const exp = item.experienceId ? db.experiences.findById(item.experienceId) : null;
      const fest = item.festivalId ? db.festivals.findById(item.festivalId) : null;
      return {
        ...item,
        site,
        experience: exp,
        festival: fest
      };
    });

    res.json({
      success: true,
      itinerary: {
        ...it,
        creatorName: creator ? creator.name : 'Heritage Explorer',
        items
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createItinerary = async (req, res, next) => {
  try {
    const { title, startDate, endDate, isPublic = true } = req.body;
    if (!title || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Title, start date, and end date are required' });
    }

    const shareSlug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Math.random().toString(36).substring(2, 7)}`;
    const it = await db.itineraries.create({
      id: `itin_${Date.now()}`,
      userId: req.user.id,
      title,
      startDate,
      endDate,
      estimatedCost: 0.0,
      shareSlug,
      isPublic
    });

    res.status(201).json({ success: true, itinerary: it });
  } catch (err) {
    next(err);
  }
};

export const addItemToItinerary = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { dayNumber, timeSlot, itemType, siteId, experienceId, festivalId, customNotes } = req.body;

    const it = db.itineraries.findById(id);
    if (!it) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    if (it.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    let itemCost = 0.0;
    if (itemType === 'SITE' && siteId) {
      const site = db.heritageSites.findById(siteId);
      itemCost = site ? site.entryFee : 0.0;
    } else if (itemType === 'EXPERIENCE' && experienceId) {
      const exp = db.experiences.findById(experienceId);
      itemCost = exp ? exp.pricePerPerson : 0.0;
    } else if (itemType === 'FESTIVAL' && festivalId) {
      const fest = db.festivals.findById(festivalId);
      itemCost = fest ? fest.ticketPrice : 0.0;
    }

    const item = await db.itineraryItems.create({
      id: `item_${Date.now()}`,
      itineraryId: it.id,
      dayNumber: parseInt(dayNumber, 10) || 1,
      timeSlot: timeSlot || 'Morning',
      itemType: itemType || 'SITE',
      siteId: siteId || null,
      experienceId: experienceId || null,
      festivalId: festivalId || null,
      customNotes: customNotes || '',
      cost: itemCost
    });

    // Recompute total cost
    const allItems = db.itineraryItems.findByItineraryId(it.id);
    const totalCost = allItems.reduce((acc, curr) => acc + (curr.cost || 0), 0);
    await db.itineraries.update(it.id, { estimatedCost: totalCost });

    res.status(201).json({ success: true, item, totalCost });
  } catch (err) {
    next(err);
  }
};

export const deleteItem = async (req, res, next) => {
  try {
    const { id, itemId } = req.params;
    const it = db.itineraries.findById(id);
    if (!it) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    if (it.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await db.itineraryItems.delete(itemId);

    // Recompute cost
    const allItems = db.itineraryItems.findByItineraryId(it.id);
    const totalCost = allItems.reduce((acc, curr) => acc + (curr.cost || 0), 0);
    await db.itineraries.update(it.id, { estimatedCost: totalCost });

    res.json({ success: true, message: 'Item removed', totalCost });
  } catch (err) {
    next(err);
  }
};
