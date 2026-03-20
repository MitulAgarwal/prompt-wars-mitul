/**
 * Phone/name masking utilities
 */
export const maskPhone = (phone) => {
  if (!phone) return null;
  const str = String(phone).replace(/[^\d+]/g, '');
  if (str.length < 5) return '***';
  const end = str.slice(-3);
  return str.slice(0, 3) + '-XXXXX-XX' + end;
};

export const maskName = (name) => {
  if (!name) return null;
  const words = name.split(' ');
  return words.map(w => w.charAt(0) + '***').join(' ');
};

export const maskPatientId = (id) => id; // Preserved
