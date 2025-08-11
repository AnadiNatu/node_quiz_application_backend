const Quiz = require('../models/Quiz');

const quizRepository = {
  // Equivalent to findQuizByTitle() in Spring
  async findQuizByTitle(title) {
    try {
      return await Quiz.findOne({
        title: { $regex: `^${title}$`, $options: 'i' }
      }).populate('createdBy', 'name username userRoles')
        .populate('questions')
        .populate('participants', 'name username');
    } catch (error) {
      throw new Error(`Error finding quiz by title: ${error.message}`);
    }
  },

  // Equivalent to findQuizzesByParticipantName() in Spring
  async findQuizzesByParticipantName(participantName) {
    try {
      // First find the user by name
      const User = require('../models/User');
      const user = await User.findOne({
        name: { $regex: `^${participantName}$`, $options: 'i' }
      });
      
      if (!user) return [];
      
      return await Quiz.find({
        participants: user._id
      }).populate('createdBy', 'name username');
    } catch (error) {
      throw new Error(`Error finding quizzes by participant name: ${error.message}`);
    }
  },

  // Equivalent to findQuizById() in Spring
  async findQuizById(quizId) {
    try {
      return await Quiz.findById(quizId)
        .populate('createdBy', 'name username userRoles')
        .populate('questions')
        .populate('participants', 'name username');
    } catch (error) {
      throw new Error(`Error finding quiz by ID: ${error.message}`);
    }
  },

  // Equivalent to findAllQuizCreatedByUser() in Spring
  async findAllQuizCreatedByUser(username) {
    try {
      // First find the user by username
      const User = require('../models/User');
      const user = await User.findOne({
        username: { $regex: `^${username}$`, $options: 'i' }
      });
      
      if (!user) return [];
      
      return await Quiz.find({
        createdBy: user._id
      }).populate('createdBy', 'name username');
    } catch (error) {
      throw new Error(`Error finding quizzes created by user: ${error.message}`);
    }
  },

  // Equivalent to findAllQuizByCategoryAndDifficulty() in Spring
  async findAllQuizByCategoryAndDifficulty(category, difficultyLevel) {
    try {
      return await Quiz.find({
        category: { $regex: `^${category}$`, $options: 'i' },
        difficultyLevel: difficultyLevel.toUpperCase()
      }).populate('createdBy', 'name username');
    } catch (error) {
      throw new Error(`Error finding quizzes by category and difficulty: ${error.message}`);
    }
  },

  // Additional helper methods
  async findAll() {
    return await Quiz.find({})
      .populate('createdBy', 'name username')
      .populate('questions')
      .populate('participants', 'name username');
  },

  async create(quizData) {
    const quiz = new Quiz(quizData);
    return await quiz.save();
  },

  async updateById(id, updateData) {
    return await Quiz.findByIdAndUpdate(id, updateData, { new: true });
  },

  async deleteById(id) {
    return await Quiz.findByIdAndDelete(id);
  },

  // Save with flush equivalent
  async saveAndFlush(quiz) {
    return await quiz.save();
  }
};

module.exports = quizRepository;
