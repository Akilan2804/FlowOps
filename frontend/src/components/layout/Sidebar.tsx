import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  FileCheck,
  BarChart3,
  Users,
  Building2,
  Settings,
  UserCircle,
  Zap,
} from 'lucide-react';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { user, isAdmin, isManager } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, show: true },
    { label: 'Projects', path: '/projects', icon: FolderKanban, show: true },
    { label: 'Tasks', path: '/tasks', icon: CheckSquare, show: true },
    { label: 'Leave Requests', path: '/leave', icon: CalendarDays, show: true },
    { label: 'Approvals', path: '/approvals', icon: FileCheck, show: isManager },
    { label: 'Analytics', path: '/analytics', icon: BarChart3, show: isManager },
    { label: 'Employees', path: '/employees', icon: Users, show: isAdmin },
    { label: 'Departments', path: '/departments', icon: Building2, show: isAdmin },
    { label: 'Profile', path: '/profile', icon: UserCircle, show: true },
    { label: 'Settings', path: '/settings', icon: Settings, show: true },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700/60 flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700/60">
        <div className="p-2 bg-brand-600 rounded-xl text-white shadow-sm">
          <Zap className="w-5 h-5 fill-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-slate-100 leading-none">
            Flow<span className="text-brand-600 dark:text-brand-400">Ops</span>
          </h1>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider uppercase mt-0.5">
            Operations Platform
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
      </nav>

      {/* User Footer */}
      {user && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300 font-semibold flex items-center justify-center text-sm shrink-0 border border-brand-200 dark:border-brand-800">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full rounded-full object-cover" />
              ) : (
                user.fullName?.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{user.fullName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
