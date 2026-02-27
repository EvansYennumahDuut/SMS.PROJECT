// ============================================================
// 🛑 GLOBAL ERROR HANDLER
// ============================================================

const errorHandler = (err, req, res, next) => {
	let error = err;
	let statusCode = err.statusCode || 500;

	// ========================================================
	// 🛠️ MONGOOSE & DATABASE ERRORS
	// ========================================================

	// Invalid ObjectId
	if (err.name === 'CastError') {
		statusCode = 404;
		error = new Error('Resource not found. Invalid ID format.');
	}

	// Duplicate Key
	if (err.code === 11000 && err.keyValue) {
		statusCode = 400;
		const field = Object.keys(err.keyValue)[0];
		error = new Error(`Duplicate value for ${field}.`);
	}

	// Mongoose Validation
	if (err.name === 'ValidationError') {
		statusCode = 400;
		const message = Object.values(err.errors)
			.map((val) => val.message)
			.join(', ');
		error = new Error(message);
	}

	// ========================================================
	// 🔐 JWT ERRORS
	// ========================================================

	if (err.name === 'JsonWebTokenError') {
		statusCode = 401;
		error = new Error('Invalid authentication token.');
	}

	if (err.name === 'TokenExpiredError') {
		statusCode = 401;
		error = new Error('Authentication token expired.');
	}

	// ========================================================
	// 🤫 LOGGING
	// ========================================================

	if (statusCode >= 500) {
		console.error(
			`🚨 [SERVER ERROR] ${error.name || err.name}: ${error.message}`,
		);
		console.error(error.stack || err.stack);
	} else if (process.env.NODE_ENV === 'development') {
		// 🚨 FIX: Now uses the clean 'error.message'
		console.log(`⚠️ [CLIENT ERROR] ${statusCode}: ${error.message}`);
	}

	// ========================================================
	// 📤 RESPONSE
	// ========================================================

	if (process.env.NODE_ENV === 'development') {
		return res.status(statusCode).json({
			success: false,
			name: error.name || err.name,
			message: error.message, // 🚨 FIX: Now sends the clean message
			stack: error.stack || err.stack,
		});
	}

	return res.status(statusCode).json({
		success: false,
		message: error.message || 'Server Error',
	});
};

module.exports = errorHandler;
