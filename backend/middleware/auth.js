const AppError = require('../utils/AppError');

let jwt;
try {
  jwt = require('jsonwebtoken');
} catch {
  // Native fallback for testing and development environments where node_modules is not yet installed
  const crypto = require('crypto');
  jwt = {
    sign: (payload, secret, options = {}) => {
      const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
      let exp;
      if (options.expiresIn) {
        if (typeof options.expiresIn === 'string' && options.expiresIn.endsWith('s')) {
          exp = Math.floor(Date.now() / 1000) + parseInt(options.expiresIn, 10);
        } else if (typeof options.expiresIn === 'string' && options.expiresIn.endsWith('h')) {
          exp = Math.floor(Date.now() / 1000) + parseInt(options.expiresIn, 10) * 3600;
        } else {
          exp = Math.floor(Date.now() / 1000) + (7 * 24 * 3600);
        }
      } else {
        exp = Math.floor(Date.now() / 1000) + (7 * 24 * 3600);
      }

      const fullPayload = { ...payload, exp };
      const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
      const signature = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
      return `${header}.${body}.${signature}`;
    },
    verify: (token, secret, callback) => {
      try {
        const parts = token.split('.');
        if (parts.length !== 3) {
          return callback(new Error('Invalid token structure'));
        }
        const [headerB64, bodyB64, signature] = parts;
        const expectedSig = crypto.createHmac('sha256', secret).update(`${headerB64}.${bodyB64}`).digest('base64url');
        if (signature !== expectedSig) {
          return callback(new Error('Invalid token signature'));
        }
        const payload = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8'));
        if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
          const expErr = new Error('jwt expired');
          expErr.name = 'TokenExpiredError';
          return callback(expErr);
        }
        return callback(null, payload);
      } catch (err) {
        return callback(err);
      }
    }
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'flowforge_jwt_super_secret_key_change_in_production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'jira_clone_secret')) {
  console.warn('SECURITY WARNING: Using default JWT_SECRET in production. Set a strong JWT_SECRET environment variable.');
}

/**
 * Authentication middleware to verify JWT token.
 * Populates req.user with decoded token payload ({ id, email, role }).
 */
function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return next(new AppError('Access token required. Please sign in.', 401));
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return next(new AppError('Malformed authorization header. Format must be: Bearer <token>', 401));
  }

  const token = parts[1];

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Your session has expired. Please log in again.', 401));
      }
      return next(new AppError('Invalid authentication token.', 401));
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: (decoded.role || 'MEMBER').toUpperCase()
    };
    next();
  });
}

/**
 * Authorization middleware generator for role-based access control (RBAC).
 * @param {Array<string>} roles - Allowed roles (e.g. ['ADMIN', 'MEMBER'])
 */
function authorize(roles = []) {
  const normalizedRoles = roles.map(r => r.toUpperCase());

  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required before authorization.', 401));
    }

    if (normalizedRoles.length > 0 && (!req.user.role || !normalizedRoles.includes(req.user.role))) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  jwt
};
