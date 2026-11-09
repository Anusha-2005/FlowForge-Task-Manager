const AppError = require('../utils/AppError');

/**
 * Validates request payload against a schema specification.
 * Returns 400 Bad Request with field-specific errors if validation fails.
 *
 * @param {Object} schema - Key-value pair of field names and validation rules
 * @param {'body'|'params'|'query'} source - Target property on req object
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const data = req[source] || {};
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];
      const isPresent = value !== undefined && value !== null && value !== '';

      // Check required
      if (rules.required && !isPresent) {
        errors.push({ field, message: rules.message || `${field} is required.` });
        continue;
      }

      if (!isPresent) continue; // Optional field not provided, skip further checks

      // Check type
      if (rules.type === 'string' && typeof value !== 'string') {
        errors.push({ field, message: `${field} must be a string.` });
      }

      if (rules.type === 'number' && isNaN(Number(value))) {
        errors.push({ field, message: `${field} must be a valid number.` });
      }

      if (rules.type === 'array' && !Array.isArray(value)) {
        errors.push({ field, message: `${field} must be an array.` });
      }

      if (rules.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(value))) {
          errors.push({ field, message: `${field} must be a valid email address.` });
        }
      }

      if (rules.type === 'date') {
        const parsed = new Date(value);
        if (isNaN(parsed.getTime())) {
          errors.push({ field, message: `${field} must be a valid date.` });
        }
      }

      // Check enum
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push({
          field,
          message: `${field} must be one of: ${rules.enum.join(', ')}.`
        });
      }

      // Check minLength
      if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
        errors.push({
          field,
          message: `${field} must be at least ${rules.minLength} characters long.`
        });
      }

      // Check maxLength
      if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
        errors.push({
          field,
          message: `${field} cannot exceed ${rules.maxLength} characters.`
        });
      }

      // Check min numeric value
      if (rules.min !== undefined && Number(value) < rules.min) {
        errors.push({
          field,
          message: `${field} must be at least ${rules.min}.`
        });
      }

      // Check max numeric value
      if (rules.max !== undefined && Number(value) > rules.max) {
        errors.push({
          field,
          message: `${field} cannot exceed ${rules.max}.`
        });
      }
    }

    if (errors.length > 0) {
      const summaryMessage = errors.map(e => e.message).join(' ');
      return next(new AppError(summaryMessage, 400, errors));
    }

    next();
  };
}

module.exports = {
  validate,
  validateBody: (schema) => validate(schema, 'body'),
  validateParams: (schema) => validate(schema, 'params'),
  validateQuery: (schema) => validate(schema, 'query')
};

