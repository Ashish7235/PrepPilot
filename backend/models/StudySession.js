const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    plannedHours: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Done', 'Skipped'],
      default: 'Pending'
    },
    feedbackDifficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', null],
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudySession', studySessionSchema);