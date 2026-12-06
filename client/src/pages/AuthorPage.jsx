import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, BookOpen, ArrowLeft } from 'lucide-react';
import { usersAPI } from '../services/api';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatDate } from '../utils/formatDate';

const AuthorPage = () => {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    usersAPI
      .getById(id)
      .then((res) => {
        setAuthor(res.data.user);
        setBlogs(res.data.blogs || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Author not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-xl font-semibold text-slate-700 dark:text-slate-300">{error}</p>
        <Link to="/explore" className="btn-primary">Back to Explore</Link>
      </div>
    );
  }

  if (!author) return null;

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950">
      {/* Back */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-600 font-medium transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {/* Author profile card */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={author.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${author.name}`}
              alt={author.name}
              className="h-20 w-20 rounded-2xl object-cover border-2 border-primary-100"
            />
            <div className="flex-1">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{author.name}</h1>
              {author.bio && <p className="text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{author.bio}</p>}
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Joined {formatDate(author.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" /> {blogs.length} article{blogs.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Articles */}
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-5">
          Articles by {author.name.split(' ')[0]}
        </h2>

        {blogs.length === 0 ? (
          <EmptyState
            title="No articles published yet"
            description="This author hasn't published any articles yet. Check back later!"
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthorPage;
