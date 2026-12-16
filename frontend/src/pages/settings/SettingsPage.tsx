import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { supabase } from '../../services/supabaseClient';
import { UserSettings } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { 
  Sun, Moon, Lock, Shield, Save, Bell, Globe, 
  Monitor, Palette, Languages, Clock, Sliders,
  BellOff, BellRing, User, Mail, Calendar, Check, Volume2
} from 'lucide-react';
import { soundService } from '../../services/soundService';

// Reusable toggle switch
const Toggle: React.FC<{ checked: boolean; onChange: () => void; label?: string }> = ({ checked, onChange, label }) => (
  <button
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
      checked ? 'bg-slate-900 dark:bg-white' : 'bg-slate-200 dark:bg-slate-700'
    }`}
    role="switch"
    aria-checked={checked}
    aria-label={label}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-slate-900 transition-transform shadow-sm ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

// Reusable settings row
const SettingRow: React.FC<{ icon: React.ReactNode; title: string; description: string; children: React.ReactNode }> = ({
  icon, title, description, children
}) => (
  <div className="flex items-center justify-between py-4 border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <div className="flex items-center gap-3 flex-1 min-w-0 mr-4">
      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

// Section card
const Section: React.FC<{ title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode }> = ({
  title, subtitle, icon, children
}) => (
  <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-700 p-6 shadow-sm">
    <div className="flex items-center gap-3 mb-2">
      {icon && <div className="w-9 h-9 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl flex items-center justify-center">{icon}</div>}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
    </div>
    <div className="mt-4">{children}</div>
  </div>
);

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [settings, setSettingsState] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Extra local settings stored in localStorage
  const [compactMode, setCompactMode] = useState(() => localStorage.getItem('fo_compact') === 'true');
  const [language, setLanguage] = useState(() => localStorage.getItem('fo_language') || 'en');
  const [timezone, setTimezone] = useState(() => localStorage.getItem('fo_timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [weekStart, setWeekStart] = useState(() => localStorage.getItem('fo_weekstart') || 'monday');
  const [dateFormat, setDateFormat] = useState(() => localStorage.getItem('fo_dateformat') || 'DD/MM/YYYY');
  const [soundNotif, setSoundNotif] = useState(() => localStorage.getItem('fo_sound') !== 'false');
  const [desktopNotif, setDesktopNotif] = useState(() => typeof Notification !== 'undefined' && Notification.permission === 'granted');
  const [autoRefresh, setAutoRefresh] = useState(() => localStorage.getItem('fo_autorefresh') !== 'false');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get<UserSettings>('/settings');
        setSettingsState(res.data);
      } catch {
        setSettingsState({
          theme,
          notificationEmail: true,
          notificationPush: true,
          notificationTaskAssigned: true,
          notificationProjectUpdates: true,
          notificationDeadlineReminders: true,
          notificationApprovalUpdates: true,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggle = (key: keyof UserSettings) => {
    if (!settings) return;
    setSettingsState(prev => prev ? { ...prev, [key]: !prev[key] } : null);
  };

  const handleSave = async () => {
    if (!settings) return;
    try {
      setSaving(true);
      await api.put('/settings', settings);
      // Persist local settings
      localStorage.setItem('fo_compact', String(compactMode));
      localStorage.setItem('fo_language', language);
      localStorage.setItem('fo_timezone', timezone);
      localStorage.setItem('fo_weekstart', weekStart);
      localStorage.setItem('fo_dateformat', dateFormat);
      localStorage.setItem('fo_sound', String(soundNotif));
      localStorage.setItem('fo_autorefresh', String(autoRefresh));
      showToast('✅ Settings saved successfully!');
    } catch {
      showToast('❌ Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    if (settings) setSettingsState({ ...settings, theme: newTheme });
  };

  const requestDesktopNotif = async () => {
    if (typeof Notification === 'undefined') {
      showToast('❌ Desktop notifications are not supported in this browser.');
      return;
    }
    if (Notification.permission === 'granted') {
      setDesktopNotif(false);
    } else {
      const perm = await Notification.requestPermission();
      setDesktopNotif(perm === 'granted');
      if (perm === 'granted') showToast('🔔 Desktop notifications enabled!');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !currentPassword) return showToast('❌ Please fill in all password fields.');
    if (newPassword !== confirmPassword) return showToast('❌ New passwords do not match.');
    if (newPassword.length < 8) return showToast('❌ Password must be at least 8 characters.');
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      showToast('✅ Password updated successfully!');
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err: any) {
      showToast('❌ ' + (err?.message || 'Failed to update password.'));
    }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-24 right-8 z-50 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-800 dark:border-slate-200">
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          {toastMsg}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Settings & Preferences</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account, appearance, notifications, and more.</p>
      </div>

      {/* APPEARANCE */}
      <Section title="Appearance" subtitle="Visual theme and display preferences" icon={<Palette className="w-4 h-4" />}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-5">
          <div
            onClick={() => handleThemeChange('light')}
            className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
              theme === 'light' ? 'border-slate-900 bg-slate-50' : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-amber-100 text-amber-600 rounded-xl">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Light Mode</h4>
              <p className="text-[11px] text-slate-500 font-medium">Clean & bright</p>
            </div>
            {theme === 'light' && <Check className="w-4 h-4 text-slate-900 ml-auto" />}
          </div>

          <div
            onClick={() => handleThemeChange('dark')}
            className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
              theme === 'dark' ? 'border-slate-400 bg-slate-900 text-white' : 'border-slate-200 dark:border-slate-600 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-slate-700 text-slate-200 rounded-xl">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900 dark:text-white'}`}>Dark Mode</h4>
              <p className={`text-[11px] font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Easy on the eyes</p>
            </div>
            {theme === 'dark' && <Check className="w-4 h-4 text-white ml-auto" />}
          </div>
        </div>

        <SettingRow icon={<Monitor className="w-4 h-4" />} title="Compact View" description="Reduce spacing to fit more content on screen">
          <Toggle checked={compactMode} onChange={() => setCompactMode(p => !p)} />
        </SettingRow>
      </Section>

      {/* LANGUAGE & REGION */}
      <Section title="Language & Region" subtitle="Localization preferences" icon={<Globe className="w-4 h-4" />}>
        <SettingRow icon={<Languages className="w-4 h-4" />} title="Language" description="Interface display language">
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white border-0 rounded-xl px-3 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="hi">हिन्दी</option>
            <option value="ta">தமிழ்</option>
          </select>
        </SettingRow>
        <SettingRow icon={<Clock className="w-4 h-4" />} title="Time Zone" description="Your local time zone for dates and reminders">
          <select
            value={timezone}
            onChange={e => setTimezone(e.target.value)}
            className="text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white border-0 rounded-xl px-3 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white max-w-[160px]"
          >
            <option value="Asia/Kolkata">India (IST)</option>
            <option value="America/New_York">New York (EST)</option>
            <option value="America/Los_Angeles">Los Angeles (PST)</option>
            <option value="Europe/London">London (GMT)</option>
            <option value="Europe/Paris">Paris (CET)</option>
            <option value="Asia/Dubai">Dubai (GST)</option>
            <option value="Asia/Singapore">Singapore (SGT)</option>
          </select>
        </SettingRow>
        <SettingRow icon={<Calendar className="w-4 h-4" />} title="Date Format" description="How dates appear throughout the app">
          <select
            value={dateFormat}
            onChange={e => setDateFormat(e.target.value)}
            className="text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white border-0 rounded-xl px-3 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </SettingRow>
        <SettingRow icon={<Calendar className="w-4 h-4" />} title="Week Starts On" description="First day of the week in calendars">
          <select
            value={weekStart}
            onChange={e => setWeekStart(e.target.value)}
            className="text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white border-0 rounded-xl px-3 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
          >
            <option value="monday">Monday</option>
            <option value="sunday">Sunday</option>
          </select>
        </SettingRow>
      </Section>

      {/* NOTIFICATIONS */}
      <Section title="Notification Preferences" subtitle="Control when and how you receive alerts" icon={<Bell className="w-4 h-4" />}>
        <SettingRow icon={<BellRing className="w-4 h-4" />} title="Task Assignments" description="Notified when a new task is assigned to you">
          <Toggle checked={!!settings?.notificationTaskAssigned} onChange={() => handleToggle('notificationTaskAssigned')} />
        </SettingRow>
        <SettingRow icon={<Bell className="w-4 h-4" />} title="Project Updates" description="Status changes in your projects">
          <Toggle checked={!!settings?.notificationProjectUpdates} onChange={() => handleToggle('notificationProjectUpdates')} />
        </SettingRow>
        <SettingRow icon={<Clock className="w-4 h-4" />} title="Deadline Reminders" description="Upcoming and overdue task alerts">
          <Toggle checked={!!settings?.notificationDeadlineReminders} onChange={() => handleToggle('notificationDeadlineReminders')} />
        </SettingRow>
        <SettingRow icon={<Check className="w-4 h-4" />} title="Approval Updates" description="Leave & approval request decisions">
          <Toggle checked={!!settings?.notificationApprovalUpdates} onChange={() => handleToggle('notificationApprovalUpdates')} />
        </SettingRow>
        <SettingRow icon={<Mail className="w-4 h-4" />} title="Email Notifications" description="Receive important updates via email">
          <Toggle checked={!!settings?.notificationEmail} onChange={() => handleToggle('notificationEmail')} />
        </SettingRow>
        <SettingRow icon={<Volume2 className="w-4 h-4" />} title="Sound Chimes & Effects" description="Play pleasant audio chimes on real-time alerts and task completions">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => soundService.playNotificationChime()}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
              title="Test audio chime"
            >
              Test Chime
            </button>
            <Toggle 
              checked={soundNotif} 
              onChange={() => {
                const next = !soundNotif;
                setSoundNotif(next);
                soundService.setEnabled(next);
                localStorage.setItem('fo_sound', next ? 'true' : 'false');
                if (next) soundService.playNotificationChime();
              }} 
            />
          </div>
        </SettingRow>
        <SettingRow icon={<Monitor className="w-4 h-4" />} title="Desktop Notifications" description={desktopNotif ? 'Enabled — click to disable' : 'Allow browser push notifications'}>
          <Toggle checked={desktopNotif} onChange={requestDesktopNotif} />
        </SettingRow>
      </Section>

      {/* WORKSPACE */}
      <Section title="Workspace Behavior" subtitle="Productivity and workflow preferences" icon={<Sliders className="w-4 h-4" />}>
        <SettingRow icon={<RefreshCwIcon />} title="Auto-Refresh Dashboard" description="Automatically refresh dashboard stats every 5 minutes">
          <Toggle checked={autoRefresh} onChange={() => setAutoRefresh(p => !p)} />
        </SettingRow>
      </Section>

      {/* ACCOUNT */}
      <Section title="Account Information" subtitle="Your profile details" icon={<User className="w-4 h-4" />}>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Full Name</span>
            <span className="font-semibold text-slate-900 dark:text-white">{user?.fullName || '—'}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Email</span>
            <span className="font-semibold text-slate-900 dark:text-white">{user?.email || '—'}</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Role</span>
            <span className="font-semibold text-slate-900 dark:text-white capitalize">{user?.role?.toLowerCase() || '—'}</span>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
          <Button variant="outline" onClick={() => navigate('/profile')} icon={<User className="w-4 h-4" />}>
            Edit Full Profile
          </Button>
        </div>
      </Section>

      {/* SECURITY */}
      <Section title="Security & Credentials" subtitle="Manage your password and account security" icon={<Shield className="w-4 h-4" />}>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            icon={<Lock className="w-4 h-4" />}
            placeholder="Your current password"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              icon={<Shield className="w-4 h-4" />}
              placeholder="Min. 8 characters"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              icon={<Shield className="w-4 h-4" />}
              placeholder="Repeat new password"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="secondary">Update Password</Button>
          </div>
        </form>
      </Section>

      {/* SAVE BUTTON */}
      <div className="flex justify-end pt-2">
        <Button onClick={handleSave} isLoading={saving} icon={<Save className="w-4 h-4" />}>
          Save All Settings
        </Button>
      </div>
    </div>
  );
};

// inline icon to avoid import duplication
const RefreshCwIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <path d="M8 16H3v5" />
  </svg>
);
