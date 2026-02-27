const Teacher = require('../models/teacher.model');
const User = require('../models/user.model');
const asyncHandler = require('../middleware/asyncHandler.middleware');
const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// POST /api/teachers
// Create a new Teacher Profile AND User Account (Admin Only)
// ============================================================
const createTeacher = asyncHandler(async (req, res, next) => {
	const {title, firstName, lastName, email, department, phone} = req.body;

	const normalizedEmail = email.toLowerCase();

	// 1. Check if a user with this email already exists
	const userExists = await User.findOne({email: normalizedEmail});
	if (userExists) {
		return next(
			new ErrorResponse('A user with this email already exists.', 400),
		);
	}

	// 2. Generate an Employee ID (Format: TCH-YY-001)
	const shortYear = new Date().getFullYear().toString().slice(-2);
	const lastTeacher = await Teacher.findOne().sort({createdAt: -1});

	let nextSequence = 1;
	if (lastTeacher && lastTeacher.employeeId) {
		const parts = lastTeacher.employeeId.split('-'); // splits "TCH-26-001"
		if (parts.length === 3) {
			nextSequence = parseInt(parts[2], 10) + 1;
		}
	}
	const employeeId = `TCH-${shortYear}-${nextSequence.toString().padStart(3, '0')}`;

	// 3. Create the User Login Account FIRST
	const defaultPassword = 'Password123!'; // Standard default password
	const newUser = await User.create({
		name: `${firstName} ${lastName}`,
		email: normalizedEmail,
		password: defaultPassword,
		role: 'teacher',
		mustChangePassword: true, // 🔐 Enforcing your custom security rule!
	});

	// 4. Create the Teacher Profile and link it to the User Account
	const newTeacher = await Teacher.create({
		user: newUser._id, // 🔗 The critical link
		employeeId,
		title,
		firstName,
		lastName,
		department,
		phone,
	});

	// 5. Update the User account to link back to the Teacher profile
	newUser.linkedTeacher = newTeacher._id;
	await newUser.save({validateBeforeSave: false});

	res.status(201).json({
		success: true,
		message: 'Teacher profile and login account created successfully.',
		defaultPassword, // Send back so Admin can tell the teacher
		data: newTeacher,
	});
});

// ============================================================
// GET /api/teachers
// View all teachers
// ============================================================
const getTeachers = asyncHandler(async (req, res, next) => {
	// .populate() reaches into the User collection and grabs their email and status!
	const teachers = await Teacher.find().populate('user', 'email isActive');

	res.status(200).json({
		success: true,
		count: teachers.length,
		data: teachers,
	});
});
// ============================================================
// PATCH /api/teachers/:id
// Update a teacher's profile (Admin Only)
// ============================================================
const updateTeacher = asyncHandler(async (req, res, next) => {
	let teacher = await Teacher.findById(req.params.id);

	if (!teacher) {
		return next(new ErrorResponse('Teacher not found', 404));
	}

	// 1. Update the Teacher Profile
	teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, {
		new: true,
		runValidators: true,
	});

	// 2. 🔄 SYNC LOGIC: If name changed, update the linked User account
	if (req.body.firstName || req.body.lastName) {
		const linkedUser = await User.findById(teacher.user);
		if (linkedUser) {
			linkedUser.name = `${teacher.firstName} ${teacher.lastName}`;
			await linkedUser.save({ validateBeforeSave: false });
		}
	}

	res.status(200).json({
		success: true,
		message: 'Teacher profile updated successfully',
		data: teacher,
	});
});

// ============================================================
// DELETE /api/teachers/:id
// Offboard a teacher and deactivate their login (Admin Only)
// ============================================================
const deleteTeacher = asyncHandler(async (req, res, next) => {
	const teacher = await Teacher.findById(req.params.id);

	if (!teacher) {
		return next(new ErrorResponse('Teacher not found', 404));
	}

	// 1. 🛑 SECURITY: Deactivate the linked User login account
	await User.findByIdAndUpdate(teacher.user, { isActive: false });

	// 2. Remove the Teacher profile from the directory
	await teacher.deleteOne();

	res.status(200).json({
		success: true,
		message: 'Teacher offboarded and login account deactivated successfully.',
		data: null,
	});
});

module.exports = {
	createTeacher,
	getTeachers,
	updateTeacher,
	deleteTeacher
};
