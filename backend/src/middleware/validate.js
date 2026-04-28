/**
 * middleware/validate.js
 * Usage:
 *   router.post('/', validate(createReadingSchema), handler);
 */

const { AppError } = require('../utils/AppError');

const validate = (schema) => (req, _res, next) => {
  const { error } = schema(req.body);
  if (error) return next(new AppError(error, 400));
  next();
};

module.exports = validate;
