import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, BookOpen, Edit3, Eye, TrendingUp, PenSquare, ArrowRight } from 'lucide-react';
import { blogsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="card p-5 flex items-start gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="h-5 w-5 text-white" />
    </div>
    <div>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
      <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{value}</p>
    </div>
  </div>
);

const OverviewPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    blogsAPI
      .getMyBlogs({ limit: 5 })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const { blogs = [], stats = {} } = data || {};
  const { totalBlogs = 0, totalPublished = 0, totalDrafts = 0 } = stats;

  // Build chart data from recent blogs
  const chartData = blogs.slice(0, 5).map((b) => ({
    name: b.title.substring(0, 20) + (b.title.length > 20 ? '…' : ''),
    views: b.views || 0,
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Here&apos;s an overview of your publishing activity.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Blogs" value={totalBlogs} icon={FileText} color="bg-primary-500" />
        <StatCard label="Published" value={totalPublished} icon={BookOpen} color="bg-emerald-500" />
        <StatCard label="Drafts" value={totalDrafts} icon={Edit3} color="bg-amber-500" />
      </div>

      {/* Quick action */}
      <div className="card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-200 dark:border-primary-800">
        <div className="p-3 rounded-xl bg-primary-600 text-white">
          <PenSquare className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">Start writing</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Share your ideas with the world</p>
        </div>
        <Link to="/dashboard/create" className="btn-primary shrink-0">
          New Blog <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Views chart */}
      {chartData.length > 0 && (
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary-500" />
            Views – Recent Posts
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                cursor={{ fill: '#EEF2FF' }}
              />
              <Bar dataKey="views" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent posts */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Recent Posts</h2>
          <Link to="/dashboard/blogs" className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline">
            View all
          </Link>
        </div>

        {blogs.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No posts yet. Write your first blog!</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {blogs.map((blog) => (
              <div key={blog._id} className="flex items-center justify-between py-3.5 gap-4">
                <div className="min-w-0">
                  <Link
                    to={`/blog/${blog.slug}`}
                    className="text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-primary-600 transition-colors line-clamp-1"
                  >
                    {blog.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${blog.status === 'published' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'}`}>
                      {blog.status}
                    </span>
                    <span className="text-xs text-slate-400">{formatDate(blog.createdAt)}</span>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Eye className="h-3 w-3" />{blog.views || 0}
                  </span>
                  <Link
                    to={`/dashboard/edit/${blog._id}`}
                    className="text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewPage;
