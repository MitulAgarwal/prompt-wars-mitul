/**
 * Client-side input sanitization
 */
export const sanitizeText = (str) => {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML; 
};
