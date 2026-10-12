import React, { useState, useEffect } from 'react';
import { Menu, Search, Plus, X, Briefcase, CheckSquare, Users, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Shortcut Listener (Ctrl + K / Cmd + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const QUICK_LINKS = [
    { label: 'Dashboard Overview', path: '/', icon: LayoutDashboard },
    { label: 'Projects List', path: '/projects', icon: Briefcase },
    { label: 'My Tasks & Kanban', path: '/tasks', icon: CheckSquare },
    { label: 'Employee Directory', path: '/employees', icon: Users },
  ];

  const filteredLinks = QUICK_LINKS.filter(l => 
    l.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header className="h-[80px] px-6 lg:px-10 flex items-center justify-between bg-transparent pt-6 pb-2">
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-700 rounded-full shadow-sm"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Right Controls Island */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/tasks')}
            className="hidden sm:flex items-center gap-2 bg-[#e50914] hover:bg-[#c50711] text-white px-5 py-2.5 rounded-full text-[13px] font-semibold shadow-md shadow-[#e50914]/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> Create
          </button>

          <button 
            onClick={() => setIsSearchOpen(true)}
            className="w-10 h-10 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_15px_rgba(229,9,20,0.15)] hover:text-[#e50914] transition-all cursor-pointer"
            title="Search FlowOps"
          >
            <Search className="w-4 h-4" strokeWidth={2.5} />
          </button>

          <div className="bg-white dark:bg-slate-700 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center justify-center">
             <NotificationCenter />
          </div>

          <div 
            className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden ml-1 border-2 border-white dark:border-zinc-700 shadow-sm cursor-pointer" 
            onClick={() => navigate('/profile')}
            title="User profile"
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#e50914] text-white text-sm font-bold shadow-sm">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
            )}
          </div>

          <button
            onClick={async () => {
              try {
                await signOut();
                navigate('/login');
              } catch (e) {
                console.error(e);
              }
            }}
            className="w-10 h-10 bg-white dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-500 hover:text-[#e50914] rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_15px_rgba(229,9,20,0.15)] flex items-center justify-center transition-all cursor-pointer border border-slate-200/50 dark:border-zinc-700 ml-1"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Global Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center px-6 py-4 border-b border-slate-100 gap-3">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search tasks, projects, employees, pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm font-medium text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
              />
              <button 
                onClick={() => setIsSearchOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-80 overflow-y-auto space-y-1">
              <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Quick Navigation</p>
              {filteredLinks.length === 0 ? (
                <p className="text-xs text-slate-400 px-3 py-4 text-center">No results found for "{searchQuery}"</p>
              ) : (
                filteredLinks.map(link => (
                  <div
                    key={link.path}
                    onClick={() => {
                      navigate(link.path);
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                  >
                    <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                      <link.icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800">{link.label}</span>
                  </div>
                ))
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-400 flex justify-between items-center font-medium">
              <span>Press <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-slate-700 font-mono">ESC</kbd> to exit</span>
              <span>FlowOps Quick Search</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
