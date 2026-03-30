const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');

const signAccessToken = user =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role?.name,
      permissions: user.role?.permissions?.map(permission => permission.name) || [],
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn }
  );

const buildRefreshTokenPayload = user => ({
  sub: user._id.toString(),
  tokenId: uuidv4(),
});

const signRefreshToken = payload =>
  jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn });

const verifyAccessToken = token => jwt.verify(token, env.jwtAccessSecret);

const verifyRefreshToken = token => jwt.verify(token, env.jwtRefreshSecret);

module.exports = {
  signAccessToken,
  buildRefreshTokenPayload,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};