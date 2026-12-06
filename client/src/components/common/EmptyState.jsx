import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  icon: Icon = FileText,
  title = 'Nothing here yet',
  description = '',
  action,
}) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="p-5 rounded-2xl bg-primary-50 dark:bg-slate-800 mb-5">
      <Icon className="h-10 w-10 text-primary-400" />
    </div>
    <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">{title}</h3>
    {description && (
      <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">{description}</p>
    )}
    {action && (
      <Link to={action.href} className="btn-primary">
        {action.label}
      </Link>
    )}
  </div>
);

export default EmptyState;
