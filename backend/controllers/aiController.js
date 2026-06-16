const { detectWeakTopics, recommendNextTopics } = require('../services/aiService');
const { generateStudyTip, chatWithContext } = require('../services/groqService');
const StudySession = require('../models/StudySession');

// GET /api/ai/weak-topics
exports.getWeakTopics = async (req, res) => {
  try {
    const results = await detectWeakTopics(req.user._id);
    res.status(200).json({
      count: results.length,
      topics: results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/ai/recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const results = await recommendNextTopics(req.user._id);
    res.status(200).json({
      count: results.length,
      recommendations: results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/ai/study-tip
exports.getStudyTip = async (req, res) => {
  try {
    const { topicName, subjectName, classification, initialDifficulty } = req.body;

    // Validate required fields
    if (!topicName || !subjectName) {
      return res.status(400).json({
        message: 'topicName and subjectName are required'
      });
    }

    const tip = await generateStudyTip({
      topicName,
      subjectName,
      classification:    classification || 'Medium',
      initialDifficulty: initialDifficulty || 'Medium'
    });

    res.status(200).json({
      topicName,
      subjectName,
      studyTip: tip
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/ai/chat
exports.postChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'message is required' });
    }

    const userId = req.user._id;

    // 1. Get weak topics
    const weakTopicsData = await detectWeakTopics(userId);
    const weakTopics = weakTopicsData.filter(t => t.classification === 'Weak').map(t => t.topicName).slice(0, 5);

    // 2. Get sessions context
    const allSessions = await StudySession.find({ userId });
    
    const totalSessions = allSessions.length;
    const completedSessions = allSessions.filter(s => s.status === 'Done').length;
    const skippedSessions = allSessions.filter(s => s.status === 'Skipped').length;
    const hardSessions = allSessions.filter(s => s.feedbackDifficulty === 'Hard').length;
    
    let readinessScore = 0;
    if (totalSessions > 0) {
      const baseScore = (completedSessions / totalSessions) * 100;
      readinessScore = Math.max(0, Math.min(100, Math.round(baseScore - (skippedSessions * 2) - (hardSessions * 1))));
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcomingSessionsCount = allSessions.filter(s => s.date >= today && s.status === 'Pending').length;

    // Build context string
    const contextStr = `
- Readiness Score: ${readinessScore}% (Overall completion metric)
- Weak Topics (Needs Focus): ${weakTopics.length > 0 ? weakTopics.join(', ') : 'None currently detected'}
- Upcoming Pending Sessions: ${upcomingSessionsCount}
- Total Sessions Completed: ${completedSessions} out of ${totalSessions}
    `;

    const reply = await chatWithContext({ message, contextStr });

    res.status(200).json({ reply });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};