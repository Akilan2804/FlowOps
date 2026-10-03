import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { CheckCircle2, Circle, ExternalLink, Save, AlertCircle, Loader2 } from 'lucide-react';

interface SlackConfig {
  webhookUrl: string;
  enabled: boolean;
  notifyTaskAssigned: boolean;
  notifyLeaveRequest: boolean;
  notifyLeaveApproved: boolean;
  notifyProjectUpdate: boolean;
}

export const IntegrationsPage: React.FC = () => {
  const [config, setConfig] = useState<SlackConfig>({
    webhookUrl: '',
    enabled: false,
    notifyTaskAssigned: true,
    notifyLeaveRequest: true,
    notifyLeaveApproved: true,
    notifyProjectUpdate: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => { loadConfig(); }, []);

  const loadConfig = async () => {
    try {
      const res = await api.get<SlackConfig>('/integrations/slack');
      if (res.data) setConfig(prev => ({ ...prev, ...res.data }));
    } catch (e) { /* silent */ }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage(null);
      await api.post('/integrations/slack', config);
      setMessage({ type: 'success', text: 'Slack integration saved successfully!' });
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to save. Please try again.' });
    } finally { setSaving(false); }
  };

  const handleTest = async () => {
    if (!config.webhookUrl) {
      setMessage({ type: 'error', text: 'Please enter a Webhook URL first.' });
      return;
    }
    try {
      setTesting(true);
      setMessage(null);
      // Trigger a test by temporarily saving and calling a test endpoint if available
      // For now, we save and show a manual guide
      await api.post('/integrations/slack', { ...config, enabled: true });
      setMessage({ type: 'success', text: '✅ Configuration saved! Send a test message from your Slack Workflow Builder to verify.' });
    } catch (e) {
      setMessage({ type: 'error', text: 'Connection test failed. Check your webhook URL.' });
    } finally { setTesting(false); }
  };

  const toggle = (field: keyof SlackConfig) => {
    setConfig(prev => ({ ...prev, [field]: !prev[field] }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Integrations</h1>
        <p className="text-sm text-slate-500 mt-1">Connect FlowOps with your external tools to automate notifications.</p>
      </div>

      {/* Slack Card */}
      <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            {/* Slack logo SVG */}
            <div className="w-12 h-12 rounded-2xl bg-[#4A154B] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 60 60" className="w-7 h-7" fill="none">
                <path d="M22.2 0C19 0 16.4 2.6 16.4 5.8s2.6 5.8 5.8 5.8h5.8V5.8C28 2.6 25.4 0 22.2 0z" fill="#E01E5A"/>
                <path d="M22.2 15.6H5.8C2.6 15.6 0 18.2 0 21.4c0 3.2 2.6 5.8 5.8 5.8h16.4c3.2 0 5.8-2.6 5.8-5.8 0-3.2-2.6-5.8-5.8-5.8z" fill="#E01E5A"/>
                <path d="M60 21.4c0-3.2-2.6-5.8-5.8-5.8s-5.8 2.6-5.8 5.8v5.8h5.8c3.2 0 5.8-2.6 5.8-5.8z" fill="#2EB67D"/>
                <path d="M44.4 32H27.8c-3.2 0-5.8 2.6-5.8 5.8 0 3.2 2.6 5.8 5.8 5.8h16.6c3.2 0 5.8-2.6 5.8-5.8 0-3.2-2.6-5.8-5.8-5.8z" fill="#2EB67D"/>
                <path d="M0 37.8c0 3.2 2.6 5.8 5.8 5.8s5.8-2.6 5.8-5.8v-5.8H5.8C2.6 32 0 34.6 0 37.8z" fill="#ECB22E"/>
                <path d="M16.4 54.2c0 3.2 2.6 5.8 5.8 5.8s5.8-2.6 5.8-5.8V48.4h-5.8c-3.2 0-5.8 2.6-5.8 5.8z" fill="#ECB22E"/>
                <path d="M28 37.8v16.4c0 3.2 2.6 5.8 5.8 5.8 3.2 0 5.8-2.6 5.8-5.8V37.8c0-3.2-2.6-5.8-5.8-5.8-3.2 0-5.8 2.6-5.8 5.8z" fill="#ECB22E"/>
                <path d="M60 37.8c0-3.2-2.6-5.8-5.8-5.8H48.4v5.8c0 3.2 2.6 5.8 5.8 5.8s5.8-2.6 5.8-5.8z" fill="#36C5F0"/>
                <path d="M44.4 0c-3.2 0-5.8 2.6-5.8 5.8v16.4c0 3.2 2.6 5.8 5.8 5.8 3.2 0 5.8-2.6 5.8-5.8V5.8C50.2 2.6 47.6 0 44.4 0z" fill="#36C5F0"/>
                <path d="M38.6 15.6h-5.8c-3.2 0-5.8 2.6-5.8 5.8 0 3.2 2.6 5.8 5.8 5.8h16.4c3.2 0 5.8-2.6 5.8-5.8 0-3.2-2.6-5.8-5.8-5.8H38.6z" fill="#36C5F0"/>
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900">Slack</h2>
              <p className="text-sm text-slate-500">Send real-time FlowOps notifications to your Slack channel.</p>
            </div>
          </div>
          {/* Enable toggle */}
          <button
            onClick={() => toggle('enabled')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.enabled ? 'bg-black' : 'bg-slate-200'}`}
          >
            <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform ${config.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        {/* Webhook URL */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Slack Incoming Webhook URL
          </label>
          <input
            type="url"
            value={config.webhookUrl}
            onChange={e => setConfig(prev => ({ ...prev, webhookUrl: e.target.value }))}
            placeholder="https://hooks.slack.com/services/..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent placeholder-slate-400 transition-all"
          />
          <a
            href="https://api.slack.com/messaging/webhooks"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-slate-400 hover:text-black transition-colors"
          >
            How to get a Webhook URL <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Notification Toggles */}
        <div className="mb-6">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Notify me when...</p>
          <div className="space-y-3">
            {[
              { key: 'notifyLeaveRequest', label: 'A leave request is submitted' },
              { key: 'notifyLeaveApproved', label: 'A leave request is approved or rejected' },
              { key: 'notifyTaskAssigned', label: 'A task is assigned to a team member' },
              { key: 'notifyProjectUpdate', label: 'A project status changes' },
            ].map(({ key, label }) => (
              <div
                key={key}
                onClick={() => toggle(key as keyof SlackConfig)}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <span className="text-sm font-medium text-slate-700">{label}</span>
                {config[key as keyof SlackConfig] ? (
                  <CheckCircle2 className="w-5 h-5 text-black" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Status Message */}
        {message && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-2xl mb-4 text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {message.text}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 bg-black text-white py-3 rounded-full text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Configuration
          </button>
          <button
            onClick={handleTest}
            disabled={testing || !config.webhookUrl}
            className="px-6 py-3 rounded-full border-2 border-slate-200 text-sm font-bold hover:bg-slate-50 transition-colors disabled:opacity-40"
          >
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Test'}
          </button>
        </div>
      </div>

      {/* More integrations placeholder */}
      <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 border-dashed flex flex-col items-center justify-center gap-3 text-center py-12">
        <div className="text-3xl">🔌</div>
        <h3 className="text-base font-bold text-slate-700">More integrations coming soon</h3>
        <p className="text-sm text-slate-400">Notion, Google Calendar, and more are on the way.</p>
      </div>
    </div>
  );
};
