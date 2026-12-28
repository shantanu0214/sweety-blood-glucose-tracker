const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/userModel');
const AppError = require('../utils/errors');

// Compared when the email is unknown, so both login failures take similar time
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', env.bcryptRounds);

const signToken = (userId) => jwt.sign({}, env.jwtSecret, {
  algorithm: 'HS256', expiresIn: env.jwtExpiresIn, subject: String(userId),
});

exports.register = async (req, res) => {
  const { name, email, password } = req.valid.body;
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json({ user });
};

exports.login = async (req, res) => {
  const { email, password } = req.valid.body;
  const found = await User.findByEmailWithHash(email);
  const matches = await bcrypt.compare(password, found?.password_hash ?? DUMMY_HASH);
  if (!found || !matches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }
  const { password_hash, ...user } = found;
  res.json({ token: signToken(user.id), user });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Account not found');
  res.json({ user });
};
