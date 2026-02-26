const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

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
const registerUser = async (req, res) => {
	try {
		const {name, email, password} = req.body;

		// 🚨 Prevent role injection — force student role
		const role = 'student';

		// Normalize email
		const normalizedEmail = email?.toLowerCase();

		// 1. Check if user already exists
		const userExists = await User.findOne({email: normalizedEmail});
		if (userExists) {
			return res.status(400).json({
				success: false,
				message: 'User with this email already exists',
			});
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
	} catch (error) {
		console.error('Registration Error:', error.message);
		res.status(500).json({
			success: false,
			message: 'Server error during registration',
		});
	}
};

// ============================================================
// POST /api/auth/login
// Logs in a user and returns a JWT
// ============================================================
const loginUser = async (req, res) => {
	try {
		const {email, password} = req.body;

		// 1. Validate request
		if (!email || !password) {
			return res.status(400).json({
				success: false,
				message: 'Please provide email and password',
			});
		}

		const normalizedEmail = email.toLowerCase();

		// 2. Find user
		const user = await User.findOne({email: normalizedEmail}).select(
			'+password',
		);
		if (!user) {
			return res
				.status(401)
				.json({success: false, message: 'Invalid credentials'});
		}

		// 3. Check if account is active
		if (!user.isActive) {
			return res.status(403).json({
				success: false,
				message: 'Account is inactive. Contact administrator.',
			});
		}

		// 4. Verify password
		const isMatch = await user.matchPassword(password);
		if (!isMatch) {
			return res
				.status(401)
				.json({success: false, message: 'Invalid credentials'});
		}

		// 5. Check if password must be changed
		if (user.mustChangePassword) {
			return res.status(200).json({
				success: true,
				message: 'Password change required',
				mustChangePassword: true,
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
	} catch (error) {
		console.error('Login Error:', error.message);
		res.status(500).json({
			success: false,
			message: 'Server error during login',
		});
	}
};

module.exports = {registerUser, loginUser};
