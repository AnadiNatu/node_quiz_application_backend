class CustomError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
  }
}

class QuestionCreationException extends CustomError {
  constructor(message = 'Question creation failed') {
    super(message, 400);
  }
}

class QuestionNotCreatedException extends CustomError {
  constructor(message = 'Question not created') {
    super(message, 403);
  }
}

class QuizProcessingErrorException extends CustomError {
  constructor(message = 'Quiz processing error') {
    super(message, 400);
  }
}

class UserRoleIncorrectException extends CustomError {
  constructor(message = 'User role incorrect') {
    super(message, 403);
  }
}

class QuizNotFoundException extends CustomError {
  constructor(message = 'Quiz not found') {
    super(message, 404);
  }
}

class QuestionDataInvalidException extends CustomError {
  constructor(message = 'Question data invalid') {
    super(message, 400);
  }
}

class ResponseNotReceivedException extends CustomError {
  constructor(message = 'Response not received') {
    super(message, 400);
  }
}

module.exports = {
  CustomError,
  QuestionCreationException,
  QuestionNotCreatedException,
  QuizProcessingErrorException,
  UserRoleIncorrectException,
  QuizNotFoundException,
  QuestionDataInvalidException,
  ResponseNotReceivedException
};