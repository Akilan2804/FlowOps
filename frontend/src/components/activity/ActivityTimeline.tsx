import React from 'react';
import { ActivityLog } from '../../types';
import { CheckCircle2, PlusCircle, UserPlus, FileEdit, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ActivityTimelineProps {
  activities: ActivityLog[];
  isLoading?: boolean;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!activities || activities.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
        No recent activity recorded.
      </p>
    );
  }

  const getIcon = (action: string) => {
    if (action.includes('CREATED')) return <PlusCircle className="w-4 h-4 text-emerald-500" />;
    if (action.includes('COMPLETED') || action.includes('APPROVED')) return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
    if (action.includes('MEMBER') || action.includes('JOINED')) return <UserPlus className="w-4 h-4 text-purple-500" />;
    return <FileEdit className="w-4 h-4 text-amber-500" />;
  };

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
      {activities.map((act) => {
        let timeAgo = 'recently';
        try {
          timeAgo = formatDistanceToNow(new Date(act.createdAt), { addSuffix: true });
        } catch (e) {
          timeAgo = act.createdAt;
        }

        return (
          <div key={act.id} className="relative flex items-start gap-3 group">
            <div className="absolute -left-6 top-0.5 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full shadow-xs">
              {getIcon(act.action)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs mb-0.5">
                <span className="font-semibold text-slate-900 dark:text-slate-100">{act.userName}</span>
                <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeAgo}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {act.details}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
