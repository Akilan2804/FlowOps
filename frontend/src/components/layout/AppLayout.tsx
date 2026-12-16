import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { SupportModal } from '../support/SupportModal';
import { X } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <div className="flex items-stretch md:items-center justify-center h-[100dvh] md:h-auto md:min-h-screen bg-[#fbfbfb] dark:bg-[#18181b] md:bg-[#1b1b1b] md:p-4 lg:p-6 xl:p-8 overflow-hidden font-sans text-slate-900 dark:text-slate-100 selection:bg-[#e50914] selection:text-white relative">
      
      {/* Background Mesh — desktop only */}
      <div className="hidden md:block absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-[#e50914]/15 blur-[140px] rounded-full" />
        <div className="absolute top-[40%] -right-[15%] w-[50%] h-[50%] bg-[#e50914]/10 blur-[130px] rounded-full" />
        <div className="absolute -bottom-[20%] left-[20%] w-[45%] h-[45%] bg-white/5 blur-[120px] rounded-full" />
      </div>

      {/* Main App Container
          - Mobile:  full-screen, square corners, no padding
          - Desktop: card with rounded corners, max-width, shadow
      */}
      <div className="
        relative z-10 w-full flex overflow-hidden
        h-full
        md:h-[calc(100vh-2rem)] lg:h-[calc(100vh-3rem)] xl:h-[calc(100vh-4rem)]
        md:max-w-[1600px] md:mx-auto
        md:bg-[#fbfbfb] md:dark:bg-[#18181b]
        bg-[#fbfbfb] dark:bg-[#18181b]
        md:backdrop-blur-3xl
        md:border md:border-white/80 md:dark:border-zinc-800
        md:shadow-[0_15px_45px_rgba(0,0,0,0.4),0_0_35px_rgba(229,9,20,0.06)]
        md:rounded-[2.5rem]
      ">
        
        {/* Sidebar — hidden on mobile, visible md+ */}
        <div className="hidden md:flex flex-col h-full shrink-0 w-[240px] border-r border-white/30 dark:border-white/10">
          <Sidebar onOpenSupport={() => setSupportOpen(true)} />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex-1 max-w-[280px] w-full h-full bg-white dark:bg-slate-900 z-50 shadow-2xl overflow-y-auto">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-5 right-5 p-2 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-white rounded-full z-10"
              >
                <X className="w-4 h-4" />
              </button>
              <Sidebar 
                onCloseMobile={() => setMobileMenuOpen(false)} 
                onOpenSupport={() => {
                  // Open modal FIRST, then close sidebar so modal isn't unmounted
                  setSupportOpen(true);
                  setTimeout(() => setMobileMenuOpen(false), 50);
                }} 
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden">
          <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 pt-3 sm:px-6 lg:px-10 lg:pb-10">
            <div className="max-w-7xl mx-auto h-full animate-fade-in">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Global Help & Support Modal */}
      <SupportModal isOpen={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
};

