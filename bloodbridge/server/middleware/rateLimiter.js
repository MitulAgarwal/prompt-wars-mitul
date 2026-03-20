/**
 * Express rate limiter (100 req/15min per IP)
 * Prevents API abuse and ensures stability.
 */
import rateLimit from 'express-rate-limit';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP
  message: { error: 'Too many requests. Please wait.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const analyzeRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 5, // Stricter limit for Gemini cost protection
  message: { error: 'Too many requests. Please wait.' },
  standardHeaders: true,
  legacyHeaders: false,
});
