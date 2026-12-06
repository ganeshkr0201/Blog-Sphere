import { body } from 'express-validator';

const categories = [
  'Technology', 'Programming', 'Design', 'Business', 'Science',
  'Health', 'Travel', 'Food', 'Lifestyle', 'Education', 'Other',
];

export const createBlogValidator = [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3–200 characters'),
  body('description').trim().isLength({ min: 10, max: 500 }).withMessage('Description must be 10–500 characters'),
  body('content').trim().isLength({ min: 20 }).withMessage('Content must be at least 20 characters'),
  body('category').isIn(categories).withMessage('Invalid category'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Status must be draft or published'),
];

export const updateBlogValidator = [
  body('title').optional().trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3–200 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 500 }).withMessage('Description must be 10–500 characters'),
  body('content').optional().trim().isLength({ min: 20 }).withMessage('Content must be at least 20 characters'),
  body('category').optional().isIn(categories).withMessage('Invalid category'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Status must be draft or published'),
];
