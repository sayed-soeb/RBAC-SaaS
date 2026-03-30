const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { verifyAccessToken } = require('../utils/token');

const authMiddleware = async (req, _res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required'));
  }

  try {
    const token = authorization.replace('Bearer ', '').trim();
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub)
      .populate({ path: 'role', populate: { path: 'permissions' } })
      .lean();

    if (!user || !user.isActive) {
      return next(new ApiError(401, 'User account is inactive or missing'));
    }

    req.user = {
      ...user,
      permissionNames: user.role?.permissions?.map(permission => permission.name) || [],
    };

    return next();
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
};

module.exports = authMiddleware;