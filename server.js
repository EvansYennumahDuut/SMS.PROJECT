require('dotenv').config();
// 1. Import the Express tool
const express = require('express');

// 2. Initialize the Express application
const app = express();

// 3. Database Connection
const connectDB = require('./config/db');
connectDB();

// 🛠️ Import Global Error Handler
const errorHandler = require('./middleware/error.middleware');

// ============================================================
// MIDDLEWARE CONFIGURATION
// ============================================================

// 🌟 CRITICAL API UPGRADE: Tell Express to parse incoming JSON payloads
app.use(express.json());

// Tell Express how to read URL-encoded data
app.use(express.urlencoded({extended: true}));

// Serve static files (optional for API, but good to keep for uploads later)
app.use(express.static('public'));

// Note: EJS view engine configuration has been intentionally completely removed!

// ============================================================
// ROUTES
// ============================================================

// Base API Test Route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'School Management System API is Running!',
        version: '1.0.0'
    });
});

// 🔐 Auth API Routes 
const authRoutes = require('./routes/auth.routes');
app.use('/api/v1/auth', authRoutes); 

// 🎓 Student API Routes
const studentRoutes = require('./routes/student.routes');
app.use('/api/v1/students', studentRoutes);

// 🍎 Teacher API Routes
const teacherRoutes = require('./routes/teacher.routes');
app.use('/api/v1/teachers', teacherRoutes);

// ============================================================
// ERROR HANDLING
// ============================================================

// 404 Error Handler - Now returns standard JSON format
// If a route doesn't match the ones above, it falls in here
app.use((req, res, next) => {
	res.status(404).json({
		success: false,
		message:
			'404 Error: The API endpoint you are looking for does not exist.',
	});
});

// 🚨 GLOBAL ERROR MIDDLEWARE
// Must be exactly here! Catches all next(error) calls from controllers
app.use(errorHandler);

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
