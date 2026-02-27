class ErrorResponse extends Error {
	constructor(message, statusCode = 500) {
		super(message);

		this.statusCode = statusCode;
		// Automatically determine 'fail' (4xx) or 'error' (5xx)
		this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
		this.isOperational = true;

		// Maintain proper stack trace (V8 environments)
		Error.captureStackTrace(this, this.constructor);
	}
}
