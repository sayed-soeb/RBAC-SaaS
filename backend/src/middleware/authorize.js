const ApiError = require('../utils/apiError');

const authorize = (...requiredPermissions) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (!requiredPermissions.length) {
    return next();
  }

  const hasPermission = requiredPermissions.some(permission =>
    req.user.permissionNames.includes(permission)
  );

  if (!hasPermission) {
    return next(new ApiError(403, 'You do not have permission to perform this action'));
  }

  return next();
};

module.exports = authorize;