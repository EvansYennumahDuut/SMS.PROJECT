// ============================================================
// 🌍 ENVIRONMENT CONFIGURATION
// ============================================================
require('dotenv').config();

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
	console.error('❌ Missing required environment variables.');
	process.exit(1);
}

// ============================================================
// 📦 IMPORTS
// ============================================================
const express = require('express');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error.middleware');
const ErrorResponse = require('./utils/errorResponse');

// Security & Performance Packages
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const sanitizeHtml = require('sanitize-html');
const hpp = require('hpp');
const cors = require('cors');
const compression = require('compression');

// ============================================================
// 🚀 INITIALIZE APP
// ============================================================
const app = express();

// ============================================================
// 🗄️ DATABASE CONNECTION
// ============================================================
connectDB();

// ============================================================
// 🔒 BASIC SECURITY & CORS
// ============================================================

// Disable Express signature
app.disable('x-powered-by');

// Secure HTTP headers
app.use(helmet());

// Enable compression
app.use(compression());

// Strict CORS configuration
app.use(
	cors({
		origin: process.env.CLIENT_URL || 'http://localhost:3000',
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
		credentials: true,
	}),
);

// ============================================================
// 📥 BODY PARSING (Must come BEFORE sanitization!)
// ============================================================
app.use(express.json({limit: '10kb'}));
app.use(express.urlencoded({extended: true, limit: '10kb'}));

// Serve static files (future uploads)
app.use(express.static('public'));

// ============================================================
// 🧹 DATA SANITIZATION (PHASE 1)
// ============================================================



// Prevent XSS attacks (Modern approach using sanitize-html)
app.use((req, res, next) => {
	if (req.body) {
		for (let key in req.body) {
			if (typeof req.body[key] === 'string') {
				req.body[key] = sanitizeHtml(req.body[key]);
			}
		}
	}
	next();
});

// Prevent HTTP Parameter Pollution
app.use(hpp());

// ============================================================
// 🚦 RATE LIMITERS
// ============================================================

// General API limiter
const apiLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 100, // limit each IP to 100 requests per window
	message: 'Too many requests. Please try again later.',
});

// Login-specific limiter (stricter)
const loginLimiter = rateLimit({
	windowMs: 10 * 60 * 1000, // 10 minutes
	max: 5, // 5 login attempts per window
	message: 'Too many login attempts. Try again later.',
});

// Apply general limiter to API routes
app.use('/api', apiLimiter);

// Apply strict limiter only to login
app.use('/api/v1/auth/login', loginLimiter);

// ============================================================
// 🧭 ROUTES
// ============================================================

app.get('/', (req, res) => {
	res.status(200).json({
		success: true,
		message: 'School Management System API is Running!',
		version: '1.0.0',
	});
});

// Versioned Routes
const authRoutes = require('./routes/auth.routes');
const studentRoutes = require('./routes/student.routes');
const teacherRoutes = require('./routes/teacher.routes');
const academicRoutes = require('./routes/academic.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/academic', academicRoutes);

// ============================================================
// ❌ 404 HANDLER
// ============================================================
app.use((req, res, next) => {
	next(new ErrorResponse('Route not found', 404));
});

// ============================================================
// 🚨 GLOBAL ERROR HANDLER
// ============================================================
app.use(errorHandler);

// ============================================================
// 🏁 START SERVER
// ============================================================
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
	console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// ============================================================
// 💥 HANDLE UNHANDLED PROMISE REJECTIONS
// ============================================================
process.on('unhandledRejection', (err) => {
	console.error(`❌ Unhandled Rejection: ${err.message}`);
	server.close(() => process.exit(1));
});
