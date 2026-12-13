import { db } from '../database/db.js';

export const getFestivals = (req, res, next) => {
  try {
    const { city, startDate, endDate } = req.query;
    let festivals = db.festivals.findMany();

    if (city) {
      festivals = festivals.filter((f) => f.city.toLowerCase() === city.toLowerCase());
    }

    // Filter "what's on during my trip dates"
    if (startDate && endDate) {
      const tripStart = new Date(startDate);
      const tripEnd = new Date(endDate);
      festivals = festivals.filter((f) => {
        const festStart = new Date(f.startDate);
        const festEnd = new Date(f.endDate);
        return festStart <= tripEnd && festEnd >= tripStart;
      });
    }

    res.json({ success: true, count: festivals.length, festivals });
  } catch (err) {
    next(err);
  }
};

export const getFestivalById = (req, res, next) => {
  try {
    const { id } = req.params;
    const fest = db.festivals.findById(id);
    if (!fest) return res.status(404).json({ success: false, message: 'Festival not found' });
    res.json({ success: true, festival: fest });
  } catch (err) {
    next(err);
  }
};

export const createFestival = async (req, res, next) => {
  try {
    const { title, description, city, venue, startDate, endDate, entryType = 'FREE', ticketPrice = 0.0, images = [] } = req.body;
    if (!title || !city || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Title, city, and dates are required' });
    }

    const fest = await db.festivals.create({
      id: `fest_${Date.now()}`,
      title,
      description,
      city,
      venue: venue || `${city} Cultural Grounds`,
      startDate,
      endDate,
      entryType,
      ticketPrice: parseFloat(ticketPrice) || 0.0,
      images
    });

    res.status(201).json({ success: true, festival: fest });
  } catch (err) {
    next(err);
  }
};
