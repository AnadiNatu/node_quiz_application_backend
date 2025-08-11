const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  questionId: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  }],
  selectedAnswer: [{
    type: String,
    required: true
  }]
}, {
  timestamps: true
});

// Compound index for faster queries
responseSchema.index({ user: 1, quiz: 1 });

module.exports = mongoose.model('Response', responseSchema);