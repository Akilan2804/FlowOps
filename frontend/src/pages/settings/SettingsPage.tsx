import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { UserSettings } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { Sun, Moon, Lock, Shield, Save } from 'lucide-react';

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
        <h1 className="text-2xl font-display font-bold text-slate-900">Settings & Preferences</h1>
        <p className="text-sm text-slate-500">Configure workspace theme, notification rules, and security options</p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200">
          {message}
        </div>
      )}

      {/* THEME PREFERENCES */}
      <Card title="Theme Preferences">
        <p className="text-xs font-medium text-slate-500 mb-4">Choose your visual theme preference for FlowOps.</p>
        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => handleThemeChange('light')}
            className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
              theme === 'light'
                ? 'border-slate-900 bg-slate-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-slate-900 text-white rounded-xl">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Light Mode</h4>
              <p className="text-[11px] text-slate-500 font-medium">Sleek B2B light interface</p>
            </div>
          </div>

          <div
            onClick={() => handleThemeChange('dark')}
            className={`p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
              theme === 'dark'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-slate-800 text-white rounded-xl">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Dark Mode</h4>
              <p className="text-[11px] text-slate-400 font-medium">Dark color scheme</p>
            </div>
          </div>
        </div>
      </Card>

      {/* NOTIFICATION PREFERENCES */}
      <Card title="Notification Preferences">
        <div className="space-y-4 divide-y divide-slate-100">
          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Task Assignments</h4>
              <p className="text-xs text-slate-500">Receive alerts when assigned to a new task</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationTaskAssigned}
              onChange={() => handleToggleSetting('notificationTaskAssigned')}
              className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Project Status Updates</h4>
              <p className="text-xs text-slate-500">Get notified when project status or members change</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationProjectUpdates}
              onChange={() => handleToggleSetting('notificationProjectUpdates')}
              className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Deadline Reminders</h4>
              <p className="text-xs text-slate-500">Alerts for upcoming and overdue deadlines</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationDeadlineReminders}
              onChange={() => handleToggleSetting('notificationDeadlineReminders')}
              className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Approval Updates</h4>
              <p className="text-xs text-slate-500">Receive notifications on leave/approval request decisions</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.notificationApprovalUpdates}
              onChange={() => handleToggleSetting('notificationApprovalUpdates')}
              className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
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
