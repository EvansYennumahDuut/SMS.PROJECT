// ============================================================
// IMPORTS
// ============================================================
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

// ============================================================
// 🛡️ PROTECT MIDDLEWARE
// Purpose:
//  - Validate JWT token
//  - Confirm user exists & is active
//  - Attach authenticated user to request
// ============================================================

const protect = async (req, res, next) => {
	// ------------------------------------------------------------
	// STEP 1: Extract Authorization Header
	// ------------------------------------------------------------
	const authHeader = req.headers.authorization;

	// ------------------------------------------------------------
	// STEP 2: Guard Clause — Fail Fast
	// ------------------------------------------------------------
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return res.status(401).json({
			success: false,
			message: 'Not authorized. No token provided.',
		});
	}

	// ------------------------------------------------------------
	// STEP 3: Extract Token Safely
	// ------------------------------------------------------------
	const token = authHeader.split(' ')[1];

	if (!token) {
		return res.status(401).json({
			success: false,
			message: 'Malformed authorization header.',
		});
	}

	try {
		// --------------------------------------------------------
		// STEP 4: Verify JWT
		// --------------------------------------------------------
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		// --------------------------------------------------------
		// STEP 5: Retrieve User (Exclude password)
		// --------------------------------------------------------
		const user = await User.findById(decoded.id).select('-password');

		if (!user) {
			return res.status(401).json({
				success: false,
				message: 'User no longer exists.',
			});
		}

		if (!user.isActive) {
			return res.status(403).json({
				success: false,
				message: 'Account is inactive.',
			});
		}

		// --------------------------------------------------------
		// STEP 6: Attach Authenticated User
		// --------------------------------------------------------
		req.user = user;

		return next();
	} catch (error) {
		return res.status(401).json({
			success: false,
			message: 'Not authorized. Invalid or expired token.',
		});
	}
};

module.exports = protect;
