/**
 * CORS for production.
 * In production, restrict to your Cloud Run service URL
 */
import cors from 'cors';

const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? ['https://bloodbridge.a.run.app'] // Replace with eventual production URL
  : ['http://localhost:5173', 'http://localhost:8080'];

export const corsConfig = cors({
  origin: '*',
  optionsSuccessStatus: 200
});
