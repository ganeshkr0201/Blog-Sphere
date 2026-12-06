import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';
import { BlogCardSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import { blogsAPI } from '../services/api';
import { CATEGORIES } from '../utils/categories';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'popular', label: 'Most viewed' },
];

const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');

  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    if (key !== 'page') p.delete('page');
    setSearchParams(p);
  };

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, sort, status: 'published' };
      if (category) params.category = category;
      const q = searchParams.get('q');
      if (q) params.search = q;
      const res = await blogsAPI.getAll(params);
      setBlogs(res.data.blogs || []);
      setPagination(res.data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch {
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, category, searchParams]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  const handleSearch = (e) => {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  };

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950">
      {/* Page header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Explore Stories</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1.5">
            Discover articles from our community · {pagination.total} posts
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="mt-6 flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                className="input pl-10"
                placeholder="Search articles…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary px-5">Search</button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-56 shrink-0">
            {/* Category filter */}
            <div className="card p-5 mb-4">
              <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mb-3">Category</h3>
              <div className="space-y-1">
                <button
                  onClick={() => updateParam('category', '')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!category ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                >
                  All categories
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => updateParam('category', cat)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === cat ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="card p-5">
              <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mb-3">Sort by</h3>
              <div className="space-y-1">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => updateParam('sort', opt.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${sort === opt.value ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Blog grid */}
          <div className="flex-1">
            {/* Active filters */}
            {(category || searchParams.get('q')) && (
              <div className="flex flex-wrap items-center gap-2 mb-5">
                {category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 text-xs font-medium border border-primary-200 dark:border-primary-700">
                    {category}
                    <button onClick={() => updateParam('category', '')} className="ml-0.5 hover:text-primary-900" aria-label="Remove category filter">×</button>
                  </span>
                )}
                {searchParams.get('q') && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700">
                    "{searchParams.get('q')}"
                    <button onClick={() => { setSearchInput(''); updateParam('q', ''); }} className="ml-0.5 hover:text-slate-900" aria-label="Remove search filter">×</button>
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 9 }).map((_, i) => <BlogCardSkeleton key={i} />)}
              </div>
            ) : blogs.length === 0 ? (
              <EmptyState
                title="No articles found"
                description="Try adjusting your search or filters to find what you're looking for."
              />
            ) : (
              <>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-10">
                    <button
                      onClick={() => updateParam('page', String(page - 1))}
                      disabled={page <= 1}
                      className="btn-secondary p-2.5 disabled:opacity-40"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                      Page {page} of {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => updateParam('page', String(page + 1))}
                      disabled={page >= pagination.totalPages}
                      className="btn-secondary p-2.5 disabled:opacity-40"
                      aria-label="Next page"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorePage;
