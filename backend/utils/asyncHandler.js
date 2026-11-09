/**
 * Higher-order function to catch async errors and forward them to the next() error handler.
 * Eliminates repetitive try-catch blocks across controllers.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;

