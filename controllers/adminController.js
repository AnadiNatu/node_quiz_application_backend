const express = require('express');
const router = express.Router();
const AdminService = require('../services/adminService');
const {authenticate} = require('../middleware/authMiddleware');
const {requiredAdminOrCreator , requiredAdminOrParticipant} = require('../middleware/roleMiddleware');

const {QuestionCreationException,
  QuestionNotCreatedException,
  QuizProcessingErrorException,
  UserRoleIncorrectException,
  QuizNotFoundException,
  QuestionDataInvalidException,
  ResponseNotReceivedException} = require('../utils/customErrors');

router.use(authenticate);

router.post('/add' , requiredAdminOrCreator , async(req , res) => {
    try{
        const createdQuestion = await AdminService.addQuestion(req.body , req);
        res.status(201).json(createdQuestion);
    }catch(error){
        if(error instanceof QuestionCreationException){
            return res.status(400).json({error : error.message});
        }
        if (error instanceof QuestionNotCreatedException || error instanceof UserRoleIncorrectException) {
        return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/questions/category/:category', requireAdminOrCreator, async (req, res) => {
  try {
    const questions = await adminService.getAllQuestionByCategory(req.params.category, req);
    res.status(200).json(questions);
  } catch (error) {
    if (error instanceof QuestionDataInvalidException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ QUIZ MANAGEMENT ============

// POST /api/admin/create - Create a new quiz (ADMIN OR CREATOR)
router.post('/create', requireAdminOrCreator, async (req, res) => {
  try {
    const createdQuiz = await adminService.createQuiz(req.body, req);
    res.status(201).json(createdQuiz);
  } catch (error) {
    if (error instanceof QuizProcessingErrorException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/created/:quizTitle - Get created quiz details (ADMIN OR CREATOR)
router.get('/created/:quizTitle', requireAdminOrCreator, async (req, res) => {
  try {
    const quiz = await adminService.getCreatedQuiz(req.params.quizTitle, req);
    res.status(200).json(quiz);
  } catch (error) {
    if (error instanceof QuizProcessingErrorException || error instanceof QuizNotFoundException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/questions/:quizTitle - Get all questions of a quiz (ADMIN OR CREATOR)
router.get('/questions/:quizTitle', requireAdminOrCreator, async (req, res) => {
  try {
    const creatorUserDto = await adminService.getAllQuestionsOfQuiz(req.params.quizTitle, req);
    res.status(200).json(creatorUserDto);
  } catch (error) {
    if (error instanceof QuizProcessingErrorException || error instanceof QuizNotFoundException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/creator/all - Get all quizzes created by logged-in user (ADMIN OR CREATOR)
router.get('/creator/all', requireAdminOrCreator, async (req, res) => {
  try {
    const quizzes = await adminService.getAllTheQuizByCreator(req);
    res.status(200).json(quizzes);
  } catch (error) {
    if (error instanceof QuizProcessingErrorException || error instanceof QuizNotFoundException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/quiz/all - Get all quizzes (ADMIN OR CREATOR)
router.get('/quiz/all', requireAdminOrCreator, async (req, res) => {
  try {
    const quizzes = await adminService.getAllQuiz(req);
    res.status(200).json(quizzes);
  } catch (error) {
    if (error instanceof QuizProcessingErrorException || error instanceof QuizNotFoundException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ PARTICIPANT QUIZ ACCESS ============

// GET /api/admin/participant/:quizTitle - Get quiz for participant (ADMIN OR PARTICIPANT)
router.get('/participant/:quizTitle', requireAdminOrParticipant, async (req, res) => {
  try {
    const questions = await adminService.gettingCreatedQuizForParticipant(req.params.quizTitle, req);
    res.status(200).json(questions);
  } catch (error) {
    if (error instanceof QuizProcessingErrorException || error instanceof QuizNotFoundException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ RESPONSE MANAGEMENT ============

// POST /api/admin/responses/submit - Submit quiz response (ADMIN OR PARTICIPANT)
router.post('/responses/submit', requireAdminOrParticipant, async (req, res) => {
  try {
    const evaluation = await adminService.savingResponseResponse(req.body, req);
    res.status(200).json(evaluation);
  } catch (error) {
    if (error instanceof QuizNotFoundException) {
      return res.status(404).json({ error: error.message });
    }
    if (error instanceof ResponseNotReceivedException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ RESULT MANAGEMENT ============

// GET /api/admin/results/user/:quizTitle - Get user's result for a quiz (ADMIN OR PARTICIPANT)
router.get('/results/user/:quizTitle', requireAdminOrParticipant, async (req, res) => {
  try {
    const result = await adminService.getResultForAUser(req.params.quizTitle, req);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof QuizNotFoundException) {
      return res.status(404).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(400).json({ error: error.message });
  }
});

// GET /api/admin/results/all/:quizTitle - Get all users' results for a quiz (ADMIN OR CREATOR)
router.get('/results/all/:quizTitle', requireAdminOrCreator, async (req, res) => {
  try {
    const results = await adminService.getResultsForAllUsers(req.params.quizTitle, req);
    res.status(200).json(results);
  } catch (error) {
    if (error instanceof QuizNotFoundException) {
      return res.status(404).json({ error: error.message });
    }
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(400).json({ error: error.message });
  }
});

// ============ HELPER ENDPOINTS ============

// GET /api/admin/getQuiz/:title - Get quiz by title
router.get('/getQuiz/:title', async (req, res) => {
  try {
    const quiz = await adminService.getQuizByQuizTitle(req.params.title);
    res.status(200).json(quiz);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// GET /api/admin/getQuizTitles - Get all quiz titles
router.get('/getQuizTitles', async (req, res) => {
  try {
    const titles = await adminService.getAllQuizTitles();
    res.status(200).json(titles);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/getTakenQuiz - Get all quizzes taken by logged-in user
router.get('/getTakenQuiz', requireAdminOrCreator, async (req, res) => {
  try {
    const takenQuizzes = await adminService.getAllTheQuizForParticipant(req);
    res.status(200).json(takenQuizzes);
  } catch (error) {
    if (error instanceof UserRoleIncorrectException) {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/count/category/:category - Get question count by category
router.get('/count/category/:category', async (req, res) => {
  try {
    const count = await adminService.getQuestionCountByCategory(req.params.category);
    res.status(200).json(count);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/count/category/:category/difficulty/:difficultyLevel - Get question count by category and difficulty
router.get('/count/category/:category/difficulty/:difficultyLevel', async (req, res) => {
  try {
    const count = await adminService.getQuestionByCategoryAndDifficulty(
      req.params.category, 
      req.params.difficultyLevel
    );
    res.status(200).json(count);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/categories - Get all categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await adminService.getAllCategories();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/user - Get logged-in user details
router.get('/user', async (req, res) => {
  try {
    const userDetails = await adminService.getUserDetails(req);
    res.status(200).json(userDetails);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============ HEALTH CHECK FOR ADMIN ROUTES ============
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Admin routes are working',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;