import React from 'react';
import { Menu, Search, Plus, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-[80px] px-6 lg:px-10 flex items-center justify-between bg-transparent pt-6 pb-2">
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 text-slate-800 bg-white rounded-full shadow-sm"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Right Controls Island */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/tasks')}
          className="hidden sm:flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-full text-[13px] font-semibold hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create
        </button>

        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-700 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_15px_rgba(0,0,0,0.05)] transition-all">
          <Search className="w-[18px] h-[18px]" strokeWidth={2.5} />
        </button>

        <div className="bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center justify-center">
           <NotificationCenter />
        </div>

        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden ml-1 border-2 border-white shadow-sm cursor-pointer" onClick={() => navigate('/profile')}>
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-black text-white text-sm font-bold">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
