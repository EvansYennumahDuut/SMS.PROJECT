const Faculty = require('../models/faculty.model');
const Department = require('../models/department.model');
const Program = require('../models/program.model');

const asyncHandler = require('../middleware/asyncHandler.middleware');
const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// 🏛️ FACULTY
// ============================================================

exports.createFaculty = asyncHandler(async (req, res) => {
	const institution = req.user.institution;

	const faculty = await Faculty.create({
		...req.validated.body,
		institution,
	}).catch(handleDuplicate);

	res.status(201).json({success: true, data: faculty});
});

exports.getFaculties = asyncHandler(async (req, res) => {
	const {page, limit, search, includeInactive} = req.validated.query;
	const institution = req.user.institution;

	const filter = {institution};
	if (!includeInactive) filter.isActive = true;
	if (search) filter.name = {$regex: search, $options: 'i'};

	const skip = (page - 1) * limit;

	// 🚀 NEW: Parallel Execution for Pagination
	const [faculties, total] = await Promise.all([
		Faculty.find(filter).sort({name: 1}).skip(skip).limit(limit).lean(),
		Faculty.countDocuments(filter),
	]);

	res.json({
		success: true,
		count: faculties.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: faculties,
	});
});

exports.updateFaculty = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	const faculty = await Faculty.findOneAndUpdate(
		{_id: req.params.id, institution},
		req.validated.body,
		{new: true, runValidators: true},
	).catch(handleDuplicate);

	if (!faculty) return next(new ErrorResponse('Faculty not found', 404));

	res.json({success: true, data: faculty});
});

exports.deleteFaculty = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	const activeDepartments = await Department.countDocuments({
		faculty: req.params.id,
		institution,
		isActive: true,
	});

	if (activeDepartments > 0)
		return next(
			new ErrorResponse(
				'Cannot deactivate faculty with active departments',
				400,
			),
		);

	const faculty = await Faculty.findOneAndUpdate(
		{_id: req.params.id, institution},
		{isActive: false},
		{new: true},
	);

	if (!faculty) return next(new ErrorResponse('Faculty not found', 404));

	res.json({success: true});
});

// ============================================================
// 🏫 DEPARTMENT
// ============================================================

exports.createDepartment = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	const parentFaculty = await Faculty.findOne({
		_id: req.validated.body.faculty,
		institution,
		isActive: true,
	});
	if (!parentFaculty)
		return next(new ErrorResponse('Faculty not found', 404));

	const department = await Department.create({
		...req.validated.body,
		institution,
	}).catch(handleDuplicate);

	res.status(201).json({success: true, data: department});
});

exports.getDepartments = asyncHandler(async (req, res) => {
	const {page, limit, search, includeInactive} = req.validated.query;
	const institution = req.user.institution;

	const filter = {institution};
	if (!includeInactive) filter.isActive = true;
	if (search) filter.name = {$regex: search, $options: 'i'};

	const skip = (page - 1) * limit;

	const [departments, total] = await Promise.all([
		Department.find(filter)
			.populate('faculty', 'name code')
			.sort({name: 1})
			.skip(skip)
			.limit(limit)
			.lean(),
		Department.countDocuments(filter),
	]);

	res.json({
		success: true,
		count: departments.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: departments,
	});
});

exports.updateDepartment = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	if (req.validated.body.faculty) {
		const parent = await Faculty.findOne({
			_id: req.validated.body.faculty,
			institution,
		});
		if (!parent) return next(new ErrorResponse('Faculty not found', 404));
	}

	const department = await Department.findOneAndUpdate(
		{_id: req.params.id, institution},
		req.validated.body,
		{new: true, runValidators: true},
	).catch(handleDuplicate);

	if (!department)
		return next(new ErrorResponse('Department not found', 404));

	res.json({success: true, data: department});
});

exports.deleteDepartment = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	const activePrograms = await Program.countDocuments({
		department: req.params.id,
		institution,
		isActive: true,
	});

	if (activePrograms > 0)
		return next(
			new ErrorResponse(
				'Cannot deactivate department with active programs',
				400,
			),
		);

	const department = await Department.findOneAndUpdate(
		{_id: req.params.id, institution},
		{isActive: false},
		{new: true},
	);

	if (!department)
		return next(new ErrorResponse('Department not found', 404));

	res.json({success: true});
});

// ============================================================
// 🎓 PROGRAM
// ============================================================

exports.createProgram = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	const parent = await Department.findOne({
		_id: req.validated.body.department,
		institution,
		isActive: true,
	});
	if (!parent) return next(new ErrorResponse('Department not found', 404));

	const program = await Program.create({
		...req.validated.body,
		institution,
	}).catch(handleDuplicate);

	res.status(201).json({success: true, data: program});
});

exports.getPrograms = asyncHandler(async (req, res) => {
	const {page, limit, search, includeInactive} = req.validated.query;
	const institution = req.user.institution;

	const filter = {institution};
	if (!includeInactive) filter.isActive = true;
	if (search) filter.name = {$regex: search, $options: 'i'};

	const skip = (page - 1) * limit;

	const [programs, total] = await Promise.all([
		Program.find(filter)
			.populate('department', 'name code')
			.sort({name: 1})
			.skip(skip)
			.limit(limit)
			.lean(),
		Program.countDocuments(filter),
	]);

	res.json({
		success: true,
		count: programs.length,
		pagination: {
			totalRecords: total,
			currentPage: page,
			totalPages: Math.ceil(total / limit),
		},
		data: programs,
	});
});

exports.updateProgram = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	if (req.validated.body.department) {
		const parent = await Department.findOne({
			_id: req.validated.body.department,
			institution,
		});
		if (!parent)
			return next(new ErrorResponse('Department not found', 404));
	}

	const program = await Program.findOneAndUpdate(
		{_id: req.params.id, institution},
		req.validated.body,
		{new: true, runValidators: true},
	).catch(handleDuplicate);

	if (!program) return next(new ErrorResponse('Program not found', 404));

	res.json({success: true, data: program});
});

exports.deleteProgram = asyncHandler(async (req, res, next) => {
	const institution = req.user.institution;

	const program = await Program.findOneAndUpdate(
		{_id: req.params.id, institution},
		{isActive: false},
		{new: true},
	);

	if (!program) return next(new ErrorResponse('Program not found', 404));

	res.json({success: true});
});

// ============================================================
// 🔥 SHARED DUPLICATE HANDLER
// ============================================================

// Function hoisting allows this to be declared at the bottom
function handleDuplicate(err) {
	if (err.code === 11000)
		throw new ErrorResponse('Duplicate record detected', 400);
	throw err;
}
