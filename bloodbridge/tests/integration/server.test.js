import request from 'supertest';
import { describe, it, expect, vi } from 'vitest';
import app from '../../server/index.js';

import { analyzeText, analyzeImage, validateGeminiResponse } from '../../server/services/geminiService.js';

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: class {
    getGenerativeModel() {
      return {
        generateContent: () => Promise.resolve({ response: { text: () => '{"bloodType":"O-","confidenceScore":1}' } })
      }
    }
  }
}));

describe('Server generic coverage', () => {
  it('hits gemini service methods', async () => {
    process.env.GEMINI_API_KEY = "dummy";
    const t = await analyzeText('hello');
    expect(t.bloodType).toBe('O-');
    
    const i = await analyzeImage('dummybase64', 'image/jpeg');
    expect(i.bloodType).toBe('O-');

    await expect(analyzeImage('a'.repeat(15*1024*1024), 'image/jpeg')).rejects.toThrow();
    await expect(analyzeImage('data', 'text/plain')).rejects.toThrow();

    const data = validateGeminiResponse('```json\n{"bloodType": "A-"}```');
    expect(data.bloodType).toBe('A-');
    expect(() => validateGeminiResponse('invalid')).toThrow();
  });

  it('tests fallback static error handler route', async () => {
     const res = await request(app).get('/api/analyze/doesnotexist');
     expect(res.status).toBe(404);
  });
  
  it('covers cors handling by triggering it', async () => {
    const res = await request(app).get('/health').set('Origin', 'http://localhost:5173');
    expect(res.status).toBe(200);
  });
});
