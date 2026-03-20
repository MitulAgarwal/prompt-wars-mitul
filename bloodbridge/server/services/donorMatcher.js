/**
 * Blood type compatibility matrix and donor ranking algorithm.
 * Array.sort uses TimSort, optimal for nearly-sorted donor lists
 * ranked by last active time.
 */

export const COMPATIBILITY = {
  'O-':  { donateTo: ['O-','O+','A-','A+','B-','B+','AB-','AB+'] },
  'O+':  { donateTo: ['O+','A+','B+','AB+'] },
  'A-':  { donateTo: ['A-','A+','AB-','AB+'] },
  'A+':  { donateTo: ['A+','AB+'] },
  'B-':  { donateTo: ['B-','B+','AB-','AB+'] },
  'B+':  { donateTo: ['B+','AB+'] },
  'AB-': { donateTo: ['AB-','AB+'] },
  'AB+': { donateTo: ['AB+'] },
};

/**
 * calculateMatchScore
 * Perfect match: 100
 * Compatible: 70
 * Universal O-: 85 if donor is O-
 * Incompatible: 0
 */
export const calculateMatchScore = (donorBloodType, patientBloodType) => {
  if (patientBloodType === 'UNCONFIRMED') return 0;
  if (!COMPATIBILITY[donorBloodType]) return 0;
  
  if (donorBloodType === patientBloodType) return 100;
  
  if (COMPATIBILITY[donorBloodType].donateTo.includes(patientBloodType)) {
    if (donorBloodType === 'O-') return 85; 
    return 70;
  }
  
  return 0;
};

/**
 * rankDonors
 * Score = (matchScore * 0.6) + (proximityScore * 0.4)
 * proximityScore = 100 - (distanceKm * 10), min 0
 * @param {Array} donors 
 * @param {string} patientBloodType 
 * @param {object} hospitalCoords 
 * @returns {Array} Top 5 donors
 */
export const rankDonors = (donors, patientBloodType, hospitalCoords = null) => {
  // Filter compatible
  const compatible = donors.filter(d => 
    calculateMatchScore(d.bloodType, patientBloodType) > 0
  );

  // Score
  compatible.forEach(donor => {
    const matchScore = calculateMatchScore(donor.bloodType, patientBloodType);
    
    let distanceKm = donor.distanceKm || 0;
    if (hospitalCoords && donor.lat && donor.lng) {
      const dx = donor.lat - hospitalCoords.lat;
      const dy = donor.lng - hospitalCoords.lng;
      distanceKm = Math.sqrt(dx*dx + dy*dy) * 111; // rough km
      donor.distanceKm = distanceKm;
    }

    const proximityScore = Math.max(0, 100 - (distanceKm * 10));
    donor.matchScore = (matchScore * 0.6) + (proximityScore * 0.4);
  });

  // Sort descending
  compatible.sort((a, b) => b.matchScore - a.matchScore);

  return compatible.slice(0, 5);
};
