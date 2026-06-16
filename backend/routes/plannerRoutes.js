const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');

const {
  generatePlan,
  generateAllPlans
} = require('../controllers/plannerController');

router.post(
  '/generate',
  protect,
  generatePlan
);

router.post(
  '/generate-all',
  protect,
  generateAllPlans
);

module.exports = router;