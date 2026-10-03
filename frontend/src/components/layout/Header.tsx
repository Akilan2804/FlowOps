import React from 'react';
import { Menu, LogOut, Search, Command } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../theme/ThemeToggle';
import { NotificationCenter } from '../notifications/NotificationCenter';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user, signOut } = useAuth();

  return (
    <header className="h-[72px] px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 pt-4 pb-2 bg-transparent">
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800 rounded-xl glass"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search input placeholder */}
        <div className="hidden sm:flex items-center gap-2 glass px-4 py-2 rounded-xl text-slate-400 w-full max-w-md shadow-sm transition-all focus-within:ring-2 focus-within:ring-brand-500/50 focus-within:border-brand-500/50">
          <Search className="w-[18px] h-[18px] text-slate-400" />
          <input
            type="text"
            placeholder="Search across your workspace..."
            className="bg-transparent text-[13px] font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none w-full"
          />
          <div className="flex items-center gap-1 opacity-50">
            <kbd className="hidden md:inline-flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 text-[10px] font-sans font-medium text-slate-500 dark:text-slate-400">
              <Command className="w-3 h-3 mr-0.5" /> K
            </kbd>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 glass px-3 py-1.5 rounded-2xl shadow-sm">
        {user?.role && (
          <div className="hidden sm:flex items-center px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] font-bold tracking-wider uppercase border border-brand-200/50 dark:border-brand-500/20">
            {user.role}
          </div>
        )}

        <div className="w-px h-5 bg-slate-200 dark:bg-white/10 mx-1 hidden sm:block" />

        <ThemeToggle />
        <NotificationCenter />

        <div className="w-px h-5 bg-slate-200 dark:bg-white/10 mx-1" />

        <button
          onClick={signOut}
          className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
          title="Sign Out"
        >
          <LogOut className="w-[18px] h-[18px]" />
        </button>
      </div>
    </header>
  );
};
