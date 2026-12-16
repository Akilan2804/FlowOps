import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Clock, X, BellOff } from 'lucide-react';
import { api } from '../../services/api';
import { Notification } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { soundService } from '../../services/soundService';

const TYPE_STYLES: Record<string, { icon: string; color: string }> = {
  TASK_ASSIGNED:    { icon: '📋', color: 'bg-blue-50 text-blue-700 border border-blue-100' },
  LEAVE_APPROVED:   { icon: '✅', color: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  LEAVE_REJECTED:   { icon: '❌', color: 'bg-rose-50 text-rose-700 border border-rose-100' },
  APPROVAL_REQUEST: { icon: '⏳', color: 'bg-amber-50 text-amber-700 border border-amber-100' },
  PROJECT_UPDATED:  { icon: '📁', color: 'bg-purple-50 text-purple-700 border border-purple-100' },
  GENERAL:          { icon: '🔔', color: 'bg-slate-100 text-slate-700 border border-slate-200/60' },
};

export const NotificationCenter: React.FC = () => {
  const { supabaseUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pulse, setPulse] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef<number | null>(null);

  const ringBell = () => {
    setPulse(true);
    soundService.playNotificationChime();
    setTimeout(() => setPulse(false), 2400);
  };

  // Fetch unread count on mount and every 30s
  const fetchUnreadCount = async () => {
    try {
      const res = await api.get<{ unreadCount: number }>('/notifications/unread-count');
      const count = res.data.unreadCount;
      if (prevCountRef.current !== null && count > prevCountRef.current) {
        ringBell();
      }
      prevCountRef.current = count;
      setUnreadCount(count);
    } catch (e) { /* silent */ }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get<{ content: Notification[] }>('/notifications?size=15');
      setNotifications(res.data.content || []);
    } catch (e) { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Supabase real-time subscription for instant notifications
  useEffect(() => {
    if (!supabaseUser) return;

    const channel = supabase
      .channel('notifications-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${supabaseUser.id}`,
        },
        (payload) => {
          // New notification arrived — ring the bell, play audio chime, and update count
          setUnreadCount(prev => prev + 1);
          ringBell();
          // If panel is open, prepend the new notification (normalize snake_case DB columns)
          if (isOpen) {
            const raw = payload.new as any;
            const newNotif: Notification = {
              id: raw.id,
              type: raw.type,
              title: raw.title,
              message: raw.message,
              metadata: raw.metadata,
              isRead: raw.isRead ?? raw.is_read ?? false,
              createdAt: raw.createdAt ?? raw.created_at ?? new Date().toISOString(),
            };
            setNotifications(prev => [newNotif, ...prev]);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabaseUser, isOpen]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen) fetchNotifications();
    setIsOpen(prev => !prev);
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) { /* silent */ }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setUnreadCount(prev => Math.max(0, prev - 1));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) { /* silent */ }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Button */}
      <button
        onClick={handleToggle}
        className={`group relative p-2.5 rounded-full transition-all focus:outline-none ${
          isOpen
            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
        }`}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell
          className={`w-5 h-5 transition-colors ${
            pulse
              ? 'animate-bell-ring text-amber-500 dark:text-amber-400'
              : 'group-hover:animate-bell-ring-once'
          }`}
        />
        {unreadCount > 0 && (
          <span
            className={`absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#e50914] text-[10px] font-bold text-white shadow-sm ${
              pulse ? 'animate-bounce ring-2 ring-rose-400' : ''
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-96 max-w-sm sm:max-w-none mx-auto sm:mx-0 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-700 z-[80] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-800 dark:text-slate-200" />
              <h4 className="font-display font-bold text-slate-900 dark:text-white text-sm">Notifications</h4>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-slate-900 dark:text-white hover:underline flex items-center gap-1 font-semibold"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-5 h-5 border-2 border-slate-900 dark:border-white border-t-transparent rounded-full animate-spin" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <BellOff className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">All caught up!</p>
                <p className="text-xs mt-1 text-slate-400">No notifications yet.</p>
              </div>
            ) : (
              notifications.map((n) => {
                const meta = TYPE_STYLES[n.type] || TYPE_STYLES.GENERAL;
                let timeAgo = 'recently';
                try { timeAgo = formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }); } catch (e) { timeAgo = n.createdAt; }

                return (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && markAsRead(n.id)}
                    className={`flex items-start gap-3 px-5 py-3.5 transition-all cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                      !n.isRead ? 'bg-slate-50/80 dark:bg-slate-700/30 font-medium' : ''
                    }`}
                  >
                    {/* Icon */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-base flex-shrink-0 ${meta.color}`}>
                      {meta.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <p className={`text-xs font-semibold leading-snug ${!n.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                          {n.title}
                        </p>
                        {!n.isRead && (
                          <div className="w-2 h-2 rounded-full bg-slate-900 dark:bg-white flex-shrink-0 mt-0.5" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-2.5 bg-slate-50/80 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700">
            <p className="text-[10px] text-center text-slate-400">
              🔴 Real-time notifications enabled
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
