import { describe, it, expect } from 'vitest';
import { validateResponse } from '../../src/utils/validator.js';

describe('validator', () => {
  it('Valid Gemini JSON parses correctly', () => {
    const json = '{"bloodType":"A+","urgencyLevel":"CRITICAL","confidenceScore":0.8}';
    const parsed = validateResponse(json);
    expect(parsed.bloodType).toBe('A+');
    expect(parsed.urgencyLevel).toBe('CRITICAL');
  });

  it('Invalid blood type X+ rejected, returns UNCONFIRMED', () => {
    const parsed = validateResponse({ bloodType: 'X+' });
    expect(parsed.bloodType).toBe('UNCONFIRMED');
  });

  it('confidenceScore 1.5 clamped to 1.0', () => {
    const parsed = validateResponse({ confidenceScore: 1.5 });
    expect(parsed.confidenceScore).toBe(1.0);
  });

  it('Malformed JSON returns structured error', () => {
    expect(() => validateResponse('not json')).toThrow('Invalid JSON structure');
  });

  it('Missing required fields filled with null defaults', () => {
    const parsed = validateResponse({});
    expect(parsed.unitsNeeded).toBe(null);
  });
});
