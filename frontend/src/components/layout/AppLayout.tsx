import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { X } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex items-center justify-center h-screen bg-[#e8e9eb] dark:bg-slate-950 p-4 sm:p-6 lg:p-8 overflow-hidden font-sans text-slate-900 dark:text-slate-100 selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black relative">
      
      {/* Background Mesh */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-white/60 dark:bg-slate-800/30 blur-[100px] rounded-full" />
        <div className="absolute top-[40%] -right-[20%] w-[60%] h-[60%] bg-white/40 dark:bg-slate-700/20 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[20%] left-[20%] w-[50%] h-[50%] bg-slate-200/50 dark:bg-slate-800/40 blur-[100px] rounded-full" />
      </div>

      {/* Main Glass App Container */}
      <div className="relative z-10 w-full h-full max-w-[1600px] mx-auto bg-white/40 dark:bg-slate-900/60 backdrop-blur-3xl border border-white/60 dark:border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] rounded-[2.5rem] flex overflow-hidden">
        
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
