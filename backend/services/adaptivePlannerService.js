const StudySession = require('../models/StudySession');

const adaptivePlanner = async (sessionId) => {

  // --- Fetch session with populated fields ---
  const session = await StudySession.findById(sessionId)
    .populate('topicId')
    .populate('subjectId');

  if (!session) {
    throw new Error('Session not found');
  }

  const { userId, subjectId, topicId, date, plannedHours, status, feedbackDifficulty } = session;

  let actionTaken = 'no_action';
  let newSession = null;

  // --- Case 1: Done + Hard → extra revision in 3 days ---
  if (status === 'Done' && feedbackDifficulty === 'Hard') {

    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + 3);
    newDate.setHours(0, 0, 0, 0);

    const duplicate = await StudySession.findOne({
      userId,
      topicId: topicId._id,
      date: newDate
    });

    if (!duplicate) {
      newSession = await StudySession.create({
        userId,
        subjectId: subjectId._id,
        topicId: topicId._id,
        date: newDate,
        plannedHours: parseFloat((plannedHours * 0.5).toFixed(2)),
        status: 'Pending',
        
      });

      actionTaken = 'extra_revision_scheduled';
    } else {
      actionTaken = 'duplicate_skipped';
    }
  }

  // --- Case 2: Skipped → reschedule for tomorrow ---
  else if (status === 'Skipped') {

    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + 1);
    newDate.setHours(0, 0, 0, 0);

    const duplicate = await StudySession.findOne({
      userId,
      topicId: topicId._id,
      date: newDate
    });

    if (!duplicate) {
      newSession = await StudySession.create({
        userId,
        subjectId: subjectId._id,
        topicId: topicId._id,
        date: newDate,
        plannedHours,
        status: 'Pending',
        
      });

      actionTaken = 'rescheduled_after_skip';
    } else {
      actionTaken = 'duplicate_skipped';
    }
  }

  return { actionTaken, newSession };
};

module.exports = { adaptivePlanner };