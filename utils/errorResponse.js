// ============================================================
// 🚨 CUSTOM ERROR UTILITY
// Extends the built-in Node.js Error class to include HTTP
// status codes and operational flags for the global error handler.
// ============================================================

class ErrorResponse extends Error {
	constructor(message, statusCode = 500) {
		// Call the parent Error class constructor with the message
		super(message);

		this.statusCode = statusCode;

		// Automatically determine 'fail' (4xx client errors) or 'error' (5xx server errors)
		this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

		// Flag to identify predictable, operational errors (vs unknown bugs)
		this.isOperational = true;

		// Maintain a clean stack trace (removes this constructor from the stack)
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, this.constructor);
		}
	}
}

// 🚨 CRITICAL FIX: Export the class directly, NOT inside curly braces!
module.exports = ErrorResponse;
