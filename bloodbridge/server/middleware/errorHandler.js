/**
 * Centralized error handling
 * Ensures stack traces are not leaked in production.
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({
    error: {
      message: process.env.NODE_ENV === 'production' && status === 500 ? 'Internal server error' : message,
      status
    }
  });
};
