const Student = require('../models/student.model');
const asyncHandler = require('../middleware/asyncHandler.middleware');
const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// 🧠 REUSABLE QUERY HELPER
// ============================================================

const fetchStudentsByStatus = async (
	status,
	page,
	limit,
	search,
	includeStudentId = true,
) => {
	const keyword = search
		? {
				$or: [
					{first_name: {$regex: search, $options: 'i'}},
					{surname: {$regex: search, $options: 'i'}},
					...(includeStudentId
						? [{studentId: {$regex: search, $options: 'i'}}]
						: []),
				],
			}
		: {};

	const query = {status, ...keyword};
	const skip = (page - 1) * limit;

	const [records, total] = await Promise.all([
		Student.find(query)
			.sort({createdAt: -1})
			.skip(skip)
			.limit(limit)
			.lean(),
		Student.countDocuments(query),
	]);

	return {records, total};
};

// ============================================================
// SECTION 1: APPLICATION
// ============================================================

const submitApplication = asyncHandler(async (req, res, next) => {
	const applicantData = req.validated.body;

	// 🛡️ THE ULTIMATE SHIELD: Prevent duplicate submissions
	// Checking First Name + Surname + DOB + Email
	const existingApplication = await Student.findOne({
		first_name: applicantData.first_name,
		surname: applicantData.surname,
		date_of_birth: applicantData.date_of_birth,
		email: applicantData.email,
	});

	if (existingApplication) {
		return next(
			new ErrorResponse(
				'An application for this student already exists.',
				400,
			),
		);
	}

	const applicant = await Student.create({
		...applicantData,
		status: 'pending',
	});

	res.status(201).json({
		success: true,
		message: 'Application submitted successfully.',
		data: applicant,
	});
});

// ============================================================
// SECTION 2: QUERY
// ============================================================

const getStudents = asyncHandler(async (req, res) => {
	const {page, limit, search} = req.validated.query;

	const {records, total} = await fetchStudentsByStatus(
		'admitted',
		page,
		limit,
		search,
		true,
	);

	res.status(200).json({
		success: true,
		count: records.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: records,
	});
});

const getApplicants = asyncHandler(async (req, res) => {
	const {page, limit, search} = req.validated.query;

	const {records, total} = await fetchStudentsByStatus(
		'pending',
		page,
		limit,
		search,
		false,
	);

	res.status(200).json({
		success: true,
		count: records.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: records,
	});
});

// ============================================================
// SECTION 3: ADMIN ACTIONS
// ============================================================

const approveStudent = asyncHandler(async (req, res, next) => {
	const applicant = await Student.findById(req.params.id);

	if (!applicant) {
		return next(new ErrorResponse('Applicant not found.', 404));
	}

	if (applicant.status !== 'pending') {
		return next(new ErrorResponse('Applicant already processed.', 400));
	}

	// ⚠️ NOTE: Replace with atomic counter model in future
	const shortYear = new Date().getFullYear().toString().slice(-2);

	const lastStudent = await Student.findOne({
		status: 'admitted',
		studentId: {$regex: `${shortYear}$`},
	}).sort({studentId: -1});

	let nextSequence = 1;
	if (lastStudent?.studentId) {
		const serial = lastStudent.studentId.slice(2, -2);
		const parsed = parseInt(serial, 10);
		if (!isNaN(parsed)) nextSequence = parsed + 1;
	}

	applicant.studentId = `UG${nextSequence
		.toString()
		.padStart(5, '0')}${shortYear}`;

	applicant.status = 'admitted';
	await applicant.save();

	res.status(200).json({
		success: true,
		message: 'Applicant approved successfully.',
		data: applicant,
	});
});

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

	res.status(200).json({
		success: true,
		message: 'Applicant rejected successfully.',
		data: applicant,
	});
});

// ============================================================
// SECTION 4: UPDATE & DELETE
// ============================================================

const updateStudent = asyncHandler(async (req, res, next) => {
	const updateData = {...req.validated.body};

	// 🔐 Never allow these through generic update
	delete updateData.status;
	delete updateData.studentId;

	const updated = await Student.findByIdAndUpdate(req.params.id, updateData, {
		new: true,
		runValidators: true,
	});

	if (!updated) {
		return next(new ErrorResponse('Record not found.', 404));
	}

	res.status(200).json({
		success: true,
		message: 'Student updated successfully.',
		data: updated,
	});
});

const deleteStudent = asyncHandler(async (req, res, next) => {
	const deleted = await Student.findByIdAndDelete(req.params.id);

	if (!deleted) {
		return next(new ErrorResponse('Record not found.', 404));
	}

	res.status(200).json({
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
