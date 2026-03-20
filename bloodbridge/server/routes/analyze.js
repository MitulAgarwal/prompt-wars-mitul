import express from 'express';
import { analyzeText, analyzeImage } from '../services/geminiService.js';
import { sanitizeInput } from '../middleware/sanitizer.js';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', analyzeRateLimiter, sanitizeInput, async (req, res, next) => {
  try {
    const { text, imageBase64, mimeType } = req.body;
    
    if (!text && !imageBase64) {
      return res.status(400).json({ error: 'Missing text or imageBase64 in request body' });
    }

    // MOCK_MODE check
    if (process.env.MOCK_MODE === 'true') {
      const { MOCK_RESPONSES } = await import('../../src/data/mockResponses.js');
      let found = null;
      if (text) {
        const keys = Object.keys(MOCK_RESPONSES);
        for(const k of keys) {
           if(text.includes(k) || k.includes(text)) {
              found = MOCK_RESPONSES[k];
              break;
           }
        }
      }
      return res.json(found || MOCK_RESPONSES['fallback']);
    }

    let result;
    if (imageBase64) {
      result = await analyzeImage(imageBase64, mimeType);
    } else {
      result = await analyzeText(text);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
