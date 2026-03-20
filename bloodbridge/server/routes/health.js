import express from 'express';
const router = express.Router();

/**
 * GET /health (Cloud Run health check)
 */
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    version: process.env.npm_package_version || '1.0.0',
    uptime: process.uptime()
  });
});

export default router;
