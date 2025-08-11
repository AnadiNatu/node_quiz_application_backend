const Question = require('../models/Question');

const questionRepository = {
  // Equivalent to findByCategory() in Spring
  async findByCategory(category) {
    try {
      return await Question.find({
        category: { $regex: category, $options: 'i' }
      });
    } catch (error) {
      throw new Error(`Error finding questions by category: ${error.message}`);
    }
  },

  // Equivalent to findByCategoryAndDifficultyLevel() in Spring
  async findByCategoryAndDifficultyLevel(category, difficultyLevel) {
    try {
      return await Question.find({
        category: { $regex: `^${category}$`, $options: 'i' },
        difficultyLevel: difficultyLevel.toUpperCase()
      });
    } catch (error) {
      throw new Error(`Error finding questions by category and difficulty: ${error.message}`);
    }
  },

  // Equivalent to countByCategoryAndDifficulty() in Spring
  async countByCategoryAndDifficulty(category, difficultyLevel) {
    try {
      return await Question.countDocuments({
        category: { $regex: `^${category}$`, $options: 'i' },
        difficultyLevel: difficultyLevel.toUpperCase()
      });
    } catch (error) {
      throw new Error(`Error counting questions: ${error.message}`);
    }
  },

  // Additional helper methods
  async findById(id) {
    return await Question.findById(id);
  },

  async findAll() {
    return await Question.find({});
  },

  async create(questionData) {
    const question = new Question(questionData);
    return await question.save();
  },

  async updateById(id, updateData) {
    return await Question.findByIdAndUpdate(id, updateData, { new: true });
  },

  async deleteById(id) {
    return await Question.findByIdAndDelete(id);
  }
};

module.exports = questionRepository;
