// ============================================================
// 🛂 AUTHORIZE MIDDLEWARE
// Purpose:
//  - Restrict access based on user roles
//  - Must be used AFTER protect middleware
//  - Supports single or multiple roles
// ============================================================

const authorize = (...allowedRoles) => {
	return (req, res, next) => {
		// --------------------------------------------------------
		// STEP 1: Ensure user is authenticated
		// --------------------------------------------------------
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: 'Not authenticated.',
			});
		}

		// --------------------------------------------------------
		// STEP 2: If no roles specified, allow access
		// (Makes middleware flexible for future usage)
		// --------------------------------------------------------
		if (!allowedRoles || allowedRoles.length === 0) {
			return next();
		}

		// --------------------------------------------------------
		// STEP 3: Normalize role comparison (defensive coding)
		// --------------------------------------------------------
		const userRole = req.user.role?.toLowerCase();

		if (!allowedRoles.map((r) => r.toLowerCase()).includes(userRole)) {
			return res.status(403).json({
				success: false,
				message: `Role '${req.user.role}' is not authorized.`,
			});
		}

		// --------------------------------------------------------
		// STEP 4: Grant access
		// --------------------------------------------------------
		return next();
	};
};

module.exports = authorize;
