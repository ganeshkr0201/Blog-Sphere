import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, PenSquare, TrendingUp, Users, FileText, Star } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';
import { BlogCardSkeleton } from '../components/common/Skeleton';
import { blogsAPI } from '../services/api';
import { CATEGORIES, CATEGORY_ICONS } from '../utils/categories';
import { Link as RouterLink } from 'react-router-dom';

const STATS = [
  { label: 'Writers', value: '10K+', icon: Users },
  { label: 'Articles Published', value: '50K+', icon: FileText },
  { label: 'Monthly Readers', value: '500K+', icon: BookOpen },
  { label: 'Topics Covered', value: '100+', icon: TrendingUp },
];

const LandingPage = () => {
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    blogsAPI
      .getAll({ limit: 6, sort: 'newest', status: 'published' })
      .then((res) => setFeaturedBlogs(res.data.blogs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-primary-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-20 pb-28">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-100/60 dark:bg-primary-900/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-secondary-100/60 dark:bg-secondary-900/20 blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-700/50 text-primary-700 dark:text-primary-300 text-sm font-medium mb-8">
            <Star className="h-3.5 w-3.5" />
            The modern home for ideas
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-[1.1] tracking-tight">
            Ideas Deserve a{' '}
            <span className="relative">
              <span className="text-primary-600 dark:text-primary-400">Place to Grow</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 10" fill="none">
                <path d="M 0 8 Q 150 0 300 8" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.4"/>
              </svg>
            </span>
          </h1>

          <p className="mt-8 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            BlogSphere is a thoughtfully crafted platform for writers and curious minds. Write beautiful stories, discover inspiring ideas, and connect with a community that values depth over noise.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/explore" className="btn-primary text-base px-7 py-3">
              Explore Stories
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/register" className="btn-secondary text-base px-7 py-3">
              <PenSquare className="h-4 w-4" />
              Start Writing
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-slate-800">
                  <Icon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending Categories ───────────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Browse by Category</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3">Find articles that match your interests</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/explore?category=${cat}`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200 group"
              >
                <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">
                  {cat}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Latest Articles ───────────────────────────────── */}
      <section className="py-20 bg-background dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Latest Articles</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2">Fresh perspectives from our community</p>
            </div>
            <Link to="/explore" className="btn-ghost hidden sm:flex">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <BlogCardSkeleton key={i} />)}
            </div>
          ) : featuredBlogs.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredBlogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-slate-400 dark:text-slate-500 mb-4">No articles yet. Be the first to publish!</p>
              <Link to="/register" className="btn-primary">Start Writing</Link>
            </div>
          )}

          <div className="text-center mt-10 sm:hidden">
            <Link to="/explore" className="btn-primary">
              See all articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Newsletter CTA ────────────────────────────────── */}
      <section className="py-20 bg-primary-600 dark:bg-primary-800">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-3">Stay in the loop</h2>
          <p className="text-primary-100 mb-8">
            Get the best articles delivered to your inbox every week. No spam, ever.
          </p>
          <form
            className="flex flex-col sm:flex-row gap-3 justify-center"
            onSubmit={(e) => {
              e.preventDefault();
              setEmail('');
              import('react-hot-toast').then(({ default: toast }) =>
                toast.success('Thanks for subscribing! (Demo)')
              );
            }}
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 max-w-xs px-5 py-3 rounded-xl bg-white/15 backdrop-blur border border-white/20 text-white placeholder-primary-200 focus:outline-none focus:ring-2 focus:ring-white/40"
            />
            <button type="submit" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-primary-700 font-semibold hover:bg-primary-50 transition-colors">
              Subscribe
            </button>
          </form>
          <p className="text-xs text-primary-200 mt-4">Newsletter UI demo – backend integration optional</p>
        </div>
      </section>

      {/* ── Write CTA ─────────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary-50 dark:bg-secondary-900/20 border border-secondary-200 dark:border-secondary-700/50 text-secondary-700 dark:text-secondary-300 text-sm font-medium mb-6">
            <PenSquare className="h-3.5 w-3.5" />
            For writers
          </div>
          <h2 className="font-display text-4xl font-bold text-slate-900 dark:text-white leading-tight mb-4">
            Your voice matters. <br className="hidden sm:block" />
            Start sharing your story.
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Join thousands of writers publishing on BlogSphere. Rich Markdown editor, beautiful reading experience, and a community that cares.
          </p>
          <Link to="/register" className="btn-primary text-base px-8 py-3.5">
            Create your account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
