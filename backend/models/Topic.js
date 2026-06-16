const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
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

    name: {
      type: String,
      required: true,
      trim: true
    },

    estimatedHours: {
      type: Number,
      required: true
    },

    initialDifficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
    },
    performance: {
  type: Number,
  default: 0
},
status: {
  type: String,
  enum: ['Strong', 'Medium', 'Weak'],

}
  },
  
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Topic', topicSchema);