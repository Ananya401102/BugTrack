const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const tokenMatch = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!tokenMatch) {
    return res.status(401).json({ message: 'Not authorized: token required' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({ message: 'Authentication service unavailable' });
  }

  let decoded;
  try {
    decoded = jwt.verify(tokenMatch[1], jwtSecret);
  } catch {
    return res.status(401).json({ message: 'Not authorized: invalid token' });
  }

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.id !== 'string' ||
    !decoded.id
  ) {
    return res.status(401).json({ message: 'Not authorized: invalid token' });
  }

  try {
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Not authorized: user not found' });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(401).json({ message: 'Not authorized: invalid token' });
    }

    return next(error);
  }
};

module.exports = { protect };