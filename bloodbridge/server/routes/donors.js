import express from 'express';
import { rankDonors } from '../services/donorMatcher.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { bloodType, lat, lng } = req.query;
    const { MOCK_DONORS } = await import('../../src/data/mockDonors.js');
    
    if (bloodType) {
      const hospitalCoords = (lat && lng) ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;
      const ranked = rankDonors(MOCK_DONORS, bloodType, hospitalCoords);
      return res.json(ranked);
    }
    
    res.json(MOCK_DONORS);
  } catch (error) {
    next(error);
  }
});

export default router;
