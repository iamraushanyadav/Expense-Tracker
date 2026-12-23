import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '365d' });

export const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
  try {
    const { id } = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists. Authorization failed.' });
    }
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed or expired' });
  }
};
