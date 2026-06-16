const StudySession = require('../models/StudySession');

const SPACING_PATTERNS = {
  Easy:   [0.3],
  Medium: [0.2, 0.6],
  Hard:   [0.1, 0.3, 0.6, 0.85]
};

const generateStudyPlan = async ({
  userId,
  subjectId,
  topicId,
  estimatedHours,
  difficulty,
  examDate
}) => {

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const exam = new Date(examDate);
  exam.setHours(0, 0, 0, 0);

  const totalDays = Math.floor(
    (exam - today) / (1000 * 60 * 60 * 24)
  );

  if (totalDays <= 0) {
    throw new Error('Exam date must be in the future');
  }

  const pattern = SPACING_PATTERNS[difficulty] || SPACING_PATTERNS['Medium'];
  const sessionCount = pattern.length;
  const hoursPerSession = parseFloat(
    (estimatedHours / sessionCount).toFixed(2)
  );

  const sessions = pattern.map((ratio) => {
    const daysFromToday = Math.max(
      1,
      Math.floor(totalDays * ratio)
    );

    const sessionDate = new Date(today);
    sessionDate.setDate(today.getDate() + daysFromToday);

    if (sessionDate >= exam) {
      sessionDate.setDate(exam.getDate() - 1);
    }

    return {
      userId,
      subjectId,
      topicId,
      date: sessionDate,
      plannedHours: hoursPerSession,
      status: 'Pending',
      
    };
  });

  const uniqueSessions = sessions.filter(
    (session, index, self) =>
      index === self.findIndex(
        (s) => s.date.getTime() === session.date.getTime()
      )
  );

  return await StudySession.insertMany(uniqueSessions);
};

module.exports = { generateStudyPlan };