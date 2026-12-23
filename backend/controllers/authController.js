import User from '../models/User.js';
import Category from '../models/Category.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { ah } from '../utils/helpers.js';

const DEFAULT_CATEGORIES = [
  { name: 'Food', icon: 'utensils', color: '#ef4444' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#f59e0b' },
  { name: 'Transportation', icon: 'car', color: '#3b82f6' },
  { name: 'Bills', icon: 'file-text', color: '#8b5cf6' },
  { name: 'Entertainment', icon: 'film', color: '#ec4899' },
  { name: 'Healthcare', icon: 'activity', color: '#10b981' },
  { name: 'Education', icon: 'book-open', color: '#06b6d4' },
  { name: 'Travel', icon: 'map-pin', color: '#f97316' },
  { name: 'Other', icon: 'tag', color: '#6b7280' },
];

const formatUser = (u, token) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  profileImage: u.profileImage,
  currency: u.currency,
  createdAt: u.createdAt,
  ...(token && { token }),
});

export const registerUser = ah(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide all required fields (name, email, password)' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
  }
  if (confirmPassword && password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match' });
  }

  const normalizedEmail = email.toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(400).json({ success: false, message: 'An account with this email address already exists' });
  }

  const user = await User.create({ name, email: normalizedEmail, password });
  await Category.insertMany(DEFAULT_CATEGORIES.map((c) => ({ ...c, user: user._id, isDefault: true }))).catch((err) =>
    console.error('[Default Category Setup Error]:', err.message)
  );

  res.status(201).json({ success: true, message: 'Account registered successfully', data: formatUser(user, generateToken(user._id)) });
});

export const loginUser = ah(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password credentials' });
  }

  res.json({ success: true, message: 'Logged in successfully', data: formatUser(user, generateToken(user._id)) });
});

export const getUserProfile = ah(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: formatUser(user) });
});

export const updateUserProfile = ah(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (req.body.name) user.name = req.body.name;
  if (req.body.profileImage !== undefined) user.profileImage = req.body.profileImage;
  if (req.body.currency) user.currency = req.body.currency;

  res.json({ success: true, message: 'Profile updated successfully', data: formatUser(await user.save()) });
});

export const changeUserPassword = ah(async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Please provide current and new password' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
  }
  if (confirmNewPassword && newPassword !== confirmNewPassword) {
    return res.status(400).json({ success: false, message: 'New passwords do not match' });
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ success: false, message: 'Current password entered is incorrect' });
  }

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});
