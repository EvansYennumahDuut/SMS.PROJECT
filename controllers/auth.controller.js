const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../middleware/asyncHandler.middleware');
const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// HELPER: Generate Digital ID Card (JWT)
// ============================================================
const generateToken = (user) => {
	return jwt.sign(
		{
			id: user._id,
			role: user.role, // 🔐 include role for authorization
		},
		process.env.JWT_SECRET,
		{
			expiresIn: process.env.JWT_EXPIRE,
		},
	);
};

// ============================================================
// POST /api/auth/register
// ⚠️ TEMPORARY: Should be restricted or removed in hybrid system
// ============================================================
const registerUser = asyncHandler(async (req, res, next) => {
	const {name, email, password} = req.body || {};

	// 🚨 Prevent role injection — force student role
	const role = 'student';

	// Normalize email
	const normalizedEmail = email?.toLowerCase();

	// 1. Check if user already exists
	const userExists = await User.findOne({email: normalizedEmail});
	if (userExists) {
		return next(
			new ErrorResponse('User with this email already exists', 400),
		);
	}

	// 2. Create user
	const user = await User.create({
		name,
		email: normalizedEmail,
		password,
		role,
	});

	const token = generateToken(user);

	res.status(201).json({
		success: true,
		message: 'User registered successfully',
		token,
		data: {
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		},
	});
});

// ============================================================
// POST /api/auth/login
// Logs in a user and returns a JWT
// ============================================================
const loginUser = asyncHandler(async (req, res, next) => {
	const {email, password} = req.body || {}; // Added fallback just in case

	// 1. Validate request
	if (!email || !password) {
		return next(
			new ErrorResponse('Please provide email and password', 400),
		);
	}

	const normalizedEmail = email.toLowerCase();

	// 2. Find user
	const user = await User.findOne({email: normalizedEmail}).select(
		'+password',
	);
	if (!user) {
		return next(new ErrorResponse('Invalid credentials', 401));
	}

	// 3. Check if account is active
	if (!user.isActive) {
		return next(
			new ErrorResponse(
				'Account is inactive. Contact administrator.',
				403,
			),
		);
	}

	// 4. Verify password
	const isMatch = await user.matchPassword(password);
	if (!isMatch) {
		return next(new ErrorResponse('Invalid credentials', 401));
	}

	// 5. Check if password must be changed
	if (user.mustChangePassword) {
		return res.status(200).json({
			success: true,
			message: 'Password change required',
			mustChangePassword: true,
			token: generateToken(user), // 👈 Added token so they can access the update route
		});
	}

	// 6. Generate token
	const token = generateToken(user);

	res.status(200).json({
		success: true,
		message: 'Login successful',
		token,
		data: {
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		},
	});
});

// ============================================================
// PATCH /api/auth/update-password
// Allows user to change their password and clears the forced flag
// ============================================================
const updatePassword = asyncHandler(async (req, res, next) => {
	const {currentPassword, newPassword} = req.body || {};

	if (!currentPassword || !newPassword) {
		return next(
			new ErrorResponse('Please provide current and new password', 400),
		);
	}

	// 1. Find user and explicitly select the password field
	const user = await User.findById(req.user.id).select('+password');

	// 2. Verify current password is correct
	const isMatch = await user.matchPassword(currentPassword);
	if (!isMatch) {
		return next(new ErrorResponse('Incorrect current password', 401));
	}

	// 3. Update the password and remove the "must change" restriction
	user.password = newPassword;
	user.mustChangePassword = false;

	// 4. Save the user (Your User model's pre-save hook will automatically hash this!)
	await user.save();

	// 5. Generate a fresh token so they don't get logged out
	const token = generateToken(user);

	res.status(200).json({
		success: true,
		message: 'Password updated successfully',
		token,
		data: {
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
			mustChangePassword: user.mustChangePassword,
		},
	});
});

module.exports = {registerUser, loginUser, updatePassword};
