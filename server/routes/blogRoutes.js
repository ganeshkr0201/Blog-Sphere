import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getBlogsByUser,
} from '../controllers/blogController.js';
import { protect } from '../middleware/auth.js';
import { createBlogValidator, updateBlogValidator } from '../validators/blogValidators.js';
import validate from '../utils/validate.js';

const router = Router();

// IMPORTANT: static/user routes BEFORE /:slug
router.get('/user/my-blogs', protect, getMyBlogs);
router.get('/user/:userId', getBlogsByUser);

router.get('/', getBlogs);
router.get('/:slug', getBlogBySlug);
router.post('/', protect, createBlogValidator, validate, createBlog);
router.put('/:id', protect, updateBlogValidator, validate, updateBlog);
router.delete('/:id', protect, deleteBlog);

export default router;
