// ============================================================
// 🛑 GLOBAL ERROR HANDLER
// Purpose:
//  - Catch all errors from controllers/middleware
//  - Normalize known Mongoose & JWT errors
//  - Protect sensitive stack traces in production
// ============================================================

const errorHandler = (err, req, res, next) => {
	// Default error object
	let statusCode = err.statusCode || 500;
	let message = err.message || 'Server Error';

	// Log detailed error internally
	console.error(`[${new Date().toISOString()}] ${err.name}: ${err.message}`);

	// ========================================================
	// MONGOOSE ERRORS
	// ========================================================

	// Invalid ObjectId
	if (err.name === 'CastError') {
		statusCode = 404;
		message = 'Resource not found. Invalid ID format.';
	}

	// Duplicate key
	if (err.code === 11000) {
		statusCode = 400;
		message = 'Duplicate field value entered.';
	}

	// Validation error
	if (err.name === 'ValidationError') {
		statusCode = 400;
		message = Object.values(err.errors)
			.map((val) => val.message)
			.join(', ');
	}

	// ========================================================
	// JWT ERRORS
	// ========================================================

	if (err.name === 'JsonWebTokenError') {
		statusCode = 401;
		message = 'Invalid authentication token.';
	}

	if (err.name === 'TokenExpiredError') {
		statusCode = 401;
		message = 'Authentication token expired.';
	}

	// ========================================================
	// PRODUCTION vs DEVELOPMENT RESPONSE
	// ========================================================

	if (process.env.NODE_ENV === 'development') {
		return res.status(statusCode).json({
			success: false,
			error: err,
			message,
			stack: err.stack,
		});
	}

	// Production-safe response
	return res.status(statusCode).json({
		success: false,
		message,
	});
};

module.exports = errorHandler;
