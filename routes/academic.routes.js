const express = require('express');
const router = express.Router();

const academicController = require('../controllers/academic.controller');

const protect = require('../middleware/authenticate.middleware');
const authorize = require('../middleware/authorize.middleware');
const validate = require('../middleware/validate.middleware');

const {
	getPaginationSchema,
	deleteParamSchema,
	createFacultySchema,
	updateFacultySchema,
	createDepartmentSchema,
	updateDepartmentSchema,
	createProgramSchema,
	updateProgramSchema,
} = require('../validations/academic.validation');

// 🔐 All routes protected
router.use(protect);

// ============================================================
// 🏛️ FACULTY
// ============================================================

router
	.route('/faculties')
	.get(validate(getPaginationSchema), academicController.getFaculties)
	.post(
		authorize('admin'),
		validate(createFacultySchema),
		academicController.createFaculty,
	);

router
	.route('/faculties/:id')
	.patch(
		authorize('admin'),
		validate(updateFacultySchema),
		academicController.updateFaculty,
	)
	.delete(
		authorize('admin'),
		validate(deleteParamSchema), // 🛡️ Shield applied
		academicController.deleteFaculty,
	);

// ============================================================
// 🏫 DEPARTMENT
// ============================================================

router
	.route('/departments')
	.get(validate(getPaginationSchema), academicController.getDepartments)
	.post(
		authorize('admin'),
		validate(createDepartmentSchema),
		academicController.createDepartment,
	);

router
	.route('/departments/:id')
	.patch(
		authorize('admin'),
		validate(updateDepartmentSchema),
		academicController.updateDepartment,
	)
	.delete(
		authorize('admin'),
		validate(deleteParamSchema), // 🛡️ Shield applied
		academicController.deleteDepartment,
	);

// ============================================================
// 🎓 PROGRAM
// ============================================================

router
	.route('/programs')
	.get(validate(getPaginationSchema), academicController.getPrograms)
	.post(
		authorize('admin'),
		validate(createProgramSchema),
		academicController.createProgram,
	);

router
	.route('/programs/:id')
	.patch(
		authorize('admin'),
		validate(updateProgramSchema),
		academicController.updateProgram,
	)
	.delete(
		authorize('admin'),
		validate(deleteParamSchema), // 🛡️ Shield applied
		academicController.deleteProgram,
	);

module.exports = router;
