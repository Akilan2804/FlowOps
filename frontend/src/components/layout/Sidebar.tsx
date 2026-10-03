import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, CalendarDays, CheckSquare, BarChart3,
  FileText, Puzzle, Users, Settings, Briefcase, UserCircle
} from 'lucide-react';

export const Sidebar: React.FC<{ onCloseMobile?: () => void }> = ({ onCloseMobile }) => {
  const { user, isAdmin, isManager } = useAuth();

  const mainNav = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, show: true },
    { label: 'Projects', path: '/projects', icon: Briefcase, show: true },
    { label: 'My Tasks', path: '/tasks', icon: CheckSquare, show: true },
    { label: 'Leave', path: '/leave', icon: CalendarDays, show: true },
    { label: 'Approvals', path: '/approvals', icon: FileText, show: isManager },
    { label: 'Statistics', path: '/analytics', icon: BarChart3, show: isManager },
    { label: 'Profile', path: '/profile', icon: UserCircle, show: true },
  ];

  const adminNav = [
    { label: 'Employees', path: '/employees', icon: Users, show: isAdmin },
    { label: 'Settings', path: '/settings', icon: Settings, show: isAdmin },
  ];

  return (
    <aside className="w-full h-full flex flex-col pt-8 pb-6 px-4">
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 mb-10">
        <div className="w-7 h-7 rounded-md bg-black flex items-center justify-center text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <h1 className="font-display font-bold text-xl text-black tracking-tight">FlowOps</h1>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pr-2">
        {/* Main Menu */}
        <div className="space-y-1">
          {mainNav.filter(i => i.show).map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-black text-white'
                    : 'text-slate-500 hover:text-black hover:bg-black/5'
                }`
              }
            >
              <item.icon className="w-[18px] h-[18px]" strokeWidth={2.5} />
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Integrations (Static for UI feel) */}
        <div className="space-y-3">
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Integrations</p>
          <div className="space-y-1">
            <div className="flex items-center gap-3 px-4 py-2 text-[13px] font-medium text-slate-500 cursor-not-allowed opacity-70">
              <div className="w-4 h-4 bg-slate-300 rounded" /> Slack
            </div>
            <div className="flex items-center gap-3 px-4 py-2 text-[13px] font-medium text-slate-500 cursor-not-allowed opacity-70">
              <div className="w-4 h-4 bg-slate-300 rounded" /> Notion
            </div>
            <div className="flex items-center gap-3 px-4 py-2 text-[13px] font-medium text-slate-500 border border-dashed border-slate-300 rounded-full hover:bg-black/5 cursor-pointer">
              <Puzzle className="w-4 h-4" /> Add new plugin
            </div>
          </div>
        </div>

        {/* Admin Menu */}
        {isAdmin && (
          <div className="space-y-3">
            <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Admin</p>
            <div className="space-y-1">
              {adminNav.filter(i => i.show).map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] font-semibold transition-all ${
                      isActive
                        ? 'bg-black text-white'
                        : 'text-slate-500 hover:text-black hover:bg-black/5'
                    }`
                  }
                >
                  <item.icon className="w-[18px] h-[18px]" strokeWidth={2.5} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User Footer - Removed since we put user in header, adding a generic settings gear */}
      <div className="pt-4">
        <NavLink to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-[13px] font-semibold text-slate-500 hover:text-black hover:bg-black/5 rounded-full">
          <Settings className="w-[18px] h-[18px]" strokeWidth={2.5} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
};
