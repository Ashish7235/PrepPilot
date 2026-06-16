const express = require('express');

const router = express.Router();

const {
  createExam,
  getExams
} = require('../controllers/examController');

const { protect } = require('../middleware/auth');

router.post('/', protect, createExam);

router.get('/', protect, getExams);

module.exports = router;