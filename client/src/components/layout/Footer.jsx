import { Link } from 'react-router-dom';
import { Twitter, Github, Linkedin, PenSquare } from 'lucide-react';

const Footer = () => {
  const year = new Date().getFullYear();

  const sections = [
    {
      title: 'Platform',
      links: [
        { to: '/explore', label: 'Explore' },
        { to: '/categories', label: 'Categories' },
        { to: '/about', label: 'About' },
      ],
    },
    {
      title: 'For Writers',
      links: [
        { to: '/register', label: 'Start Writing' },
        { to: '/dashboard', label: 'Dashboard' },
      ],
    },
    {
      title: 'Account',
      links: [
        { to: '/login', label: 'Log in' },
        { to: '/register', label: 'Sign up' },
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-xl text-slate-900 dark:text-white">
              <div className="h-8 w-8 rounded-xl bg-primary-600 flex items-center justify-center">
                <PenSquare className="h-4 w-4 text-white" />
              </div>
              BlogSphere
            </Link>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              A modern platform where ideas find room to grow. Write, publish, and discover stories that matter.
            </p>
            <div className="flex gap-3 mt-6">
              {[Twitter, Github, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-300 transition-colors"
                  aria-label="Social link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wide mb-4">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">© {year} BlogSphere. All rights reserved.</p>
          <p className="text-xs text-slate-400">Ideas Deserve a Place to Grow</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
