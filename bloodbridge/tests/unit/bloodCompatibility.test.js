import { describe, it, expect } from 'vitest';
import { canDonate } from '../../src/utils/bloodCompatibility.js';

describe('bloodCompatibility', () => {
  it('O- donates to all 8 types', () => {
    const types = ['O-','O+','A-','A+','B-','B+','AB-','AB+'];
    types.forEach(type => {
      expect(canDonate('O-', type)).toBe(true);
    });
  });

  it('AB+ receives from all 8 types', () => {
    const types = ['O-','O+','A-','A+','B-','B+','AB-','AB+'];
    types.forEach(type => {
      expect(canDonate(type, 'AB+')).toBe(true);
    });
  });

  it('Incompatible pairs return false', () => {
    expect(canDonate('A+', 'B+')).toBe(false);
    expect(canDonate('O+', 'O-')).toBe(false);
  });

  it('UNCONFIRMED type returns false for matches', () => {
    expect(canDonate('O-', 'UNCONFIRMED')).toBe(false);
  });
});
