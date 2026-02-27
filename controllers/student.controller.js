const Student = require('../models/student.model');
const asyncHandler = require('../middleware/asyncHandler.middleware');
const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// SECTION 1: APPLICATION SUBMISSION
// ============================================================

// POST /api/students
const submitApplication = asyncHandler(async (req, res, next) => {
	const {first_name, middle_name, surname, date_of_birth, gender} = req.body;

	const applicant = await Student.create({
		first_name,
		middle_name,
		surname,
		date_of_birth,
		gender,
		status: 'pending',
	});

	return res.status(201).json({
		success: true,
		message: 'Application submitted successfully.',
		data: applicant,
	});
});

// ============================================================
// SECTION 2: VIEWING RECORDS BASED ON STATUS (WITH PAGINATION)
// ============================================================

// GET /api/students?page=1&limit=10&search=keyword
const getStudents = asyncHandler(async (req, res, next) => {
	// 1. Filtering (Search by name or ID)
	const keyword = req.query.search
		? {
				$or: [
					{first_name: {$regex: req.query.search, $options: 'i'}},
					{surname: {$regex: req.query.search, $options: 'i'}},
					{studentId: {$regex: req.query.search, $options: 'i'}},
				],
			}
		: {};

	const query = {status: 'admitted', ...keyword};

	// 2. Pagination Math
	const page = parseInt(req.query.page, 10) || 1;
	const limit = parseInt(req.query.limit, 10) || 10;
	const skip = (page - 1) * limit;

	// 3. Database Execution
	const students = await Student.find(query)
		.sort({createdAt: -1})
		.skip(skip)
		.limit(limit);

	const total = await Student.countDocuments(query);

	res.status(200).json({
		success: true,
		message: 'Admitted students retrieved successfully.',
		count: students.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: students,
	});
});

// GET /api/students/applicants?page=1&limit=10&search=keyword
const getApplicants = asyncHandler(async (req, res, next) => {
	// 1. Filtering (Applicants don't have studentIds yet, so only search names)
	const keyword = req.query.search
		? {
				$or: [
					{first_name: {$regex: req.query.search, $options: 'i'}},
					{surname: {$regex: req.query.search, $options: 'i'}},
				],
			}
		: {};

	const query = {status: 'pending', ...keyword};

	// 2. Pagination Math
	const page = parseInt(req.query.page, 10) || 1;
	const limit = parseInt(req.query.limit, 10) || 10;
	const skip = (page - 1) * limit;

	// 3. Database Execution
	const applicants = await Student.find(query)
		.sort({createdAt: -1})
		.skip(skip)
		.limit(limit);

	const total = await Student.countDocuments(query);

	res.status(200).json({
		success: true,
		message: 'Pending applicants retrieved successfully.',
		count: applicants.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: applicants,
	});
});

// ============================================================
// SECTION 3: ADMIN DECISION ACTIONS
// ============================================================

// PATCH /api/students/:id/approve
const approveStudent = asyncHandler(async (req, res, next) => {
	const applicant = await Student.findById(req.params.id);

	if (!applicant) {
		return next(new ErrorResponse('Applicant not found.', 404));
	}

	if (applicant.status !== 'pending') {
		return next(new ErrorResponse('Applicant already processed.', 400));
	}

	const shortYear = new Date().getFullYear().toString().slice(-2);
	const lastStudent = await Student.findOne({
		status: 'admitted',
		studentId: {$regex: `${shortYear}$`},
	}).sort({studentId: -1});

	let nextSequence = 1;
	if (lastStudent && lastStudent.studentId) {
		const serialString = lastStudent.studentId.slice(2, -2);
		const lastSequenceNumber = parseInt(serialString, 10);
		if (!isNaN(lastSequenceNumber)) nextSequence = lastSequenceNumber + 1;
	}

	const newStudentId = `UG${nextSequence.toString().padStart(5, '0')}${shortYear}`;

	applicant.studentId = newStudentId;
	applicant.status = 'admitted';
	await applicant.save();

	return res.status(200).json({
		success: true,
		message: 'Applicant approved successfully.',
		data: applicant,
	});
});

// PATCH /api/students/:id/reject
const rejectStudent = asyncHandler(async (req, res, next) => {
	const applicant = await Student.findById(req.params.id);

	if (!applicant) {
		return next(new ErrorResponse('Applicant not found.', 404));
	}

	if (applicant.status !== 'pending') {
		return next(new ErrorResponse('Applicant already processed.', 400));
	}

	applicant.status = 'rejected';
	await applicant.save();

	return res.status(200).json({
		success: true,
		message: 'Applicant rejected successfully.',
		data: applicant,
	});
});

// ============================================================
// SECTION 4: EDIT & DELETE RECORDS
// ============================================================

// PATCH /api/students/:id
const updateStudent = asyncHandler(async (req, res, next) => {
	const updateData = {};
	if (req.body.first_name) updateData.first_name = req.body.first_name;
	if (req.body.middle_name) updateData.middle_name = req.body.middle_name;
	if (req.body.surname) updateData.surname = req.body.surname;
	if (req.body.date_of_birth)
		updateData.date_of_birth = req.body.date_of_birth;
	if (req.body.gender) updateData.gender = req.body.gender;

	delete updateData.studentId;
	delete updateData.status;

	const updatedStudent = await Student.findByIdAndUpdate(
		req.params.id,
		updateData,
		{new: true, runValidators: true},
	);

	if (!updatedStudent) {
		return next(new ErrorResponse('Record not found.', 404));
	}

	return res.status(200).json({
		success: true,
		message: 'Student updated successfully.',
		data: updatedStudent,
	});
});

// DELETE /api/students/:id
const deleteStudent = asyncHandler(async (req, res, next) => {
	const deletedStudent = await Student.findByIdAndDelete(req.params.id);

	if (!deletedStudent) {
		return next(new ErrorResponse('Record not found.', 404));
	}

	return res.status(200).json({
		success: true,
		message: 'Student deleted successfully.',
		data: null,
	});
});

module.exports = {
	submitApplication,
	getStudents,
	getApplicants,
	approveStudent,
	rejectStudent,
	updateStudent,
	deleteStudent,
};
