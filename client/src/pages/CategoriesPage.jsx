import { Link } from 'react-router-dom';
import { CATEGORIES, CATEGORY_ICONS } from '../utils/categories';

const descriptionFor = {
  Technology: 'Emerging tech, tools, and industry trends.',
  Programming: 'Languages, frameworks, and hands-on coding.',
  Design: 'UX, UI, typography, and creative process.',
  Business: 'Startups, strategy, and leadership.',
  Science: 'Research, discoveries, and exploration.',
  Health: 'Wellness, fitness, and mental health.',
  Travel: 'Destinations, guides, and travel stories.',
  Food: 'Recipes, restaurants, and culinary culture.',
  Lifestyle: 'Productivity, habits, and everyday living.',
  Education: 'Learning, teaching, and skill-building.',
  Other: 'Everything else worth reading.',
};

const CategoriesPage = () => (
  <div className="min-h-screen bg-background dark:bg-slate-950">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center mb-12">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Browse Categories</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Explore topics and discover your next great read</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat}
            to={`/explore?category=${cat}`}
            className="card p-6 flex items-start gap-4 group hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="p-3 rounded-xl bg-primary-50 dark:bg-slate-800 text-2xl shrink-0 group-hover:scale-110 transition-transform">
              {CATEGORY_ICONS[cat]}
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {cat}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {descriptionFor[cat]}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </div>
);

export default CategoriesPage;
