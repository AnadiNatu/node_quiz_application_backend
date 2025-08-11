

// -------- NEW SERVER.JS IMPLEMENTATION ------------

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');
const path = require('path');

// dotenv.config();

// connectDB();

// const app = express();

// app.use(express.json());
// app.use(express.urlencoded({extended : true}));


// app.use(cors({
//     origin : process.env.CLIENT_URL || 'http://localhost:3000',
//     credentials : true,
//     methods : ['GET','POST','PUT','DELETE','OPTIONS'],
//     allowedHeader : ['Content-Type' , 'Authorization']
// }));

// // Serve uploaded files (replaces Spring Boot static resource handling)
// app.use('/uploads' , express.static(path.join(__dirname , 'uploads')));

// // Import routes 

// const authRoutes = require('./routes/authRoutes');
// // Use routes
// app.use('/api/auth' , authRoutes);

// const AuthController = require('./controllers/authController');
// AuthController.initializeAdmin();



// app.use((err , req , res , next) => {
//     console.error(err.stack);
//     res.status(500).json({message : 'Something went wrong!'});
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT , () => {
//     console.log(`Server running on port ${PORT}`);
// })

dotenv.config();

const app = express();

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { timeStamp } = require('console');

app.use(cors({
    origin : process.env.CLIENT_URL || 'http://localhost:3000',
    credentials : true
}));

app.use(express.json({limit : '10mb'}));
app.use(express.urlencoded({extended : true}));

app.use((req,res,next) => {
    console.log(`${req.method} ${req.path} - ${new Date().toString()}`);
    next();
});

mongoose.connect(process.env.MONGO_URI , {
    useNewUrlParser : true,
    useUnifiedTopology : true
}).catch((error) => {
    console.error(' MongoDB connection error : ' , error);
    process.exit(1);
});

app.use('/api/auth' , authRoutes);
app.use('/api/admin' , adminRoutes);

// Health check endpoint
app.get('/api/health' , (req, res) => {
    res.status(200).json({
        status : 'OK',
        message : 'Quiz Application API is running',
        timeStamp : new Date().toISOString()
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: error.message
    });
  }
  
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }
  
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired'
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});


// Handle 404 routes
app.use('*' , (req , res) => {
    res.status(404).json({
        error : 'Route not found',
        path : req.originalUrl
    });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT , () => {
    console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 CORS Origin: ${process.env.CLIENT_URL}`);
})
