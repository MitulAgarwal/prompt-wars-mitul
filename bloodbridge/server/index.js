/**
 * BloodBridge Express Server
 * Cloud Run entry point — listens on PORT env var (default 8080)
 * 
 * In production: API keys live in Google Secret Manager,
 * never in environment variables or code.
 */
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import compression from 'compression';
import { corsConfig } from './middleware/corsConfig.js';
import analyzeRoute from './routes/analyze.js';
import donorsRoute from './routes/donors.js';
import healthRoute from './routes/health.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

// Security and utility middleware
app.use(helmet({
  contentSecurityPolicy: false // False to allow Vite local dev resources easily 
}));
app.use(compression());
app.use(corsConfig);
app.use(express.json({ limit: '10mb' })); // Allow up to 10MB for Gemini vision
app.use(morgan('combined'));
app.use(rateLimiter);

// API Routes
app.use('/api/analyze', analyzeRoute);
app.use('/api/donors', donorsRoute);
app.use('/health', healthRoute);

// Serve Vite frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist'), {
    maxAge: '1y'
  }));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

// Global error handler
app.use(errorHandler);

let server;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
    console.log(`BloodBridge server running on port ${PORT}`);
  });

  // Graceful shutdown handling (SIGTERM)
  process.on('SIGTERM', () => {
    console.info('SIGTERM signal received. Closing server gracefully.');
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  });
}

export default app;
