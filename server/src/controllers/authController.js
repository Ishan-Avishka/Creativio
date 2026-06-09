import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

export const register = async (request, response, next) => {
  try {
    const { username, password } = request.body;

    if (!username || !password) {
      return response.status(400).json({ message: 'Username and password are required' });
    }

    if (username.length < 2 || username.length > 30) {
      return response.status(400).json({ message: 'Username must be 2-30 characters' });
    }

    if (password.length < 6) {
      return response.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      return response.status(409).json({ message: 'Username is already taken' });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      username: username.toLowerCase().trim(),
      passwordHash,
    });

    const token = generateToken(user._id);

    response.status(201).json({
      token,
      user: { id: user._id, username: user.username },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (request, response, next) => {
  try {
    const { username, password } = request.body;

    if (!username || !password) {
      return response.status(400).json({ message: 'Username and password are required' });
    }

    const user = await User.findOne({ username: username.toLowerCase().trim() });
    if (!user) {
      return response.status(401).json({ message: 'Invalid username or password' });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      return response.status(401).json({ message: 'Invalid username or password' });
    }

    const token = generateToken(user._id);

    response.json({
      token,
      user: { id: user._id, username: user.username },
    });
  } catch (error) {
    next(error);
  }
};

export const verify = async (request, response, next) => {
  try {
    const user = await User.findById(request.userId).select('username');
    if (!user) {
      return response.status(401).json({ message: 'User not found' });
    }
    response.json({ user: { id: user._id, username: user.username } });
  } catch (error) {
    next(error);
  }
};
