import { describe, it, expect } from 'vitest';
import { maskPhone, maskName, maskPatientId } from '../../src/utils/piiMasker.js';

describe('piiMasker', () => {
  it('+91-9876543210 → +91-XXXXX-XX210', () => {
    expect(maskPhone('+91-9876543210')).toBe('+91-XXXXX-XX210');
  });

  it('Full name "Dr. Meenakshi Rao" → "D*** M*** R***"', () => {
    expect(maskName('Dr. Meenakshi Rao')).toBe('D*** M*** R***');
  });

  it('Patient ID preserved', () => {
    expect(maskPatientId('APL-123')).toBe('APL-123');
  });

  it('null input returns gracefully', () => {
    expect(maskPhone(null)).toBe(null);
    expect(maskName(null)).toBe(null);
  });
});
