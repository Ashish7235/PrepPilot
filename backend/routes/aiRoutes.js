const express = require('express');
const router = express.Router();

const {
  getWeakTopics,
  getRecommendations,
  getStudyTip,
  postChat
} = require('../controllers/aiController');

const { protect } = require('../middleware/auth');

router.get('/weak-topics',     protect, getWeakTopics);
router.get('/recommendations', protect, getRecommendations);
router.post('/study-tip',      protect, getStudyTip);
router.post('/chat',           protect, postChat);

module.exports = router;