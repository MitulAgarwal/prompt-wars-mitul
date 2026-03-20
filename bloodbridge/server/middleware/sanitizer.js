/**
 * Input sanitization middleware.
 * Strips HTML tags, limits length, validates content type.
 * Applied to all /api/* routes before any processing.
 */
import sanitizeHtml from 'sanitize-html';

export const sanitizeInput = (req, res, next) => {
  if (req.body && typeof req.body.text === 'string') {
    const text = req.body.text;
    if (text.length > 2000) {
      return res.status(413).json({ error: 'Input exceeds maximum length of 2000 characters' });
    }
    // Clean to prevent XSS. Allowed tags empty = no HTML allowed.
    req.body.text = sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} });
  }
  next();
};
