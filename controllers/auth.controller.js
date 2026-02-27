const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../middleware/asyncHandler.middleware');
const ErrorResponse = require('../utils/errorResponse');

// ============================================================
// HELPER: Generate JWT
// ============================================================

const generateToken = (user) => {
	return jwt.sign(
		{
			id: user._id,
			role: user.role,
		},
		process.env.JWT_SECRET,
		{
			expiresIn: process.env.JWT_EXPIRE,
		},
	);
};

// ============================================================
// HELPER: Standard Auth Response
// ============================================================

const sendAuthResponse = (user, statusCode, res, message, extra = {}) => {
	const token = generateToken(user);

	res.status(statusCode).json({
		success: true,
		message,
		token,
		data: {
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
			admissionStatus: user.admissionStatus,
			...extra,
		},
	});
};

// ============================================================
// REGISTER
// ============================================================

const registerUser = asyncHandler(async (req, res, next) => {
	const { name, email, password } = req.validated.body;

	const role = 'student';

	const user = await User.create({
		name,
		email,
		password,
		role,
	}).catch((err) => {
		// Handle duplicate email error cleanly
		if (err.code === 11000) {
			throw new ErrorResponse('User with this email already exists', 400);
		}
		throw err;
	});

	sendAuthResponse(user, 201, res, 'User registered successfully');
});

// ============================================================
// LOGIN
// ============================================================

const loginUser = asyncHandler(async (req, res, next) => {
	const {email, password} = req.validated.body;

	const user = await User.findOne({email}).select('+password');

	if (!user) {
		return next(new ErrorResponse('Invalid credentials', 401));
	}

	if (!user.isActive) {
		return next(
			new ErrorResponse(
				'Account is inactive. Contact administrator.',
				403,
			),
		);
	}

	const isMatch = await user.matchPassword(password);
	if (!isMatch) {
		return next(new ErrorResponse('Invalid credentials', 401));
	}

	if (user.mustChangePassword) {
		return sendAuthResponse(user, 200, res, 'Password change required', {
			mustChangePassword: true,
		});
	}

	sendAuthResponse(user, 200, res, 'Login successful');
});

// ============================================================
// UPDATE PASSWORD
// ============================================================

const updatePassword = asyncHandler(async (req, res, next) => {
	const {currentPassword, newPassword} = req.validated.body;

	const user = await User.findById(req.user.id).select('+password');

	if (!user) {
		return next(new ErrorResponse('User not found', 404));
	}

	const isMatch = await user.matchPassword(currentPassword);
	if (!isMatch) {
		return next(new ErrorResponse('Incorrect current password', 401));
	}

	user.password = newPassword;
	user.mustChangePassword = false;

	await user.save();

	sendAuthResponse(user, 200, res, 'Password updated successfully', {
		mustChangePassword: false,
	});
});

module.exports = {registerUser, loginUser, updatePassword};
