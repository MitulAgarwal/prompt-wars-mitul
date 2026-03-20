import express from 'express';
import { rankDonors } from '../services/donorMatcher.js';
import NodeCache from 'node-cache';

const router = express.Router();
const donorCache = new NodeCache({ stdTTL: 300 }); // Cache donor results for 5 minutes

router.get('/', async (req, res, next) => {
  try {
    const { bloodType, lat, lng } = req.query;
    const cacheKey = `donors-${bloodType}-${lat}-${lng}`;
    
    const cachedData = donorCache.get(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const { MOCK_DONORS } = await import('../../src/data/mockDonors.js');
    
    if (bloodType) {
      const hospitalCoords = (lat && lng) ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;
      const ranked = rankDonors(MOCK_DONORS, bloodType, hospitalCoords);
      donorCache.set(cacheKey, ranked);
      return res.json(ranked);
    }
    
    donorCache.set('all-donors', MOCK_DONORS);
    res.json(MOCK_DONORS);
  } catch (error) {
    next(error);
  }
});

export default router;
