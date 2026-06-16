const StudySession = require('../models/StudySession');
const Topic = require('../models/Topic');

// ─────────────────────────────────────────
// HELPER: Score a single topic based on
// its session history and feedback
// ─────────────────────────────────────────
const scoreTopicSessions = (sessions) => {
  let score = 50; // start neutral

  for (const session of sessions) {

    // Completion behaviour
    if (session.status === 'Done')    score += 10;
    if (session.status === 'Skipped') score -= 15;

    // Feedback behaviour
    if (session.feedbackDifficulty === 'Easy')   score += 10;
    if (session.feedbackDifficulty === 'Medium')  score += 0;
    if (session.feedbackDifficulty === 'Hard')    score -= 20;
  }

  // Clamp between 0 and 100
  return Math.max(0, Math.min(100, score));
};

// ─────────────────────────────────────────
// FUNCTION 1: Weak Topic Detector
// Returns each topic classified as:
// Strong (score >= 70)
// Medium (score 40–69)
// Weak   (score < 40)
// ─────────────────────────────────────────
const detectWeakTopics = async (userId) => {

  // Get all sessions for this user
  const allSessions = await StudySession.find({ userId })
    .populate('topicId', 'name initialDifficulty')
    .populate('subjectId', 'name');

  // Group sessions by topicId
  const topicMap = {};

  for (const session of allSessions) {
    if (!session.topicId) continue;

    const topicId = session.topicId._id.toString();

    if (!topicMap[topicId]) {
      topicMap[topicId] = {
        topicId,
        topicName:   session.topicId.name,
        subjectName: session.subjectId?.name || 'Unknown',
        difficulty:  session.topicId.initialDifficulty,
        sessions:    []
      };
    }

    topicMap[topicId].sessions.push(session);
  }

  // Score and classify each topic
  const results = Object.values(topicMap).map((topic) => {
    const score = scoreTopicSessions(topic.sessions);

    let classification;
    if (score >= 70)      classification = 'Strong';
    else if (score >= 40) classification = 'Medium';
    else                  classification = 'Weak';

    return {
      topicId:        topic.topicId,
      topicName:      topic.topicName,
      subjectName:    topic.subjectName,
      initialDifficulty: topic.difficulty,
      score,
      classification,
      totalSessions:  topic.sessions.length,
      completedSessions: topic.sessions.filter(s => s.status === 'Done').length,
      skippedSessions:   topic.sessions.filter(s => s.status === 'Skipped').length
    };
  });

  // Sort: Weak first, then Medium, then Strong
  const order = { Weak: 0, Medium: 1, Strong: 2 };
  results.sort((a, b) => order[a.classification] - order[b.classification]);

  return results;
};

// ─────────────────────────────────────────
// FUNCTION 2: Recommend Next Topics
// Returns ranked list of topics to study
// next, based on:
// 1. Weak topics first
// 2. Hard initial difficulty
// 3. Upcoming pending sessions
// ─────────────────────────────────────────
const recommendNextTopics = async (userId) => {

  // Get weak topic data
  const topicAnalysis = await detectWeakTopics(userId);

  // Get upcoming pending sessions
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingSessions = await StudySession.find({
    userId,
    status:  'Pending',
    date:    { $gte: today }
  })
    .populate('topicId', 'name initialDifficulty')
    .populate('subjectId', 'name')
    .sort({ date: 1 });

  // Build recommendation score for each upcoming session
  const recommendations = upcomingSessions.map((session) => {
    if (!session.topicId) return null;

    const topicId = session.topicId._id.toString();

    // Find analysis for this topic
    const analysis = topicAnalysis.find(
      t => t.topicId === topicId
    );

    // Priority score (higher = study sooner)
    let priorityScore = 0;

    // Weak topics get highest priority
    if (analysis?.classification === 'Weak')   priorityScore += 50;
    if (analysis?.classification === 'Medium') priorityScore += 25;
    if (analysis?.classification === 'Strong') priorityScore += 0;

    // Hard initial difficulty adds priority
    if (session.topicId.initialDifficulty === 'Hard')   priorityScore += 30;
    if (session.topicId.initialDifficulty === 'Medium') priorityScore += 15;
    if (session.topicId.initialDifficulty === 'Easy')   priorityScore += 0;

    // Sessions due sooner get higher priority
    const daysUntil = Math.floor(
      (session.date - today) / (1000 * 60 * 60 * 24)
    );
    const urgencyBonus = Math.max(0, 30 - daysUntil);
    priorityScore += urgencyBonus;

    return {
      sessionId:    session._id,
      topicName:    session.topicId.name,
      subjectName:  session.subjectId?.name || 'Unknown',
      date:         session.date,
      plannedHours: session.plannedHours,
      classification: analysis?.classification || 'New',
      initialDifficulty: session.topicId.initialDifficulty,
      priorityScore,
      daysUntil
    };
  });

  // Remove nulls, sort by priority score descending
  const ranked = recommendations
    .filter(Boolean)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  // Return top 10
  return ranked.slice(0, 10);
};

module.exports = { detectWeakTopics, recommendNextTopics };