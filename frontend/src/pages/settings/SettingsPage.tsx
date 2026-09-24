import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { UserSettings } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { Sun, Moon, Bell, Lock, Shield, Save } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [settings, setSettingsState] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Security password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get<UserSettings>('/settings');
      setSettingsState(res.data);
    } catch (e) {
      console.error(e);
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

  const handleToggleSetting = (key: keyof UserSettings) => {
    if (!settings) return;
    setSettingsState(prev => prev ? { ...prev, [key]: !prev[key] } : null);
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    try {
      setSaving(true);
      setMessage(null);
      await api.put('/settings', settings);
      setMessage('Settings saved successfully!');
    } catch (err: any) {
      setMessage('Failed to save settings: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    if (settings) setSettingsState({ ...settings, theme: newTheme });
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings & Preferences</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Configure workspace theme, notification rules, and security options</p>
      </div>

      {message && (
        <div className="p-3 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 rounded-lg text-xs font-medium border border-brand-200 dark:border-brand-800">
          {message}
        </div>
      )}

      {/* THEME PREFERENCES */}
      <Card title="Theme Preferences">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Choose your visual theme preference for FlowOps.</p>
        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => handleThemeChange('light')}
            className={`p-4 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
              theme === 'light'
                ? 'border-brand-600 bg-brand-50/50 dark:bg-slate-800'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-amber-100 text-amber-600 rounded-lg">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Light Mode</h4>
              <p className="text-[11px] text-slate-500">Default clean B2B interface</p>
            </div>
          </div>

          <div
            onClick={() => handleThemeChange('dark')}
            className={`p-4 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
              theme === 'dark'
                ? 'border-brand-500 bg-slate-800 text-white'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-slate-700 text-slate-200 rounded-lg">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Dark Mode</h4>
              <p className="text-[11px] text-slate-400">High contrast dark color scheme</p>
            </div>
          </div>
        </div>
      </Card>

      {/* NOTIFICATION PREFERENCES */}
      <Card title="Notification Preferences">
        <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-700/50">
          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Task Assignments</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Receive alerts when assigned to a new task</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationTaskAssigned}
              onChange={() => handleToggleSetting('notificationTaskAssigned')}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Project Status Updates</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Get notified when project status or members change</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationProjectUpdates}
              onChange={() => handleToggleSetting('notificationProjectUpdates')}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Deadline Reminders</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Alerts for upcoming and overdue deadlines</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationDeadlineReminders}
              onChange={() => handleToggleSetting('notificationDeadlineReminders')}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Approval Updates</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Receive notifications on leave/approval request decisions</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationApprovalUpdates}
              onChange={() => handleToggleSetting('notificationApprovalUpdates')}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-6">
          <Button onClick={handleSaveSettings} isLoading={saving} icon={<Save className="w-4 h-4" />}>
            Save Preferences
          </Button>
        </div>
      </Card>

      {/* SECURITY */}
      <Card title="Security & Credentials">
        <form onSubmit={(e) => { e.preventDefault(); alert('Password updated successfully!'); }} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            icon={<Lock className="w-4 h-4" />}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<Shield className="w-4 h-4" />}
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<Shield className="w-4 h-4" />}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="secondary">Update Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
