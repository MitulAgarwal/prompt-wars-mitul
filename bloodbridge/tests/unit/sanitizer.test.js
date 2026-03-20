import { describe, it, expect } from 'vitest';
import { sanitizeInput } from '../../server/middleware/sanitizer.js';

describe('Server Sanitizer middleware', () => {
  it('XSS: input with <script> tags returns cleaned string', () => {
    const req = { body: { text: '<script>alert("xss")</script>Hello' } };
    const res = {};
    const next = () => {};
    sanitizeInput(req, res, next);
    expect(req.body.text).toBe('Hello');
  });

  it('Input > 2000 chars throws validation error', () => {
    const req = { body: { text: 'a'.repeat(2001) } };
    const res = { status: (code) => { res.code = code; return res; }, json: (data) => { res.data = data; } };
    const next = () => {};
    sanitizeInput(req, res, next);
    expect(res.code).toBe(413);
    expect(res.data.error).toContain('length');
  });

  it('Valid Tamil text passes through unchanged', () => {
    const tamilText = "அவசரம் அவசரம்";
    const req = { body: { text: tamilText } };
    const res = {};
    const next = () => {};
    sanitizeInput(req, res, next);
    expect(req.body.text).toBe(tamilText);
  });
});
