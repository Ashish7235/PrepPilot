const express = require('express');

const router = express.Router();

const {
  createSubject,
  getSubjects
} = require('../controllers/subjectController');

const { protect } = require('../middleware/auth');

router.post('/', protect, createSubject);

router.get('/', protect, getSubjects);

module.exports = router;