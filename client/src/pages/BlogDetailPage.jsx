import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Clock, Calendar, ArrowLeft, Eye, Tag } from 'lucide-react';
import { blogsAPI } from '../services/api';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate } from '../utils/formatDate';

const DEFAULT_COVER = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80';

const BlogDetailPage = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    blogsAPI
      .getBySlug(slug)
      .then((res) => {
        setBlog(res.data.blog);
        setRelated(res.data.related || []);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Blog not found.');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-xl font-semibold text-slate-700 dark:text-slate-200">{error}</p>
        <Link to="/explore" className="btn-primary">Back to Explore</Link>
      </div>
    );
  }

  if (!blog) return null;

  const { title, content, coverImage, category, author, createdAt, readingTime, views, description, tags } = blog;

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950">
      {/* Back link */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium">
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>

      {/* Cover image */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="rounded-2xl overflow-hidden aspect-[2/1]">
          <img
            src={coverImage || DEFAULT_COVER}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = DEFAULT_COVER; }}
          />
        </div>
      </div>

      {/* Article header */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category */}
        <Link
          to={`/explore?category=${category}`}
          className="inline-block badge bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 mb-4 hover:bg-primary-100 transition-colors"
        >
          {category}
        </Link>

        {/* Title */}
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight mb-4">
          {title}
        </h1>

        {/* Description */}
        <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {description}
        </p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pb-6 border-b border-slate-200 dark:border-slate-700">
          {/* Author */}
          <Link to={`/author/${author?._id}`} className="flex items-center gap-2.5 group">
            <img
              src={author?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${author?.name}`}
              alt={author?.name}
              className="h-9 w-9 rounded-full object-cover border-2 border-primary-100"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 transition-colors">
                {author?.name}
              </p>
              {author?.bio && <p className="text-xs text-slate-400 line-clamp-1">{author.bio}</p>}
            </div>
          </Link>

          <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {readingTime} min read
            </span>
            {views > 0 && (
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                {views.toLocaleString()} views
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="mt-8 prose prose-slate dark:prose-invert prose-lg max-w-none
          prose-headings:font-display prose-headings:font-bold
          prose-a:text-primary-600 dark:prose-a:text-primary-400 prose-a:no-underline hover:prose-a:underline
          prose-code:text-slate-800 dark:prose-code:text-slate-200
          prose-pre:bg-slate-900 dark:prose-pre:bg-slate-950
          prose-img:rounded-xl"
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>

        {/* Tags */}
        {tags?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
            <Tag className="h-4 w-4 text-slate-400" />
            {tags.map((tag) => (
              <Link
                key={tag}
                to={`/explore?q=${tag}`}
                className="badge bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary-50 hover:text-primary-700 dark:hover:bg-primary-900/20 dark:hover:text-primary-300 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Author card */}
        <div className="mt-10 card p-6">
          <div className="flex items-start gap-4">
            <Link to={`/author/${author?._id}`}>
              <img
                src={author?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${author?.name}`}
                alt={author?.name}
                className="h-14 w-14 rounded-full object-cover border-2 border-primary-100"
              />
            </Link>
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Written by</p>
              <Link
                to={`/author/${author?._id}`}
                className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary-600 transition-colors"
              >
                {author?.name}
              </Link>
              {author?.bio && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{author.bio}</p>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200 dark:border-slate-700">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">More in {category}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((r) => <BlogCard key={r._id} blog={r} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogDetailPage;
