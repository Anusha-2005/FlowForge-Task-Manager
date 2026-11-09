const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const JWT_SECRET = process.env.JWT_SECRET || 'jira_clone_secret';

/**
 * Authentication middleware to verify JWT token.
 * Populates req.user with decoded token payload ({ id, email }).
 */
function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(new AppError('Access token required. Please sign in.', 401));
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Your session has expired. Please log in again.', 401));
      }
      return next(new AppError('Invalid authentication token.', 403));
    }
    req.user = user;
    next();
  });
}

/**
 * Authorization middleware generator for role-based or condition-based guards.
 * @param {Array<string>} roles - Allowed roles, e.g. ['admin', 'member']
 */
function authorize(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required before authorization.', 401));
    }

    if (roles.length > 0 && (!req.user.role || !roles.includes(req.user.role))) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize,
  JWT_SECRET
};

