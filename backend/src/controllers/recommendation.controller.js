import { db } from '../database/db.js';

export const getRecommendations = (req, res, next) => {
  try {
    const user = req.user;
    const userInterests = user?.interests || ['monuments', 'culture', 'food'];

    // Collect past bookings to avoid duplicate suggestions or suggest complementary
    const pastBookings = user ? db.bookings.findByUserId(user.id) : [];
    const bookedExpIds = pastBookings.map((b) => b.experienceId).filter(Boolean);

    // Current season calculation
    const month = new Date().getMonth() + 1; // 1-12
    const isHeritageSeason = month >= 10 || month <= 2; // Winter / pleasant heritage exploration season in India

    const allExperiences = db.experiences.findMany((e) => e.isActive);
    const allSites = db.heritageSites.findMany((s) => s.isActive);

    // Score experiences
    const scoredExperiences = allExperiences.map((exp) => {
      let score = exp.ratingAvg * 10; // baseline 40-50 pts

      // Interest match
      for (const interest of userInterests) {
        if (
          exp.title.toLowerCase().includes(interest.toLowerCase()) ||
          exp.description.toLowerCase().includes(interest.toLowerCase()) ||
          exp.category.toLowerCase().includes(interest.toLowerCase())
        ) {
          score += 15;
        }
      }

      // High popularity bonus
      if (exp.ratingCount > 30) score += 10;

      // Seasonal boost (e.g. food walks and outdoor walks in winter)
      if (isHeritageSeason && (exp.category === 'FOOD_WALK' || exp.category === 'HERITAGE_WALK')) {
        score += 8;
      }

      // Penalize already booked
      if (bookedExpIds.includes(exp.id)) {
        score -= 20;
      }

      return { ...exp, recommendationScore: score };
    });

    scoredExperiences.sort((a, b) => b.recommendationScore - a.recommendationScore);

    // Score sites
    const scoredSites = allSites.map((site) => {
      let score = 50;
      for (const interest of userInterests) {
        if (
          site.name.toLowerCase().includes(interest.toLowerCase()) ||
          site.siteType.toLowerCase().includes(interest.toLowerCase())
        ) {
          score += 15;
        }
      }
      return { ...site, recommendationScore: score };
    });

    scoredSites.sort((a, b) => b.recommendationScore - a.recommendationScore);

    res.json({
      success: true,
      season: isHeritageSeason ? 'Winter Cultural Season (Peak)' : 'Standard Heritage Season',
      recommendedExperiences: scoredExperiences.slice(0, 4),
      recommendedSites: scoredSites.slice(0, 3)
    });
  } catch (err) {
    next(err);
  }
};
