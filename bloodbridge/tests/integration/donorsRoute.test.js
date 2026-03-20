import request from 'supertest';
import express from 'express';
import { describe, it, expect } from 'vitest';
import donorsRoute from '../../server/routes/donors.js';
import healthRoute from '../../server/routes/health.js';

const app = express();
app.use(express.json());
app.use('/api/donors', donorsRoute);
app.use('/health', healthRoute);

describe('GET Routes', () => {
  it('GET /api/donors returns array of mock donors', async () => {
    const response = await request(app).get('/api/donors');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('GET /api/donors?bloodType=O- returns compatible donors', async () => {
    const response = await request(app).get('/api/donors?bloodType=O-');
    expect(response.status).toBe(200);
    if (response.body.length > 0) {
      expect(response.body[0].bloodType).toBe('O-');
    }
  });

  it('GET /health returns { status: "ok" }', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
});
