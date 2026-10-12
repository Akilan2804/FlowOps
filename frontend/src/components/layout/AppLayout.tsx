import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { X } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex items-center justify-center h-screen bg-[#1b1b1b] p-4 sm:p-6 lg:p-8 overflow-hidden font-sans text-slate-900 dark:text-slate-100 selection:bg-[#e50914] selection:text-white relative">
      
      {/* Background Mesh matching Login Luxury Theme */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-[#e50914]/15 blur-[140px] rounded-full" />
        <div className="absolute top-[40%] -right-[15%] w-[50%] h-[50%] bg-[#e50914]/10 blur-[130px] rounded-full" />
        <div className="absolute -bottom-[20%] left-[20%] w-[45%] h-[45%] bg-white/5 blur-[120px] rounded-full" />
      </div>

      {/* Main Glass App Container */}
      <div className="relative z-10 w-full h-full max-w-[1600px] mx-auto bg-[#fbfbfb] dark:bg-[#18181b] backdrop-blur-3xl border border-white/80 dark:border-zinc-800 shadow-[0_15px_45px_rgba(0,0,0,0.4),0_0_35px_rgba(229,9,20,0.06)] rounded-[2.5rem] flex overflow-hidden">
        
        {/* Sidebar */}
        <div className="hidden md:flex flex-col h-full shrink-0 w-[240px] border-r border-white/30 dark:border-white/10">
          <Sidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-md" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative flex-1 max-w-[260px] w-full h-full bg-white/80 dark:bg-slate-900/90 backdrop-blur-2xl z-50 p-4">
              <button onClick={() => setMobileMenuOpen(false)} className="absolute top-6 right-6 p-2 bg-black dark:bg-white text-white dark:text-black rounded-full">
                <X className="w-4 h-4" />
              </button>
              <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative">
          <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="flex-1 overflow-y-auto px-6 pb-6 lg:px-10 lg:pb-10 pt-4">
            <div className="max-w-7xl mx-auto h-full animate-fade-in">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
