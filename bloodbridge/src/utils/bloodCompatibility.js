/**
 * Full ABO/Rh compatibility matrix
 * Contains matrix for frontend UI reference
 */
export const COMPATIBILITYMatrix = {
  'O-':  { donateTo: ['O-','O+','A-','A+','B-','B+','AB-','AB+'], receiveFrom: ['O-'] },
  'O+':  { donateTo: ['O+','A+','B+','AB+'], receiveFrom: ['O+','O-'] },
  'A-':  { donateTo: ['A-','A+','AB-','AB+'], receiveFrom: ['A-','O-'] },
  'A+':  { donateTo: ['A+','AB+'], receiveFrom: ['A+','A-','O+','O-'] },
  'B-':  { donateTo: ['B-','B+','AB-','AB+'], receiveFrom: ['B-','O-'] },
  'B+':  { donateTo: ['B+','AB+'], receiveFrom: ['B+','B-','O+','O-'] },
  'AB-': { donateTo: ['AB-','AB+'], receiveFrom: ['AB-','A-','B-','O-'] },
  'AB+': { donateTo: ['AB+'], receiveFrom: ['AB+','AB-','A+','A-','B+','B-','O+','O-'] },
};

export const canDonate = (donor, recipient) => {
  if (recipient === 'UNCONFIRMED') return false;
  return COMPATIBILITYMatrix[donor]?.donateTo.includes(recipient) || false;
};
