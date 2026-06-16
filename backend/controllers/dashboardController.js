const StudySession = require('../models/StudySession');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // --- Fetch all sessions for this user ---
    const allSessions = await StudySession.find({ userId })
      .populate('subjectId', 'name')
      .populate('topicId', 'name');

    const totalSessions   = allSessions.length;
    const completedSessions = allSessions.filter(s => s.status === 'Done').length;
    const skippedSessions   = allSessions.filter(s => s.status === 'Skipped').length;
    const pendingSessions   = allSessions.filter(s => s.status === 'Pending').length;

    // --- Readiness Score (0-100) ---
    let readinessScore = 0;

    if (totalSessions > 0) {
      const baseScore = (completedSessions / totalSessions) * 100;

      // Penalty: each skipped session reduces score by 2 points
      const skipPenalty = skippedSessions * 2;

      // Penalty: Hard feedback sessions reduce score by 1 point each
      const hardSessions = allSessions.filter(
        s => s.feedbackDifficulty === 'Hard'
      ).length;
      const hardPenalty = hardSessions * 1;

      readinessScore = Math.max(
        0,
        Math.min(100, Math.round(baseScore - skipPenalty - hardPenalty))
      );
    }

    // --- Upcoming sessions (next 7 days) ---
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const next7Days = new Date(today);
    next7Days.setDate(today.getDate() + 7);

    const upcomingSessions = allSessions
      .filter(s => s.date >= today && s.date <= next7Days && s.status === 'Pending')
      .sort((a, b) => a.date - b.date);

    // --- Subject and topic counts ---
    const totalSubjects = await Subject.countDocuments({ userId });
    const totalTopics   = await Topic.countDocuments({
      subjectId: { $in: await Subject.find({ userId }).distinct('_id') }
    });

    res.status(200).json({
      readinessScore,
      totalSubjects,
      totalTopics,
      totalSessions,
      completedSessions,
      skippedSessions,
      pendingSessions,
      upcomingSessions
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};