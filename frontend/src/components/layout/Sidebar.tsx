import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, FolderKanban, CheckSquare, CalendarDays,
  FileCheck, BarChart3, Users, Building2, Settings, UserCircle, Hexagon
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
    <aside className="w-[260px] h-full flex flex-col select-none glass-card overflow-hidden">
      {/* Brand Header */}
      <div className="h-[72px] px-6 flex items-center gap-3 border-b border-slate-200/50 dark:border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
          <Hexagon className="w-5 h-5 fill-white/20" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-none tracking-tight">
            FlowOps
          </h1>
          <p className="text-[9px] text-brand-600 dark:text-brand-400 font-bold tracking-widest uppercase mt-0.5">
            Workspace
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Menu
        </div>
        {navItems.filter((item) => item.show).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20 translate-x-1'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${
                window.location.pathname === item.path ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
              }`} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      {user && (
        <div className="p-4 m-3 mt-0 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-100 to-indigo-100 dark:from-brand-900/50 dark:to-indigo-900/50 text-brand-700 dark:text-brand-300 font-bold flex items-center justify-center text-sm shrink-0 border border-brand-200/50 dark:border-brand-700/50">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full rounded-full object-cover" />
              ) : (
                user.fullName?.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">{user.fullName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
