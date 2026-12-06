import mongoose from 'mongoose';

// Utility: estimate reading time
function readingTime(content = '') {
  const wpm = 200;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wpm));
}

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
    },
    coverImage: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Technology',
        'Programming',
        'Design',
        'Business',
        'Science',
        'Health',
        'Travel',
        'Food',
        'Lifestyle',
        'Education',
        'Other',
      ],
    },
    tags: {
      type: [String],
      default: [],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    views: {
      type: Number,
      default: 0,
    },
    readingTime: {
      type: Number,
      default: 1,
    },
    publishedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Auto-generate slug before saving
blogSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = generateSlug(this.title) + '-' + Date.now();
  }
  if (this.isModified('content') || this.isNew) {
    this.readingTime = readingTime(this.content);
  }
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 80);
}

// Indexes for search and filtering
blogSchema.index({ status: 1, createdAt: -1 });
blogSchema.index({ author: 1, status: 1 });
blogSchema.index({ category: 1, status: 1 });
blogSchema.index({ title: 'text', description: 'text', tags: 'text' });

blogSchema.set('toJSON', { virtuals: true, versionKey: false });

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
