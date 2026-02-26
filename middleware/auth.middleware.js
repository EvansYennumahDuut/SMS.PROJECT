const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

// ============================================================
// 🛡️ PROTECT MIDDLEWARE (Your exact code!)
// Verifies JWT and attaches authenticated user to request
// ============================================================
const protect = async (req, res, next) => {
	let token;

	// 1️⃣ Check for Authorization header
	if (
		req.headers.authorization &&
		req.headers.authorization.startsWith('Bearer')
	) {
		try {
			// 2️⃣ Extract token
			token = req.headers.authorization.split(' ')[1];

			// 3️⃣ Verify token
			const decoded = jwt.verify(token, process.env.JWT_SECRET);

			// 4️⃣ Find user from DB (exclude password)
			const user = await User.findById(decoded.id).select('-password');

			if (!user) {
				return res
					.status(401)
					.json({success: false, message: 'User not found'});
			}

			// 5️⃣ Check if account is active
			if (!user.isActive) {
				return res
					.status(403)
					.json({
						success: false,
						message: 'Account is inactive. Contact administrator.',
					});
			}

			// 6️⃣ Attach user to request
			req.user = user;

			next();
		} catch (error) {
			return res
				.status(401)
				.json({
					success: false,
					message: 'Not authorized. Invalid or expired token.',
				});
		}
	}

	// If no token provided
	if (!token) {
		return res
			.status(401)
			.json({
				success: false,
				message: 'Not authorized. No token provided.',
			});
	}
};

// ============================================================
// 🛂 AUTHORIZE MIDDLEWARE
// Checks if the user's role is permitted to use this route
// ============================================================
const authorize = (...roles) => {
	return (req, res, next) => {
		// If the logged-in user's role is NOT in the allowed list, reject them
		if (!roles.includes(req.user.role)) {
			return res.status(403).json({
				success: false,
				message: `User role '${req.user.role}' is not authorized to access this route.`,
			});
		}
		next();
	};
};

module.exports = {protect, authorize};
