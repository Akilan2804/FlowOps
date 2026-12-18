import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-8xl font-extrabold text-brand-600 dark:text-brand-400">404</h1>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-4">Page Not Found</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-2 mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button icon={<Home className="w-4 h-4" />} onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </Button>
    </div>
  );
};
