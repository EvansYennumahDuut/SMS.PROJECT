// ============================================================
// ♻️ ASYNC HANDLER
// Purpose:
//  - Wrap async controllers
//  - Automatically forward errors to global error handler
// ============================================================

const asyncHandler = (fn) => {
	return (req, res, next) => {
		Promise.resolve(fn(req, res, next)).catch(next);
	};
};

module.exports = asyncHandler;
