const ApiError = require('../utils/apiError');

const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

const errorHandler = (error, _req, res, _next) => {
  const statusCode = error.statusCode || 500;
  const isValidationError = error.name === 'ValidationError';

  res.status(isValidationError ? 400 : statusCode).json({
    message: isValidationError ? 'Validation failed' : error.message || 'Internal server error',
    details: error.details || (isValidationError ? error.errors : null),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};