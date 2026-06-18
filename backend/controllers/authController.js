const { body } = require('express-validator');
const User = require('../models/User');
const { signToken, setTokenCookie } = require('../middleware/authMiddleware');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').trim().isLength({ min: 8 }).withMessage('Phone number is required'),
  body('password').isStrongPassword({ minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 }).withMessage('Password must be strong')
];

const loginRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  addresses: user.addresses,
  wishlist: user.wishlist,
  notifications: user.notifications
});

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, phone, password });
    const token = signToken(user._id);
    setTokenCookie(res, token);
    res.status(201).json({ user: publicUser(user), token });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password, remember } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Invalid credentials' });
    if (user.isBlocked) return res.status(403).json({ message: 'Account is blocked' });

    const token = signToken(user._id);
    setTokenCookie(res, token, Boolean(remember));
    res.json({ user: publicUser(user), token });
  } catch (error) {
    next(error);
  }
};

const logout = (_req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
};

const profile = (req, res) => {
  res.json({ user: publicUser(req.user) });
};

const updateProfile = async (req, res, next) => {
  try {
    const updates = ['name', 'phone', 'addresses'].reduce((acc, key) => {
      if (req.body[key] !== undefined) acc[key] = req.body[key];
      return acc;
    }, {});
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword))) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = req.body.newPassword;
    await user.save();
    res.json({ message: 'Password changed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerRules, loginRules, register, login, logout, profile, updateProfile, changePassword };
