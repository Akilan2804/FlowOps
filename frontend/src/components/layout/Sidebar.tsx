import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, CalendarDays, CheckSquare, BarChart3,
  FileText, Puzzle, Users, Settings, Briefcase, UserCircle, HelpCircle, LogOut, Timer
} from 'lucide-react';
import { SupportModal } from '../support/SupportModal';

export const Sidebar: React.FC<{ onCloseMobile?: () => void }> = ({ onCloseMobile }) => {
  const { user, isAdmin, isManager, signOut } = useAuth();
  const navigate = useNavigate();
  const [supportOpen, setSupportOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      if (onCloseMobile) onCloseMobile();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const mainNav = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, show: true },
    { label: 'Projects', path: '/projects', icon: Briefcase, show: true },
    { label: 'My Tasks', path: '/tasks', icon: CheckSquare, show: true },
    { label: 'Timesheet', path: '/timesheet', icon: Timer, show: true },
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
    <>
      <aside className="w-full h-full flex flex-col pt-8 pb-6 px-4">
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 mb-10">
          <img src="/logo.png" alt="FlowOps Logo" className="w-8 h-8 object-contain" />
          <h1 className="font-display font-bold text-xl text-black dark:text-white tracking-tight">
            Flow<span className="text-[#e50914]">Ops</span>
          </h1>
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
                      ? 'bg-[#e50914] text-white shadow-md shadow-[#e50914]/25'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#e50914] dark:hover:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/20'
                  }`
                }
              >
                <item.icon className="w-[18px] h-[18px]" strokeWidth={2.5} />
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Integrations */}
          <div className="space-y-3">
            <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Integrations</p>
            <div className="space-y-1">
              <NavLink
                to="/integrations"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'bg-[#e50914] text-white shadow-md shadow-[#e50914]/25'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#e50914] dark:hover:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/20'
                  }`
                }
              >
                <svg viewBox="0 0 60 60" className="w-[18px] h-[18px] shrink-0" fill="none">
                  <path d="M22.2 0C19 0 16.4 2.6 16.4 5.8s2.6 5.8 5.8 5.8h5.8V5.8C28 2.6 25.4 0 22.2 0z" fill="#E01E5A"/>
                  <path d="M22.2 15.6H5.8C2.6 15.6 0 18.2 0 21.4c0 3.2 2.6 5.8 5.8 5.8h16.4c3.2 0 5.8-2.6 5.8-5.8 0-3.2-2.6-5.8-5.8-5.8z" fill="#E01E5A"/>
                  <path d="M60 21.4c0-3.2-2.6-5.8-5.8-5.8s-5.8 2.6-5.8 5.8v5.8h5.8c3.2 0 5.8-2.6 5.8-5.8z" fill="#2EB67D"/>
                  <path d="M44.4 32H27.8c-3.2 0-5.8 2.6-5.8 5.8 0 3.2 2.6 5.8 5.8 5.8h16.6c3.2 0 5.8-2.6 5.8-5.8 0-3.2-2.6-5.8-5.8-5.8z" fill="#2EB67D"/>
                  <path d="M0 37.8c0 3.2 2.6 5.8 5.8 5.8s5.8-2.6 5.8-5.8v-5.8H5.8C2.6 32 0 34.6 0 37.8z" fill="#ECB22E"/>
                  <path d="M28 37.8v16.4c0 3.2 2.6 5.8 5.8 5.8s5.8-2.6 5.8-5.8V37.8c0-3.2-2.6-5.8-5.8-5.8-3.2 0-5.8 2.6-5.8 5.8z" fill="#ECB22E"/>
                  <path d="M60 37.8c0-3.2-2.6-5.8-5.8-5.8H48.4v5.8c0 3.2 2.6 5.8 5.8 5.8s5.8-2.6 5.8-5.8z" fill="#36C5F0"/>
                  <path d="M44.4 0c-3.2 0-5.8 2.6-5.8 5.8v16.4c0 3.2 2.6 5.8 5.8 5.8 3.2 0 5.8-2.6 5.8-5.8V5.8C50.2 2.6 47.6 0 44.4 0z" fill="#36C5F0"/>
                </svg>
                Slack
              </NavLink>
              <div className="flex items-center gap-3 px-4 py-2 text-[13px] font-medium text-slate-400 cursor-not-allowed">
                <div className="w-[18px] h-[18px] rounded bg-slate-200 dark:bg-zinc-800" /> Notion <span className="text-[10px] ml-auto bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full font-bold">Soon</span>
              </div>
              <NavLink
                to="/integrations"
                onClick={onCloseMobile}
                className="flex items-center gap-3 px-4 py-2 text-[13px] font-medium text-slate-500 hover:text-[#e50914] border border-dashed border-slate-300 dark:border-zinc-700 hover:border-[#e50914] rounded-full hover:bg-red-50/50 dark:hover:bg-red-950/20 cursor-pointer transition-colors"
              >
                <Puzzle className="w-[16px] h-[16px]" /> Add new plugin
              </NavLink>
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
                          ? 'bg-[#e50914] text-white shadow-md shadow-[#e50914]/25'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#e50914] dark:hover:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/20'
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

        {/* Footer Support & Sign Out Links */}
        <div className="pt-3 border-t border-slate-200/50 dark:border-zinc-800 space-y-0.5">
          <button 
            onClick={() => {
              setSupportOpen(true);
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:text-[#e50914] dark:hover:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/20 rounded-full transition-colors"
          >
            <HelpCircle className="w-[18px] h-[18px]" strokeWidth={2.5} />
            Help & Support
          </button>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:text-[#e50914] dark:hover:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/20 rounded-full transition-colors cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px]" strokeWidth={2.5} />
            Sign Out
          </button>
        </div>
      </aside>

      <SupportModal isOpen={supportOpen} onClose={() => setSupportOpen(false)} />
    </>
  );
};
