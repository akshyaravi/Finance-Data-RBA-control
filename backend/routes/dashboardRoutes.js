const express = require('express');
const {
  getDashboard,
  getSummary,
  getCategoryWise,
  getMonthlyTrends,
  getRecentActivity,
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN', 'ANALYST', 'VIEWER'));

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Get consolidated dashboard data
 */
router.get('/', getDashboard);

router.get('/summary', getSummary);
router.get('/category-wise', getCategoryWise);
router.get('/monthly', getMonthlyTrends);
router.get('/recent', getRecentActivity);


module.exports = router;
