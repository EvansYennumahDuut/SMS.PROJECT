const Joi = require('joi');

// ============================================================
// 🔒 GLOBAL REUSABLES
// ============================================================

const stringBase = Joi.string().trim();

const objectId = stringBase.hex().length(24).messages({
	'string.hex': 'Invalid ID format',
	'string.length': 'ID must be exactly 24 characters',
});

const idParam = Joi.object({
	id: objectId.required(),
});

const paginationQuery = Joi.object({
	page: Joi.number().integer().min(1).default(1),
	limit: Joi.number().integer().min(1).max(100).default(20),
	search: stringBase.allow(''),
	includeInactive: Joi.boolean().default(false),
});

// 🛡️ NEW: Strict Wrappers for the Router
const getPaginationSchema = Joi.object({
	query: paginationQuery,
});

const deleteParamSchema = Joi.object({
	params: idParam,
});

// ============================================================
// 🏛️ FACULTY
// ============================================================

const createFacultySchema = Joi.object({
	body: Joi.object({
		name: stringBase.max(100).required(),
		code: stringBase.max(10).uppercase().required(),
		description: stringBase.max(500).allow(''),
	}).unknown(false),
});

const updateFacultySchema = Joi.object({
	params: idParam,
	body: Joi.object({
		name: stringBase.max(100),
		code: stringBase.max(10).uppercase(),
		description: stringBase.max(500).allow(''),
		isActive: Joi.boolean(),
	})
		.min(1)
		.unknown(false),
});

// ============================================================
// 🏫 DEPARTMENT
// ============================================================

const createDepartmentSchema = Joi.object({
	body: Joi.object({
		name: stringBase.max(100).required(),
		code: stringBase.max(10).uppercase().required(),
		faculty: objectId.required(),
		description: stringBase.max(500).allow(''),
	}).unknown(false),
});

const updateDepartmentSchema = Joi.object({
	params: idParam,
	body: Joi.object({
		name: stringBase.max(100),
		code: stringBase.max(10).uppercase(),
		faculty: objectId,
		description: stringBase.max(500).allow(''),
		isActive: Joi.boolean(),
	})
		.min(1)
		.unknown(false),
});

// ============================================================
// 🎓 PROGRAM
// ============================================================

const createProgramSchema = Joi.object({
	body: Joi.object({
		name: stringBase.required(),
		code: stringBase.uppercase().required(),
		department: objectId.required(),
		durationInYears: Joi.number().integer().min(1).max(7).required(),
	}).unknown(false),
});

const updateProgramSchema = Joi.object({
	params: idParam,
	body: Joi.object({
		name: stringBase,
		code: stringBase.uppercase(),
		department: objectId,
		durationInYears: Joi.number().integer().min(1).max(7),
		isActive: Joi.boolean(),
	})
		.min(1)
		.unknown(false),
});

module.exports = {
	getPaginationSchema,
	deleteParamSchema,
	createFacultySchema,
	updateFacultySchema,
	createDepartmentSchema,
	updateDepartmentSchema,
	createProgramSchema,
	updateProgramSchema,
};
