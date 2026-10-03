import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  icon = <FolderOpen className="w-12 h-12 text-slate-300" />,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-[2rem] border-2 border-dashed border-slate-200 bg-white/50 my-4">
      <div className="mb-4 p-4 bg-slate-50 rounded-full border border-slate-100">
        {icon}
      </div>
      <h3 className="text-base font-bold text-slate-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
};
