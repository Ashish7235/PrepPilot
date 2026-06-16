const express = require('express');
const router = express.Router();

const {
  createSession,
  getSessions,
  getTodaySessions,
  updateSessionStatus
} = require('../controllers/studySessionController');

const { protect } = require('../middleware/auth');

router.post('/',     protect, createSession);
router.get('/',      protect, getSessions);
router.get('/today', protect, getTodaySessions);
router.patch('/:id', protect, updateSessionStatus);

module.exports = router;