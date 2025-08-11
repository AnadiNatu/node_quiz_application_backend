const Response = require('../models/Response');

const responseRepository = {
  // Equivalent to findByQuizId() in Spring
  async findByQuizId(quizId) {
    try {
      return await Response.find({
        quiz: quizId
      }).populate('user', 'name username')
        .populate('quiz', 'title category')
        .populate('questionId');
    } catch (error) {
      throw new Error(`Error finding responses by quiz ID: ${error.message}`);
    }
  },

  // Equivalent to findResponseByUserAndQuizTitle() in Spring
  async findResponseByUserAndQuizTitle(username, quizTitle) {
    try {
      // Need to lookup user and quiz first
      const User = require('../models/User');
      const Quiz = require('../models/Quiz');
      
      const user = await User.findOne({
        username: { $regex: `^${username}$`, $options: 'i' }
      });
      
      const quiz = await Quiz.findOne({
        title: { $regex: quizTitle, $options: 'i' }
      });
      
      if (!user || !quiz) return [];
      
      return await Response.find({
        user: user._id,
        quiz: quiz._id
      }).populate('user', 'name username')
        .populate('quiz', 'title')
        .populate('questionId');
    } catch (error) {
      throw new Error(`Error finding response by user and quiz title: ${error.message}`);
    }
  },

  // Additional helper methods
  async findById(id) {
    return await Response.findById(id)
      .populate('user', 'name username')
      .populate('quiz', 'title')
      .populate('questionId');
  },

  async create(responseData) {
    const response = new Response(responseData);
    return await response.save();
  },

  async findAll() {
    return await Response.find({})
      .populate('user', 'name username')
      .populate('quiz', 'title')
      .populate('questionId');
  }
};

module.exports = responseRepository;