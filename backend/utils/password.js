const crypto = require('crypto');

// Optional bcryptjs support if installed in production/container
let bcrypt = null;
try {
  bcrypt = require('bcryptjs');
} catch {
  // Use native crypto.scrypt if bcryptjs is not present in local node_modules
}

/**
 * Hashes a plaintext password using bcrypt (if installed) or native crypto.scrypt.
 * @param {string} password - Plaintext password to hash
 * @returns {Promise<string>} Hashed password string
 */
async function hashPassword(password) {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  if (bcrypt) {
    return bcrypt.hash(password, 10);
  }

  // Cryptographic scrypt KDF with random 16-byte salt
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `scrypt:${salt}:${derivedKey.toString('hex')}`;
}

/**
 * Compares a candidate plaintext password against a stored hash or plaintext password.
 * Supports bcrypt, native scrypt, and legacy plaintext fallback for smooth migration.
 *
 * @param {string} password - Candidate plaintext password
 * @param {string} storedHash - Stored hash from database
 * @returns {Promise<boolean>} True if matching, false otherwise
 */
async function comparePassword(password, storedHash) {
  if (!password || !storedHash || typeof password !== 'string' || typeof storedHash !== 'string') {
    return false;
  }

  // 1. Bcrypt hash format ($2a$, $2b$, $2y$)
  if (/^\$2[aby]\$/.test(storedHash)) {
    if (bcrypt) {
      return bcrypt.compare(password, storedHash);
    }
    // If bcrypt hash exists but bcryptjs is not installed
    return false;
  }

  // 2. Scrypt hash format: scrypt:<salt>:<derivedKeyHex> or $scrypt$<salt>$<derivedKeyHex>
  if (storedHash.startsWith('scrypt:')) {
    const parts = storedHash.split(':');
    if (parts.length === 3) {
      const salt = parts[1];
      const keyHex = parts[2];
      const keyBuffer = Buffer.from(keyHex, 'hex');
      const testBuffer = crypto.scryptSync(password, salt, 64);
      return crypto.timingSafeEqual(keyBuffer, testBuffer);
    }
  }

  if (storedHash.startsWith('$scrypt$')) {
    const parts = storedHash.split('$');
    // ['', 'scrypt', salt, hash]
    if (parts.length === 4) {
      const salt = parts[2];
      const keyHex = parts[3];
      const keyBuffer = Buffer.from(keyHex, 'hex');
      const testBuffer = crypto.scryptSync(password, salt, 64);
      return crypto.timingSafeEqual(keyBuffer, testBuffer);
    }
  }

  // 3. Argon2 format stub (if future migration to argon2)
  if (storedHash.startsWith('$argon2')) {
    try {
      const argon2 = require('argon2');
      return argon2.verify(storedHash, password);
    } catch {
      return false;
    }
  }

  // 4. Legacy plain text comparison (fallback during migration)
  // Constant-time check where possible to avoid side-channel timing leaks
  if (password.length === storedHash.length) {
    try {
      return crypto.timingSafeEqual(Buffer.from(password), Buffer.from(storedHash));
    } catch {
      return password === storedHash;
    }
  }

  return false;
}

module.exports = {
  hashPassword,
  comparePassword
};

