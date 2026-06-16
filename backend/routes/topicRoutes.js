const express = require('express');
const router = express.Router();

const {
  createTopic,
  getAllTopics,
  getTopicsBySubject,
  deleteTopic
} = require('../controllers/topicController');

const { protect } = require('../middleware/auth');

router.post('/',             protect, createTopic);
router.get('/',              protect, getAllTopics);        // ← NEW
router.get('/:subjectId',    protect, getTopicsBySubject);
router.delete('/:id',        protect, deleteTopic);

module.exports = router;