/**
 * CORS for production.
 * In production, restrict to your Cloud Run service URL
 */
import cors from 'cors';

const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? ['https://bloodbridge.a.run.app'] // Replace with eventual production URL
  : ['http://localhost:5173', 'http://localhost:8080'];

export const corsConfig = cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1 && process.env.NODE_ENV === 'production') {
      return callback(new Error('The CORS policy for this site does not allow access from the specified Origin.'), false);
    }
    return callback(null, true);
  }
});
