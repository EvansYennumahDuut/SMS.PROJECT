// ============================================================
// IMPORTS
// ============================================================
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const ErrorResponse = require('../utils/errorResponse'); // 👈 Imported utility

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
		return next(
			new ErrorResponse('Not authorized. No token provided.', 401),
		);
	}

	// ------------------------------------------------------------
	// STEP 3: Extract Token Safely
	// ------------------------------------------------------------
	const token = authHeader.split(' ')[1];

	if (!token) {
		return next(new ErrorResponse('Malformed authorization header.', 401));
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
			return next(new ErrorResponse('User no longer exists.', 401));
		}

		if (!user.isActive) {
			return next(
				new ErrorResponse('Account is inactive or suspended.', 403),
			);
		}

		// --------------------------------------------------------
		// STEP 6: Attach Authenticated User
		// --------------------------------------------------------
		// This securely passes the user (and their institution ID)
		// down to all your controllers!
		req.user = user;

		return next();
	} catch (error) {
		// --------------------------------------------------------
		// STEP 7: Catch JWT Errors (Expired or Invalid Signature)
		// --------------------------------------------------------
		return next(
			new ErrorResponse('Not authorized. Invalid or expired token.', 401),
		);
	}
};

module.exports = protect;
