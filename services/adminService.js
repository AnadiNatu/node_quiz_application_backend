const userRepository = require('../repository/userRepository');
const quizRepository = require('../repository/quizRepository');
const questionRepository = require('../repository/questionRepository');
const responseRepository = require('../repository/responseRepository');
const {mapper} = require('../utils/mapper');
const JwtUtil = require('../utils/jwt');

const {QuestionCreationException,
  QuestionNotCreatedException,
  QuizProcessingErrorException,
  UserRoleIncorrectException,
  QuizNotFoundException,
  QuestionDataInvalidException,
  ResponseNotReceivedException} = require('../utils/customErrors');

class AdminService {
  
  // ============ MAIN FUNCTIONS ============

  // Adding a question (ADMIN OR CREATOR)
  async addQuestion(dto, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const questionData = mapper.toCreateQuestionDto(dto);
      const savedQuestion = await questionRepository.create(questionData);
      
      return mapper.toQuestionDto(savedQuestion);
    } catch (error) {
      if (error instanceof UserRoleIncorrectException) {
        throw error;
      }
      throw new QuestionCreationException("Question was not created properly");
    }
  }

  // Creating Quiz (ADMIN OR CREATOR)
  async createQuiz(dto, req) {
    try {
      const creator = await jwtUtil.extractUserFromRequest(req);
      
      if (!creator) {
        throw new Error("Unauthorized or expired token");
      }

      // Create quiz object
      const quizData = {
        title: dto.quizTitle,
        category: dto.category,
        difficultyLevel: dto.difficultyLevel.toUpperCase(),
        createdBy: creator._id,
        questions: [],
        participants: []
      };

      // Save quiz first to get ID
      let quiz = await quizRepository.create(quizData);

      // Get available questions
      const availableQuestions = await questionRepository.findByCategoryAndDifficultyLevel(
        dto.category, 
        dto.difficultyLevel
      );

      if (availableQuestions.length < dto.noOfQuestions) {
        throw new Error("Not enough questions available");
      }

      // Shuffle and select questions
      const shuffled = this.shuffleArray([...availableQuestions]);
      const selectedQuestions = shuffled.slice(0, dto.noOfQuestions);
      
      // Update quiz with questions
      quiz.questions = selectedQuestions.map(q => q._id);
      quiz = await quiz.save();

      // Populate and return
      const populatedQuiz = await quizRepository.findById(quiz._id);
      return mapper.toQuizDto(populatedQuiz);
      
    } catch (error) {
      throw new QuizProcessingErrorException(error.message || "Quiz creation failed");
    }
  }

  // Getting the Created Quiz (ADMIN OR CREATOR)
  async getCreatedQuiz(quizTitle, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException("Quiz with this title was not found");
      }

      const createdQuizDto = mapper.toCreatedQuizDto(quiz, quiz.questions);
      createdQuizDto.creatorName = quiz.createdBy?.name || "Unknown";

      return createdQuizDto;
    } catch (error) {
      if (error instanceof UserRoleIncorrectException || error instanceof QuizNotFoundException) {
        throw error;
      }
      throw new QuizProcessingErrorException("Quiz was not processed properly");
    }
  }

  // Getting all questions of a category (ADMIN OR CREATOR)
  async getAllQuestionByCategory(category, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const questionList = await questionRepository.findByCategory(category);
      return questionList.map(question => mapper.toQuestionDto(question));
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException) {
        throw error;
      }
      throw new QuestionDataInvalidException("Questions with specified category were not found");
    }
  }

  // Getting all questions of a quiz (ADMIN OR CREATOR)
  async getAllQuestionsOfQuiz(quizTitle, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException("Quiz with this title was not found");
      }

      const userDto = {
        creatorName: user.name || "Admin",
        userRoles: user.userRoles,
        questionTitleList: []
      };

      // Check if user is the creator of this quiz
      if (quiz.createdBy._id.toString() === user._id.toString()) {
        userDto.questionTitleList = this.getQuestionTitlesOfQuiz(quiz);
      }

      return userDto;
    } catch (error) {
      if (error instanceof UserRoleIncorrectException || error instanceof QuizNotFoundException) {
        throw error;
      }
      throw new QuizProcessingErrorException("Quiz with the given title was not processed");
    }
  }

  // Getting all quiz by creator (ADMIN OR CREATOR)
  async getAllTheQuizByCreator(req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quizzes = await quizRepository.findAllQuizCreatedByUser(user.username);
      return quizzes.map(quiz => mapper.toQuizDto(quiz));
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException) {
        throw error;
      }
      throw new QuizProcessingErrorException("Quizzes could not be processed");
    }
  }

  // Getting all quiz (ADMIN & CREATOR)
  async getAllQuiz(req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quizList = await quizRepository.findAll();
      return quizList.map(quiz => mapper.toQuizDto(quiz));
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException) {
        throw error;
      }
      throw new QuizProcessingErrorException("Quizzes were not collected");
    }
  }

  // Getting a created quiz for participant (ADMIN or PARTICIPANT)
  async gettingCreatedQuizForParticipant(quizTitle, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndParticipant(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException("Quiz with this title was not found");
      }

      // Check if user already participated
      const userAlreadyParticipated = quiz.participants.some(
        participant => participant._id.toString() === user._id.toString()
      );

      if (userAlreadyParticipated) {
        throw new QuizProcessingErrorException("User has already taken the quiz");
      }

      // Add participant
      quiz.addParticipant(user._id);
      await quiz.save();

      // Return questions without correct answers
      const questionWrappers = quiz.questions.map(question => mapper.toQuestionWrapper(question));
      return questionWrappers;
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException || error instanceof QuizNotFoundException || error instanceof QuizProcessingErrorException) {
        throw error;
      }
      throw new QuizProcessingErrorException("Quiz with the given title was not processed");
    }
  }

  // Saving response and evaluating (ADMIN or PARTICIPANT)
  async savingResponseResponse(responseData, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndParticipant(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quiz = await quizRepository.findQuizByTitle(responseData.quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException("Quiz with this title was not found");
      }

      // Check if user is participant
      const userIsParticipant = quiz.participants.some(
        p => p._id.toString() === user._id.toString()
      );

      if (!userIsParticipant) {
        throw new ResponseNotReceivedException("User is not a participant of the quiz");
      }

      // Save response
      const response = mapper.toResponseEntity(responseData, quiz, user);
      await responseRepository.create(response);

      // Evaluate answers
      const correctAnswers = await this.getRightAnswerByQuizTitle(responseData.quizTitle);
      const userAnswers = await this.getSelectedAnswerByUserAndQuizTitle(user.username, responseData.quizTitle);

      const evaluationList = [];
      
      for (const [questionId, participantAnswer] of Object.entries(userAnswers)) {
        const correctAnswer = correctAnswers[questionId];
        const question = quiz.questions.find(q => q._id.toString() === questionId);
        
        const evaluation = mapper.toResponseEvaluationDto(
          question?.questionTitle || 'Unknown Question',
          correctAnswer,
          participantAnswer
        );
        
        evaluationList.push(evaluation);
      }

      return evaluationList;
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException || error instanceof QuizNotFoundException || error instanceof ResponseNotReceivedException) {
        throw error;
      }
      throw new Error(`Error while saving and evaluating quiz response: ${error.message}`);
    }
  }

  // Getting all quiz taken by participant (ADMIN or CREATOR)
  async getAllTheQuizForParticipant(req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quizzesTaken = await quizRepository.findQuizzesByParticipantName(user.name);
      return quizzesTaken.map(quiz => quiz.title);
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException) {
        throw error;
      }
      throw new Error("Could not fetch participant quizzes");
    }
  }

  // Getting result for a user (ADMIN or PARTICIPANT)
  async getResultForAUser(quizTitle, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndParticipant(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException(`Quiz with title '${quizTitle}' not found`);
      }

      // Check if user participated
      const isParticipant = quiz.participants.some(p => p._id.toString() === user._id.toString());
      if (!isParticipant) {
        throw new Error("User did not participate in this quiz");
      }

      const evaluation = await this.evaluateUserAnswers(quizTitle, user.username);
      
      const correct = evaluation.correct || 0;
      const wrong = evaluation.wrong || 0;
      const unanswered = evaluation.unanswered || 0;

      const totalQuestions = quiz.questions ? quiz.questions.length : 0;
      const percentage = totalQuestions === 0 ? 0.0 : (correct / totalQuestions) * 100;

      return {
        quizId: quiz._id,
        quizTitle: quiz.title,
        userId: user._id,
        userName: user.name,
        totalQuestions,
        correctAnswer: correct,
        incorrectAnswer: wrong + unanswered,
        percentage: Math.round(percentage * 100) / 100
      };
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException || error instanceof QuizNotFoundException) {
        throw error;
      }
      throw new Error(`Error getting user result: ${error.message}`);
    }
  }

  // Getting results for all users (ADMIN or CREATOR)
  async getResultsForAllUsers(quizTitle, req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      
      if (!this.userRolesCheckForAdminAndCreator(user)) {
        throw new UserRoleIncorrectException("User is not authorized to do this");
      }

      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException(`Quiz with title '${quizTitle}' not found`);
      }

      const allResponses = await responseRepository.findByQuizId(quiz._id);
      if (allResponses.length === 0) {
        throw new Error("No participant has attempted the quiz yet");
      }

      // Create correct answer map
      const correctAnswerMap = {};
      quiz.questions.forEach(q => {
        correctAnswerMap[q._id.toString()] = q.rightAnswer;
      });

      const totalQuestions = Object.keys(correctAnswerMap).length;
      const resultList = [];

      for (const response of allResponses) {
        const responseUser = response.user;
        const questionIds = response.questionId;
        const selectedAnswers = response.selectedAnswer;
        
        let correct = 0;
        let incorrect = 0;

        for (let i = 0; i < questionIds.length; i++) {
          const qId = questionIds[i].toString();
          const selected = selectedAnswers.length > i ? selectedAnswers[i] : null;
          const correctAnswer = correctAnswerMap[qId];

          if (selected && selected.toLowerCase() === correctAnswer?.toLowerCase()) {
            correct++;
          } else {
            incorrect++;
          }
        }

        const percentage = totalQuestions === 0 ? 0.0 : (correct / totalQuestions) * 100;

        resultList.push({
          quizId: quiz._id,
          quizTitle: quiz.title,
          userId: responseUser._id,
          userName: responseUser.name,
          totalQuestions,
          correctAnswer: correct,
          incorrectAnswer: incorrect,
          percentage: Math.round(percentage * 100) / 100
        });
      }

      return resultList;
      
    } catch (error) {
      if (error instanceof UserRoleIncorrectException || error instanceof QuizNotFoundException) {
        throw error;
      }
      throw new Error(`Error getting all user results: ${error.message}`);
    }
  }

  // ============ FRONTEND HELPER FUNCTIONS ============

  async getQuizByQuizTitle(quizTitle) {
    try {
      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new Error(`Quiz with title ${quizTitle} was not found`);
      }
      return mapper.toQuizDto(quiz);
    } catch (error) {
      throw new Error(`Error fetching quiz: ${error.message}`);
    }
  }

  async getAllQuizTitles() {
    try {
      const quizzes = await quizRepository.findAll();
      return quizzes.map(quiz => quiz.title);
    } catch (error) {
      throw new Error(`Error fetching quiz titles: ${error.message}`);
    }
  }

  async getQuestionCountByCategory(category) {
    try {
      const questions = await questionRepository.findByCategory(category);
      return questions.length;
    } catch (error) {
      throw new Error(`Error counting questions: ${error.message}`);
    }
  }

  async getQuestionByCategoryAndDifficulty(category, difficultyLevel) {
    try {
      return await questionRepository.countByCategoryAndDifficulty(category, difficultyLevel);
    } catch (error) {
      throw new Error(`Error counting questions by category and difficulty: ${error.message}`);
    }
  }

  async getAllCategories() {
    try {
      const allQuestions = await questionRepository.findAll();
      const categories = allQuestions
        .map(question => question.category)
        .filter(category => category && category.trim() !== '')
        .filter((category, index, arr) => arr.indexOf(category) === index) // Remove duplicates
        .sort();
      
      return categories;
    } catch (error) {
      throw new Error(`Error fetching categories: ${error.message}`);
    }
  }

  async getUserDetails(req) {
    try {
      const user = await jwtUtil.extractUserFromRequest(req);
      return mapper.mapFromUserToUserDTO(user);
    } catch (error) {
      throw new Error(`Error fetching user details: ${error.message}`);
    }
  }

  // ============ HELPER FUNCTIONS ============

  getQuestionTitlesOfQuiz(quiz) {
    if (!quiz.questions || quiz.questions.length === 0) {
      return [];
    }
    return quiz.questions.map(question => question.questionTitle);
  }

  async getQuizIdsByCreatorName(creatorName) {
    try {
      const quizzes = await quizRepository.findAllQuizCreatedByUser(creatorName);
      return quizzes.map(quiz => quiz._id);
    } catch (error) {
      throw new Error(`Error fetching quiz IDs: ${error.message}`);
    }
  }

  async getRightAnswerByQuizTitle(title) {
    try {
      const quiz = await quizRepository.findQuizByTitle(title);
      if (!quiz) return {};
      
      const rightAnswers = {};
      quiz.questions.forEach(question => {
        rightAnswers[question._id.toString()] = question.rightAnswer;
      });
      
      return rightAnswers;
    } catch (error) {
      throw new Error(`Error fetching right answers: ${error.message}`);
    }
  }

  async getSelectedAnswerByUserAndQuizTitle(userName, quizTitle) {
    try {
      const responses = await responseRepository.findResponseByUserAndQuizTitle(userName, quizTitle);
      const selectedMap = {};
      
      for (const response of responses) {
        const questionIds = response.questionId;
        const selectedAnswers = response.selectedAnswer;
        
        for (let i = 0; i < questionIds.length; i++) {
          selectedMap[questionIds[i].toString()] = selectedAnswers[i];
        }
      }
      
      return selectedMap;
    } catch (error) {
      throw new Error(`Error fetching selected answers: ${error.message}`);
    }
  }

  async evaluateUserAnswers(quizTitle, userName) {
    try {
      const quiz = await quizRepository.findQuizByTitle(quizTitle);
      if (!quiz) {
        throw new QuizNotFoundException(`Quiz with title: ${quizTitle} not found`);
      }

      const responses = await responseRepository.findResponseByUserAndQuizTitle(userName, quizTitle);
      if (responses.length === 0) {
        throw new Error(`No responses found for user: ${userName} on quiz: ${quizTitle}`);
      }

      // Combine all question IDs and selected answers
      const userQuestionIds = [];
      const userSelectedAnswers = [];
      
      for (const response of responses) {
        userQuestionIds.push(...response.questionId);
        userSelectedAnswers.push(...response.selectedAnswer);
      }

      // Create correct answer map
      const correctAnswerMap = {};
      quiz.questions.forEach(question => {
        correctAnswerMap[question._id.toString()] = question.rightAnswer;
      });

      let correct = 0;
      let wrong = 0;
      let unanswered = 0;

      for (let i = 0; i < userQuestionIds.length; i++) {
        const qId = userQuestionIds[i].toString();
        const userAnswer = i < userSelectedAnswers.length ? userSelectedAnswers[i] : null;
        const correctAnswer = correctAnswerMap[qId];

        if (!userAnswer || userAnswer.trim() === '') {
          unanswered++;
        } else if (userAnswer.toLowerCase() === correctAnswer?.toLowerCase()) {
          correct++;
        } else {
          wrong++;
        }
      }

      return { correct, wrong, unanswered };
      
    } catch (error) {
      throw new Error(`Error evaluating answers: ${error.message}`);
    }
  }

  // Role checking helper functions
  userRolesCheckForAdminAndCreator(user) {
    return user.userRoles === 'ADMIN' || user.userRoles === 'CREATOR';
  }

  userRolesCheckForAdminAndParticipant(user) {
    return user.userRoles === 'ADMIN' || user.userRoles === 'PARTICIPANT';
  }

  // Utility function to shuffle array
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

module.exports = AdminService;