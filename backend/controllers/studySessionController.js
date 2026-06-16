const StudySession = require('../models/StudySession');
const { adaptivePlanner } = require('../services/adaptivePlannerService');

const VALID_STATUSES = ['Pending', 'Done', 'Skipped'];
const VALID_FEEDBACK = ['Easy', 'Medium', 'Hard'];

// CREATE SESSION
exports.createSession = async (req, res) => {
  try {
    const session = await StudySession.create({
      ...req.body,
      userId: req.user._id
    });

    res.status(201).json({
      message: 'Session created',
      session
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL USER SESSIONS
exports.getSessions = async (req, res) => {
  try {
    const sessions = await StudySession.find({
      userId: req.user._id
    })
      .populate('subjectId', 'name')
      .populate('topicId', 'name')
      .sort({ date: 1 });

    res.status(200).json({
      count: sessions.length,
      sessions
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET TODAY'S SESSIONS
exports.getTodaySessions = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const sessions = await StudySession.find({
      userId: req.user._id,
      date: { $gte: startOfDay, $lte: endOfDay }
    })
      .populate('subjectId', 'name')
      .populate('topicId', 'name')
      .sort({ date: 1 });

    res.status(200).json({
      count: sessions.length,
      sessions
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE SESSION STATUS + FEEDBACK
exports.updateSessionStatus = async (req, res) => {
  try {
    const { status, feedbackDifficulty } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`
      });
    }

    if (feedbackDifficulty && !VALID_FEEDBACK.includes(feedbackDifficulty)) {
      return res.status(400).json({
        message: `Invalid feedback. Must be one of: ${VALID_FEEDBACK.join(', ')}`
      });
    }

    const session = await StudySession.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!session) {
      return res.status(404).json({
        message: 'Session not found'
      });
    }

    if (status) session.status = status;
    if (feedbackDifficulty) session.feedbackDifficulty = feedbackDifficulty;

    await session.save();

    // ADAPTIVE HOOK — triggers after save
    if (session.status === 'Done' || session.status === 'Skipped') {
      await adaptivePlanner(session._id);
    }

    res.status(200).json({
      message: 'Session updated successfully',
      session
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};