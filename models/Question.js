const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionTitle : {
        type : String,
        required : true,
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
        upperCase : true,
    },
    rightAnswer : {
        type : String,
        required : true,
        trim : true
    },
    option1 : {
        type : String,
        required : true,
        trim : true
    },
    option2 : {
        type : String,
        required : true,
        trim : true
    },
    option3 : {
        type : String,
        required : true,
        trim : true
    },
    option4 : {
        type : String,
        required : true,
        trim : true
    }
},{
    timestamps : true
});

questionSchema.index({category : 1 , difficultyLevel  : 1});

module.exports = mongoose.model('Question' , questionSchema);