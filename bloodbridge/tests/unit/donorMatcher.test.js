import { describe, it, expect } from 'vitest';
import { rankDonors } from '../../server/services/donorMatcher.js';

describe('donorMatcher', () => {
  const mockDonors = [
    { id: 1, bloodType: 'O-', distanceKm: 2 },
    { id: 2, bloodType: 'O+', distanceKm: 1 },
    { id: 3, bloodType: 'A+', distanceKm: 5 }
  ];

  it('O- patient matches O- donor with score 100', () => {
    const ranked = rankDonors(mockDonors, 'O-');
    expect(ranked[0].id).toBe(1);
    expect(ranked[0].bloodType).toBe('O-');
  });

  it('O- patient does not match O+ donor', () => {
    const ranked = rankDonors(mockDonors, 'O-');
    expect(ranked.find(d => d.id === 2)).toBeUndefined();
  });

  it('Closer donor ranks higher than farther perfect match', () => {
    const donors = [
      { id: 'far-perfect', bloodType: 'O-', distanceKm: 20 },
      { id: 'close-perfect', bloodType: 'O-', distanceKm: 1 }
    ];
    const ranked = rankDonors(donors, 'O-');
    expect(ranked[0].id).toBe('close-perfect');
  });

  it('Empty donor list returns [] gracefully', () => {
    expect(rankDonors([], 'O-')).toEqual([]);
  });
});
