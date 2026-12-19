const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_EXPIRATION = '7d';

const createToken = (userId) =>
  jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_EXPIRATION,
  });

const getSafeUser = (user) => {
  const userDetails = user.toObject();
  delete userDetails.password;
  return userDetails;
};

const sendServerError = (res, error, action) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  console.error(`${action} failed (${error.name || 'Error'})`);
  return res.status(500).json({ message: 'An internal error occurred' });
};

const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ message: 'A valid email address is required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Authentication service unavailable' });
  }

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
    });
    const token = createToken(user._id);

    await user.save();

    return res.status(201).json({
      message: 'User registered successfully',
      user: getSafeUser(user),
      token,
    });
  } catch (error) {
    return sendServerError(res, error, 'Registration');
  }
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ message: 'A valid email address is required' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Authentication service unavailable' });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.status(200).json({
      message: 'Login successful',
      user: getSafeUser(user),
      token: createToken(user._id),
    });
  } catch (error) {
    return sendServerError(res, error, 'Login');
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const user = req.user.toObject();
    delete user.password;

    return res.status(200).json({
      message: 'Current user retrieved successfully',
      user,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login, getCurrentUser };