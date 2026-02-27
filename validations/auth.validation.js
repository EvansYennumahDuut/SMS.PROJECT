const Joi = require('joi');

// ============================================================
// 🔐 COMMON REUSABLE RULES
// ============================================================

// Strong password rule:
// - Min 8 chars, Max 128 chars
// - At least 1 uppercase, 1 lowercase, 1 number, 1 special character
const passwordRules = Joi.string()
	.trim()
	.min(8)
	.max(128)
	.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/)
	.messages({
		'string.empty': 'Password is required.',
		'string.min': 'Password must be at least 8 characters long.',
		'string.max': 'Password cannot exceed 128 characters.',
		'string.pattern.base':
			'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
	});

// Email rule
const emailRule = Joi.string().trim().email().lowercase().messages({
	'string.empty': 'Email is required.',
	'string.email': 'Please provide a valid email address.',
});

// Name rule (Letters, spaces, hyphens, and apostrophes only)
const nameRule = Joi.string()
	.trim()
	.min(3)
	.max(50)
	.pattern(/^[a-zA-Z\s\-']+$/)
	.messages({
		'string.empty': 'Name is required.',
		'string.min': 'Name must be at least 3 characters long.',
		'string.max': 'Name cannot exceed 50 characters.',
		'string.pattern.base':
			'Name can only contain letters, spaces, hyphens, and apostrophes.',
	});

// ============================================================
// 🔐 AUTH VALIDATION SCHEMAS
// ============================================================

const registerSchema = Joi.object({
	body: Joi.object({
		name: nameRule.required(),
		email: emailRule.required(),
		password: passwordRules.required(),
		confirmPassword: Joi.any()
			.valid(Joi.ref('password'))
			.required()
			.messages({
				'any.only': 'Passwords do not match.',
				'any.required': 'Please confirm your password.',
			}),
	}).required(),
});

const loginSchema = Joi.object({
	body: Joi.object({
		email: emailRule.required(),
		password: Joi.string().trim().required().messages({
			'string.empty': 'Password is required.',
		}),
	}).required(),
});

const updatePasswordSchema = Joi.object({
	body: Joi.object({
		currentPassword: Joi.string().trim().required().messages({
			'string.empty': 'Current password is required.',
		}),
		newPassword: passwordRules
			.invalid(Joi.ref('currentPassword'))
			.required()
			.messages({
				'any.invalid':
					'New password cannot be the same as current password.',
			}),
		confirmNewPassword: Joi.any()
			.valid(Joi.ref('newPassword'))
			.required()
			.messages({
				'any.only': 'New passwords do not match.',
				'any.required': 'Please confirm your new password.',
			}),
	}).required(),
});

module.exports = {
	registerSchema,
	loginSchema,
	updatePasswordSchema,
};
