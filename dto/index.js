const createUserDto = (userData) => ({
  name: userData.name,
  username: userData.username,
  password: userData.password,
  age: userData.age,
  userRoles: userData.userRoles || 'PARTICIPANT'
});

const userDto = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  age: user.age,
  userRoles: user.userRoles,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

// 2. Question DTOs
const createQuestionDto = (questionData) => ({
  questionTitle: questionData.questionTitle,
  category: questionData.category,
  difficultyLevel: questionData.difficultyLevel?.toUpperCase(),
  rightAnswer: questionData.rightAnswer,
  option1: questionData.option1,
  option2: questionData.option2,
  option3: questionData.option3,
  option4: questionData.option4
});

const questionDto = (question) => ({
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
});

// Question wrapper for participants (without correct answer)
const questionWrapper = (question) => ({
  id: question._id,
  questionTitle: question.questionTitle,
  option1: question.option1,
  option2: question.option2,
  option3: question.option3,
  option4: question.option4
});

// 3. Quiz DTOs
const createQuizDto = (quizData) => ({
  quizTitle: quizData.quizTitle,
  category: quizData.category,
  difficultyLevel: quizData.difficultyLevel?.toUpperCase(),
  noOfQuestions: quizData.noOfQuestions
});

const quizDto = (quiz) => ({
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
});

const createdQuizDto = (quiz, questions) => ({
  id: quiz._id,
  title: quiz.title,
  category: quiz.category,
  difficultyLevel: quiz.difficultyLevel,
  creatorName: quiz.createdBy?.name || 'Unknown',
  questions: questions.map(q => questionDto(q)),
  totalQuestions: questions.length,
  createdAt: quiz.createdAt
});

// 4. Response DTOs
const quizTakenResponse = (responseData) => ({
  quizTitle: responseData.quizTitle,
  questionIds: responseData.questionIds,
  selectedAnswers: responseData.selectedAnswers
});

const responseEvaluationDto = (questionTitle, correctAnswer, participantAnswer) => ({
  questionTitle,
  correctAnswer,
  participantAnswer,
  isCorrect: correctAnswer?.toLowerCase() === participantAnswer?.toLowerCase()
});

// 5. Result DTOs
const resultDto = (result) => ({
  quizId: result.quizId,
  quizTitle: result.quizTitle,
  userId: result.userId,
  userName: result.userName,
  totalQuestions: result.totalQuestions,
  correctAnswer: result.correctAnswer,
  incorrectAnswer: result.incorrectAnswer,
  percentage: result.percentage,
  grade: result.percentage >= 80 ? 'A' : result.percentage >= 60 ? 'B' : result.percentage >= 40 ? 'C' : 'F'
});

// 6. Creator User DTO
const creatorUserDto = (user, questionTitleList) => ({
  creatorName: user.name,
  userRoles: user.userRoles,
  questionTitleList: questionTitleList || []
});