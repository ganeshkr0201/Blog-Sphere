import { Link } from 'react-router-dom';
import { Heart, Code, Cloud, ShieldCheck, Zap } from 'lucide-react';

const values = [
  { icon: Heart, title: 'Built for Writers', description: 'A distraction-free editor, clean typography, and tools that respect your craft.' },
  { icon: Zap, title: 'Fast by Design', description: 'A snappy React frontend and lean Express API keep every interaction fluid.' },
  { icon: ShieldCheck, title: 'Secure & Private', description: 'JWT auth, bcrypt hashing, helmet security headers, and careful data handling.' },
  { icon: Cloud, title: 'DevOps Ready', description: 'Terraform and Ansible automate the entire infrastructure and deployment story.' },
  { icon: Code, title: 'Open Architecture', description: 'Modular MERN codebase that is easy to read, extend, and maintain.' },
];

const techStack = [
  'MongoDB', 'Express.js', 'React', 'Node.js', 'Tailwind CSS',
  'Terraform', 'Ansible', 'AWS EC2', 'Nginx', 'GitHub Actions',
];

const AboutPage = () => (
  <div className="min-h-screen bg-background dark:bg-slate-950">
    {/* Hero */}
    <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white leading-tight">
          About <span className="text-primary-600 dark:text-primary-400">BlogSphere</span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
          BlogSphere is a full-stack MERN blogging platform with end-to-end DevOps automation.
          It demonstrates a production-grade architecture: a secure Express API, a polished React frontend,
          MongoDB persistence, and infrastructure managed entirely through code.
        </p>
      </div>
    </section>

    {/* Values */}
    <section className="py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card p-6">
              <div className="p-3 rounded-xl bg-primary-50 dark:bg-slate-800 w-max mb-4">
                <Icon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">{title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Tech stack */}
    <section className="py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">Built With</h2>
        <div className="flex flex-wrap justify-center gap-2.5">
          {techStack.map((t) => (
            <span key={t} className="badge bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-4 py-1.5 text-sm">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-12">
          <Link to="/explore" className="btn-primary">
            Explore the platform
          </Link>
        </div>
      </div>
    </section>
  </div>
);

export default AboutPage;
