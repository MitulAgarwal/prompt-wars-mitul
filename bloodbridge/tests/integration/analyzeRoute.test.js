import request from 'supertest';
import express from 'express';
import { describe, it, expect, vi } from 'vitest';
import analyzeRoute from '../../server/routes/analyze.js';

vi.mock('../../server/middleware/rateLimiter.js', () => ({
  analyzeRateLimiter: (req,res,next) => next()
}));

const app = express();
app.use(express.json());
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));
process.env.MOCK_MODE = 'true';
app.use('/api/analyze', analyzeRoute);

describe('POST /api/analyze', () => {
  it('returns 200 + JSON for valid text in MOCK mode', async () => {
    const response = await request(app).post('/api/analyze').send({ text: 'அவசரம்' });
    expect(response.status).toBe(200);
    expect(response.body.bloodType).toBeDefined();
  });

  it('returns 400 for missing body missing text and image Base64', async () => {
    const response = await request(app).post('/api/analyze').send({});
    expect(response.status).toBe(400);
  });
});
