const User = require('../models/User');
const Question = require('../models/Question');
const Quiz = require('../models/Quiz');
const Response = require('../models/Response');

const mapper = {
    mapFromUserToUserDTO(user){
        if(!user) return null;

        return {
            id : user._id,
            name : user.name,
            username : user.username,
            age : user.age,
            userRoles : user.userRoles,
            createdAt : user.createdAt,
            updatedAt : user.updatedAt
        };
    },

    toCreateQuestionDto(dto){
        return new Question({
            questionTitle : dto.questionTitle,
            category : dto.category,
            difficultyLevel : dto.difficultyLevel?.toUpperCase(),
            rightAnswer : dto.rightAnswer,
            option1 : dto.option1,
            option2 : dto.option2,
            option3 : dto.option3,
            option4 : dto.option4,
        });
    },

    toQuestionDto(question) {
    if (!question) return null;
    
    return {
      id: question._id,
      questionTitle: question.questionTitle,
      category: question.category,
      difficultyLevel: question.difficultyLevel,
      rightAnswer: question.rightAnswer,
      option1: question.option1,
      option2: question.option2,
      option3: question.option3,
      option4: question.option4,
      createdAt: question.createdAt
    };
  },

  toQuestionWrapper(question) {
    if (!question) return null;
    
    return {
      id: question._id,
      questionTitle: question.questionTitle,
      option1: question.option1,
      option2: question.option2,
      option3: question.option3,
      option4: question.option4
    };
  },

  // Quiz mappings
  toQuizDto(quiz) {
    if (!quiz) return null;
    
    return {
      id: quiz._id,
      title: quiz.title,
      category: quiz.category,
      difficultyLevel: quiz.difficultyLevel,
      createdBy: quiz.createdBy ? {
        id: quiz.createdBy._id,
        name: quiz.createdBy.name,
        username: quiz.createdBy.username
      } : null,
      questionsCount: quiz.questions ? quiz.questions.length : 0,
      participantsCount: quiz.participants ? quiz.participants.length : 0,
      createdAt: quiz.createdAt,
      updatedAt: quiz.updatedAt
    };
  },

  toCreatedQuizDto(quiz, questions) {
    if (!quiz) return null;
    
    return {
      id: quiz._id,
      title: quiz.title,
      category: quiz.category,
      difficultyLevel: quiz.difficultyLevel,
      creatorName: quiz.createdBy?.name || 'Unknown',
      questions: questions ? questions.map(q => this.toQuestionDto(q)) : [],
      totalQuestions: questions ? questions.length : 0,
      createdAt: quiz.createdAt
    };
  },

  // Response mappings
  toResponseEntity(response, quiz, user) {
    return new Response({
      user: user._id,
      quiz: quiz._id,
      questionId: response.questionIds,
      selectedAnswer: response.selectedAnswers
    });
  },

  toResponseEvaluationDto(questionTitle, correctAnswer, participantAnswer) {
    return {
      questionTitle,
      correctAnswer,
      participantAnswer,
      isCorrect: correctAnswer?.toLowerCase() === participantAnswer?.toLowerCase()
    };
  },

  // Creator User DTO
  toCreatorUserDto(user, questionTitleList) {
    return {
      creatorName: user.name,
      userRoles: user.userRoles,
      questionTitleList: questionTitleList || []
    };
  }
};

module.exports = {
  // Export DTOs
  createUserDto,
  userDto,
  createQuestionDto,
  questionDto,
  questionWrapper,
  createQuizDto,
  quizDto,
  createdQuizDto,
  quizTakenResponse,
  responseEvaluationDto,
  resultDto,
  creatorUserDto,
  // Export mapper
  mapper
};
