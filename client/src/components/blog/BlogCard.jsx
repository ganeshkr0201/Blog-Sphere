import { Link } from 'react-router-dom';
import { Clock, Eye, Calendar } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const categoryColors = {
  Technology: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  Programming: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  Design: 'bg-pink-50 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
  Business: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  Science: 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  Health: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  Travel: 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  Food: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  Lifestyle: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  Education: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  Other: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

const DEFAULT_COVER = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&q=80';

const BlogCard = ({ blog, featured = false }) => {
  if (!blog) return null;

  const { slug, title, description, coverImage, category, author, createdAt, readingTime, views } = blog;
  const cover = coverImage || DEFAULT_COVER;
  const avatarSrc = author?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${author?.name}`;

  return (
    <article
      className={`card overflow-hidden group transition-all duration-300 hover:shadow-lg hover:shadow-slate-200/60 dark:hover:shadow-slate-900/60 hover:-translate-y-0.5 ${
        featured ? 'md:flex' : ''
      }`}
    >
      {/* Cover image */}
      <Link
        to={`/blog/${slug}`}
        className={`block overflow-hidden ${featured ? 'md:w-2/5 md:h-auto h-56' : 'h-48'}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={cover}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => { e.target.src = DEFAULT_COVER; }}
        />
      </Link>

      {/* Content */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        {/* Category */}
        <span className={`badge ${categoryColors[category] || categoryColors.Other} self-start`}>
          {category}
        </span>

        {/* Title */}
        <Link to={`/blog/${slug}`}>
          <h2 className={`font-display font-bold leading-snug text-slate-900 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-2 ${featured ? 'text-xl' : 'text-lg'}`}>
            {title}
          </h2>
        </Link>

        {/* Description */}
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{description}</p>

        {/* Meta */}
        <div className="flex items-center gap-3 mt-auto pt-2 border-t border-slate-100 dark:border-slate-700">
          {/* Author avatar */}
          <Link to={`/author/${author?._id}`} className="shrink-0">
            <img
              src={avatarSrc}
              alt={author?.name}
              className="h-7 w-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <Link
              to={`/author/${author?._id}`}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-primary-600 transition-colors truncate block"
            >
              {author?.name}
            </Link>
            <div className="flex items-center gap-2.5 text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(createdAt)}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {readingTime} min
              </span>
              {views > 0 && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {views.toLocaleString()}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
