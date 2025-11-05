const express = require('express');
const {
  getDashboardAnalytics,
  getSalesAnalytics,
  getInventoryAnalytics
} = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(authenticate);

router.get('/dashboard', getDashboardAnalytics);
router.get('/sales', getSalesAnalytics);
router.get('/inventory', getInventoryAnalytics);

module.exports = router;
