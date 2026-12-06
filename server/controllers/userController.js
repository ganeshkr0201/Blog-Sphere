import User from '../models/User.js';
import Blog from '../models/Blog.js';
import mongoose from 'mongoose';

// GET /api/users/:id – public profile
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const publishedBlogs = await Blog.find({ author: id, status: 'published' })
      .sort({ createdAt: -1 })
      .select('title slug description coverImage category views readingTime createdAt');

    res.status(200).json({ user, blogs: publishedBlogs });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/profile – protected, updates own profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};
