const Joi = require('joi');

// ============================================================
// 🔒 GLOBAL OPTIONS (Optional but recommended discipline)
// ============================================================
// This helps keep schemas strict when needed.
const stringBase = Joi.string().trim();

// ============================================================
// 📚 ENUMS (Centralized for Consistency)
// ============================================================

const GENDERS = ['Male', 'Female', 'Other'];

const ADMISSION_STATUSES = ['pending', 'under_review', 'approved', 'rejected'];

// ============================================================
// 0️⃣ REUSABLE ID SCHEMA
// ============================================================

const idMessages = {
	'string.hex': 'Invalid Student ID format',
	'string.length': 'Student ID must be exactly 24 characters long',
	'any.required': 'Student ID is required in the URL',
};

const objectId = stringBase.hex().length(24).required().messages(idMessages);

const idParamSchema = Joi.object({
	params: Joi.object({
		id: objectId,
	}),
});

// ============================================================
// 1️⃣ SUBMIT APPLICATION SCHEMA
// ============================================================

const submitApplicationSchema = Joi.object({
	body: Joi.object({
		first_name: stringBase.min(2).max(50).required(),

		middle_name: stringBase.max(50).optional().allow(''),

        surname: stringBase.min(2).max(50).required(),
        
		email: stringBase.email().required().messages({
			'string.email': 'Please provide a valid email address',
			'any.required': 'Email is required',
		}),

		// Ensure date is valid and in the past
		date_of_birth: Joi.date().iso().max('now').required().messages({
			'date.base': 'Please provide a valid date of birth',
			'date.max': 'Date of birth cannot be in the future',
		}),

		gender: stringBase.valid(...GENDERS).required(),
	}),
});

// ============================================================
// 2️⃣ UPDATE STUDENT SCHEMA (Combined Params + Body)
// ============================================================

const updateStudentSchema = Joi.object({
	// 🚨 We validate the ID and the Body in the SAME schema
	// to avoid middleware overwrites
	params: Joi.object({
		id: objectId,
	}),

	body: Joi.object({
		first_name: stringBase.min(2).max(50).optional(),

		middle_name: stringBase.max(50).optional().allow(''),

		surname: stringBase.min(2).max(50).optional(),
	
		email: stringBase.email().optional().messages({
			'string.email': 'Please provide a valid email address',
		}),

		date_of_birth: Joi.date().iso().max('now').optional(),

		gender: stringBase.valid(...GENDERS).optional(),
	})
		.min(1)
		.messages({
			'object.min': 'You must provide at least one field to update',
		}),
});

// ============================================================
// 3️⃣ GET STUDENTS SCHEMA (Filtering & Pagination)
// ============================================================

const getStudentsSchema = Joi.object({
	query: Joi.object({
		search: stringBase.min(1).max(100).optional().allow(''),

		admissionStatus: stringBase.valid(...ADMISSION_STATUSES).messages({
			'any.only': 'Invalid admission status',
		}),

		page: Joi.number().integer().min(1).default(1),

		limit: Joi.number()
			.integer()
			.min(1)
			.max(100) // Prevent heavy DB abuse
			.default(10),
	}),
});

module.exports = {
	submitApplicationSchema,
	updateStudentSchema,
	getStudentsSchema,
	idParamSchema,
};
