import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-background dark:bg-slate-950">
    <div className="font-display text-8xl font-extrabold text-primary-100 dark:text-slate-800 select-none mb-6">404</div>
    <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">Page not found</h1>
    <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm">
      We looked everywhere but couldn&apos;t find the page you&apos;re looking for.
    </p>
    <Link to="/" className="btn-primary">
      <ArrowLeft className="h-4 w-4" /> Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
