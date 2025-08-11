const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true,
        unique : true,
        trim : true
    },
    category : {
        type : String,
        required : true,
        trim : true
    },
    difficultyLevel : {
        type : String,
        required : true,
        enum : ['EASY' , 'MEDIUM' , 'HARD'],
        uppercase : true
    },
    createdBy : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : 'Question'
    },
    questions : [{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Question'
    }],
    participants : [{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User'
    }] 
} , {
    timestamps : true
});

quizSchema.methods.addQuestion = function(questionId){
    if(!this.questions.includes(questionId)){
        this.questions.push(questionId);
    }
};

quizSchema.methods.addParticipant = function(questionId){
    if(!this.participants.includes(userId)){
        this.participants.push(userId);
    }
};

quizSchema.methods.addQuestions = function(questionIds) {
  questionIds.forEach(id => this.addQuestion(id));
};

module.exports = mongoose.model('Quiz' , quizSchema);