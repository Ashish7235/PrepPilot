const Topic = require('../models/Topic');
const Subject = require('../models/Subject');
const User = require('../models/User');
const { generateStudyPlan } = require('../services/plannerService');

// POST /api/planner/generate
exports.generatePlan = async (req, res) => {
  try {
    const {
      subjectId,
      topicId,
      estimatedHours,
      difficulty,
      examDate
    } = req.body;

    const topic = await Topic.findById(topicId);
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (!examDate) {
      return res.status(400).json({ message: 'Exam date is required' });
    }

    const sessions = await generateStudyPlan({
      userId:         req.user._id,
      subjectId:      topic.subjectId,
      topicId:        topic._id,
      estimatedHours: estimatedHours || topic.estimatedHours,
      difficulty:     difficulty     || topic.initialDifficulty,
      examDate:       examDate
    });

    res.status(201).json({
      message: 'Study plan generated successfully',
      sessions
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/planner/generate-all
exports.generateAllPlans = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    const subjects = await Subject.find({ userId: req.user._id });

    const subjectIds = subjects.map(s => s._id);

    const topics = await Topic.find({
      subjectId: { $in: subjectIds }
    });

    res.status(200).json({
      dailyStudyHours: user.dailyStudyHours,
      totalSubjects:   subjects.length,
      totalTopics:     topics.length,
      topics
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};