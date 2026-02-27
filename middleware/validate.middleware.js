const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// 🧾 UNIVERSAL VALIDATION MIDDLEWARE
// Clean • Express 5 Safe • Scalable
// ============================================================

const validate = (schema) => {
	if (!schema || typeof schema.validate !== 'function') {
		throw new Error(
			'A valid Joi schema must be provided to validate middleware.',
		);
	}

	return (req, res, next) => {
		const validationOptions = {
			abortEarly: false,
			allowUnknown: true,
			stripUnknown: true,
		};

		const {error, value} = schema.validate(
			{
				body: req.body || {},
				params: req.params || {},
				query: req.query || {},
			},
			validationOptions,
		);

		if (error) {
			const errorMessage = error.details
				.map((detail) => detail.message.replace(/"/g, ''))
				.join(', ');

			return next(new ErrorResponse(errorMessage, 400));
		}

		// Controllers must ONLY use req.validated
		req.validated = value;

		next();
	};
};

module.exports = validate;
