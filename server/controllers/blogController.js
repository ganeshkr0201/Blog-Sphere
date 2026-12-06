import Blog from '../models/Blog.js';
import mongoose from 'mongoose';

const DEFAULT_PAGE_SIZE = 9;

// GET /api/blogs  – public, paginated, searchable, filterable
export const getBlogs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = DEFAULT_PAGE_SIZE,
      search,
      category,
      sort = 'newest',
      status = 'published',
    } = req.query;

    const query = { status };

    if (search) {
      query.$text = { $search: search };
    }
    if (category) {
      query.category = category;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { views: -1 },
    };
    const sortOrder = sortOptions[sort] || sortOptions.newest;

    const pageNum = Math.max(1, parseInt(page));
    const pageSize = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * pageSize;

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .sort(sortOrder)
        .skip(skip)
        .limit(pageSize)
        .populate('author', 'name avatar bio'),
      Blog.countDocuments(query),
    ]);

    res.status(200).json({
      blogs,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs/:slug  – public, increment views
export const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name avatar bio');

    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    // Related posts – same category, exclude current
    const related = await Blog.find({
      _id: { $ne: blog._id },
      category: blog.category,
      status: 'published',
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .populate('author', 'name avatar');

    res.status(200).json({ blog, related });
  } catch (err) {
    next(err);
  }
};

// POST /api/blogs  – protected
export const createBlog = async (req, res, next) => {
  try {
    const { title, description, content, coverImage, category, tags, status } = req.body;

    const blog = await Blog.create({
      title,
      description,
      content,
      coverImage,
      category,
      tags: tags || [],
      author: req.user._id,
      status: status || 'draft',
    });

    await blog.populate('author', 'name avatar');
    res.status(201).json({ blog });
  } catch (err) {
    next(err);
  }
};

// PUT /api/blogs/:id  – protected, owner only
export const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to edit this blog.' });
    }

    const fields = ['title', 'description', 'content', 'coverImage', 'category', 'tags', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) blog[f] = req.body[f];
    });

    await blog.save();
    await blog.populate('author', 'name avatar');
    res.status(200).json({ blog });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/blogs/:id  – protected, owner only
export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to delete this blog.' });
    }

    await blog.deleteOne();
    res.status(200).json({ message: 'Blog deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs/user/my-blogs  – protected, all statuses
export const getMyBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;

    const query = { author: req.user._id };
    if (status) query.status = status;
    if (search) query.$text = { $search: search };

    const pageNum = Math.max(1, parseInt(page));
    const pageSize = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * pageSize;

    const [blogs, total, totalBlogs, totalPublished, totalDrafts] = await Promise.all([
      Blog.find(query).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
      Blog.countDocuments(query),
      Blog.countDocuments({ author: req.user._id }),
      Blog.countDocuments({ author: req.user._id, status: 'published' }),
      Blog.countDocuments({ author: req.user._id, status: 'draft' }),
    ]);

    res.status(200).json({
      blogs,
      stats: { totalBlogs, totalPublished, totalDrafts },
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs/user/:userId  – public, published only
export const getBlogsByUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    const blogs = await Blog.find({ author: userId, status: 'published' })
      .sort({ createdAt: -1 })
      .populate('author', 'name avatar');

    res.status(200).json({ blogs });
  } catch (err) {
    next(err);
  }
};
