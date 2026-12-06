import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Edit3, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { blogsAPI } from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { BlogCardSkeleton } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatDate';

const MyBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(''); // '', 'draft', 'published'
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (filter) params.status = filter;
      if (search) params.search = search;
      const res = await blogsAPI.getMyBlogs(params);
      setBlogs(res.data.blogs || []);
      setStats(res.data.stats || {});
    } catch {
      toast.error('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const t = setTimeout(fetchBlogs, 300); // debounce
    return () => clearTimeout(t);
  }, [fetchBlogs]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await blogsAPI.delete(deleteTarget._id);
      toast.success('Blog deleted');
      setBlogs((b) => b.filter((x) => x._id !== deleteTarget._id));
      setDeleteTarget(null);
      fetchBlogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">My Blogs</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            {stats.totalBlogs ?? 0} total · {stats.totalPublished ?? 0} published · {stats.totalDrafts ?? 0} drafts
          </p>
        </div>
        <Link to="/dashboard/create" className="btn-primary shrink-0">New Blog</Link>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            className="input pl-10"
            placeholder="Search my blogs…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'published', label: 'Published' },
            { value: 'draft', label: 'Drafts' },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                filter === value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-5 flex gap-4 items-center">
              <BlogCardSkeleton className="h-16 w-24 !rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <EmptyState
          title="No blogs found"
          description={search ? "No blogs match your search." : "You haven't written any blogs yet. Start your first story!"}
          action={{ href: '/dashboard/create', label: 'Create your first blog' }}
        />
      ) : (
        <div className="space-y-4">
          {blogs.map((blog) => (
            <div key={blog._id} className="card p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center group">
              {/* Cover thumb */}
              <div className="w-full sm:w-28 h-28 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-700">
                <img
                  src={blog.coverImage || `https://api.dicebear.com/8.x/rectangles/svg?seed=${blog.title}`}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link
                  to={`/blog/${blog.slug}`}
                  className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary-600 transition-colors line-clamp-1"
                >
                  {blog.title}
                </Link>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{blog.description}</p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    blog.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                  }`}>
                    {blog.status}
                  </span>
                  <span className="text-xs text-slate-400">{blog.category}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-400">{formatDate(blog.createdAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <Link
                  to={`/blog/${blog.slug}`}
                  className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-700 transition-colors"
                  title="View"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
                <Link
                  to={`/dashboard/edit/${blog._id}`}
                  className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-700 transition-colors"
                  title="Edit"
                >
                  <Edit3 className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => setDeleteTarget(blog)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this blog?"
        description={`"${deleteTarget?.title}" will be permanently deleted. This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
};

// Import Skeleton here to use in loading rows
import Skeleton from '../../components/common/Skeleton';

export default MyBlogsPage;
