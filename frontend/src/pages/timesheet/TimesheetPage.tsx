import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { TimeEntry, Project, Task } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportService } from '../../services/exportService';
import {
  Clock, Plus, Calendar, Briefcase, CheckSquare,
  Timer, TrendingUp, Download, FileSpreadsheet, Trash2, Edit2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

/* ────────────────────────────────────────────────────
   Local‑storage helpers (offline-ready fallback)
   When a backend /time-entries endpoint exists, swap
   these with api.get / api.post / api.delete calls.
──────────────────────────────────────────────────── */
const LS_KEY = 'flowops_time_entries';

const loadEntries = (): TimeEntry[] => {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveEntries = (entries: TimeEntry[]) => {
  localStorage.setItem(LS_KEY, JSON.stringify(entries));
};

/* ── Stat helpers ─────────────────────────────── */
const todayStr = () => new Date().toISOString().split('T')[0];

const getWeekRange = () => {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { monday, sunday };
};

const isThisWeek = (dateStr: string) => {
  const d = new Date(dateStr);
  const { monday, sunday } = getWeekRange();
  return d >= monday && d <= sunday;
};

const isThisMonth = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
};

/* ── Week bar data ───────────────────────────── */
const buildWeekData = (entries: TimeEntry[]) => {
  const { monday } = getWeekRange();
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return dayLabels.map((label, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const ds = date.toISOString().split('T')[0];
    const hours = entries
      .filter(e => e.date === ds)
      .reduce((sum, e) => sum + e.hoursLogged, 0);
    return { day: label, hours: parseFloat(hours.toFixed(1)) };
  });
};

const BAR_COLORS = ['#e50914', '#f87171', '#fb923c', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-900 text-white rounded-xl p-3 shadow-xl border border-slate-800 text-xs">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        <p className="font-extrabold text-[#e50914]">{payload[0].value}h logged</p>
      </div>
    );
  }
  return null;
};

/* ═══════════════════════════════════════════════════
   Main Component
═══════════════════════════════════════════════════ */
export const TimesheetPage: React.FC = () => {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<TimeEntry | null>(null);
  const [formDesc, setFormDesc] = useState('');
  const [formDate, setFormDate] = useState(todayStr());
  const [formHours, setFormHours] = useState('');
  const [formProjectId, setFormProjectId] = useState('');
  const [formTaskId, setFormTaskId] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Filter
  const [filterProject, setFilterProject] = useState('');
  const [filterWeekOnly, setFilterWeekOnly] = useState(false);

  /* ── load ─────────────────────────────────── */
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, taskRes] = await Promise.all([
        api.get<{ content: Project[] }>('/projects?size=100'),
        api.get<{ content: Task[] }>('/tasks?size=200'),
      ]);
      setProjects(projRes.data.content || []);
      setTasks(taskRes.data.content || []);
    } catch {
      /* ignore – entries still work from localStorage */
    }
    setEntries(loadEntries());
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── CRUD ─────────────────────────────────── */
  const openCreate = () => {
    setEditEntry(null);
    setFormDesc('');
    setFormDate(todayStr());
    setFormHours('');
    setFormProjectId('');
    setFormTaskId('');
    setIsModalOpen(true);
  };

  const openEdit = (entry: TimeEntry) => {
    setEditEntry(entry);
    setFormDesc(entry.description);
    setFormDate(entry.date);
    setFormHours(String(entry.hoursLogged));
    setFormProjectId(entry.projectId || '');
    setFormTaskId(entry.taskId || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    const project = projects.find(p => p.id === formProjectId);
    const task = tasks.find(t => t.id === formTaskId);
    const hours = parseFloat(formHours);

    const all = loadEntries();
    if (editEntry) {
      const updated = all.map(en =>
        en.id === editEntry.id
          ? {
              ...en,
              description: formDesc,
              date: formDate,
              hoursLogged: hours,
              projectId: formProjectId || undefined,
              projectName: project?.name,
              taskId: formTaskId || undefined,
              taskTitle: task?.title,
            }
          : en
      );
      saveEntries(updated);
      setEntries(updated);
    } else {
      const newEntry: TimeEntry = {
        id: `te_${Date.now()}`,
        userId: 'me',
        description: formDesc,
        date: formDate,
        hoursLogged: hours,
        projectId: formProjectId || undefined,
        projectName: project?.name,
        taskId: formTaskId || undefined,
        taskTitle: task?.title,
        createdAt: new Date().toISOString(),
      };
      const updated = [newEntry, ...all];
      saveEntries(updated);
      setEntries(updated);
    }
    setFormLoading(false);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this time entry?')) return;
    const updated = loadEntries().filter(e => e.id !== id);
    saveEntries(updated);
    setEntries(updated);
  };

  /* ── derived stats ────────────────────────── */
  const weekEntries = entries.filter(e => isThisWeek(e.date));
  const monthEntries = entries.filter(e => isThisMonth(e.date));
  const weekHours = weekEntries.reduce((s, e) => s + e.hoursLogged, 0);
  const monthHours = monthEntries.reduce((s, e) => s + e.hoursLogged, 0);

  // avg hours per day (days worked this month)
  const daySet = new Set(monthEntries.map(e => e.date));
  const avgPerDay = daySet.size > 0 ? (monthHours / daySet.size).toFixed(1) : '0';

  // top project this month
  const projMap: Record<string, number> = {};
  monthEntries.forEach(e => {
    const key = e.projectName || 'Standalone';
    projMap[key] = (projMap[key] || 0) + e.hoursLogged;
  });
  const topProject = Object.entries(projMap).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  const weekData = buildWeekData(entries);

  /* ── filtered view ────────────────────────── */
  const filtered = entries
    .filter(e => !filterProject || e.projectId === filterProject)
    .filter(e => !filterWeekOnly || isThisWeek(e.date))
    .sort((a, b) => b.date.localeCompare(a.date));

  /* ── export ────────────────────────────────── */
  const handleExportCSV = () => {
    const headers = ['Date', 'Description', 'Project', 'Task', 'Hours'];
    const rows = filtered.map(e => [e.date, e.description, e.projectName || '—', e.taskTitle || '—', e.hoursLogged]);
    exportService.exportToCSV(`FlowOps_Timesheet_${todayStr()}`, headers, rows);
  };

  const handleExportPDF = () => {
    const headers = ['Date', 'Description', 'Project', 'Task', 'Hours'];
    const rows = filtered.map(e => [e.date, e.description, e.projectName || '—', e.taskTitle || '—', e.hoursLogged]);
    exportService.exportToPDF(
      `FlowOps_Timesheet_${todayStr()}`,
      'Employee Timesheet Report',
      `Total entries: ${filtered.length} • Week: ${weekHours.toFixed(1)}h • Month: ${monthHours.toFixed(1)}h`,
      headers,
      rows
    );
  };

  /* ── render ────────────────────────────────── */
  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">Time Tracking</h1>
          <p className="text-xs sm:text-sm text-slate-500">Log and review your work hours across projects and tasks</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2">
          <div className="flex items-center justify-end gap-1.5 shrink-0">
            <Button variant="outline" size="sm" icon={<Download className="w-4 h-4 text-emerald-600 shrink-0" />} onClick={handleExportCSV} className="px-3 py-1.5">
              <span className="hidden sm:inline">Export </span>CSV
            </Button>
            <Button variant="outline" size="sm" icon={<FileSpreadsheet className="w-4 h-4 text-[#e50914] shrink-0" />} onClick={handleExportPDF} className="px-3 py-1.5">
              <span className="hidden sm:inline">Export </span>PDF
            </Button>
          </div>
          <Button icon={<Plus className="w-4 h-4 shrink-0" />} onClick={openCreate} className="w-full sm:w-auto justify-center shadow-md shadow-[#e50914]/20">
            Log Time
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'This Week', value: `${weekHours.toFixed(1)}h`, icon: <Clock className="w-5 h-5 text-[#e50914]" />, sub: `${weekEntries.length} entries` },
          { label: 'This Month', value: `${monthHours.toFixed(1)}h`, icon: <Calendar className="w-5 h-5 text-blue-600" />, sub: `${daySet.size} days logged` },
          { label: 'Avg / Day', value: `${avgPerDay}h`, icon: <TrendingUp className="w-5 h-5 text-emerald-600" />, sub: 'This month' },
          { label: 'Top Project', value: topProject, icon: <Briefcase className="w-5 h-5 text-purple-600" />, sub: 'Most logged this month' },
        ].map(kpi => (
          <Card key={kpi.label} className="p-5">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
              {kpi.icon}
            </div>
            <p className="text-2xl font-display font-extrabold text-slate-900 dark:text-white truncate">{kpi.value}</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">{kpi.label}</p>
            <p className="text-[11px] font-bold text-slate-400 mt-1">{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Weekly Bar Chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-bold text-slate-900 dark:text-white">This Week's Hours</p>
          <Badge variant="info" size="sm">{weekHours.toFixed(1)}h total</Badge>
        </div>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={11} fontWeight={600} />
              <YAxis stroke="#64748b" fontSize={11} fontWeight={600} unit="h" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                {weekData.map((_, i) => (
                  <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Filters + Entries Table */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <p className="text-sm font-bold text-slate-900 dark:text-white">Time Log Entries</p>
          <div className="flex flex-wrap gap-3 items-center">
            <Select
              value={filterProject}
              onChange={e => setFilterProject(e.target.value)}
              options={[
                { value: '', label: 'All Projects' },
                ...projects.map(p => ({ value: p.id, label: p.name })),
              ]}
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filterWeekOnly}
                onChange={e => setFilterWeekOnly(e.target.checked)}
                className="w-4 h-4 accent-[#e50914]"
              />
              This week only
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No time entries yet"
            description="Start logging your hours to build a complete productivity picture."
            action={<Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Log First Entry</Button>}
          />
        ) : (
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {filtered.map(entry => (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 hover:border-slate-300 dark:hover:border-zinc-600 transition-all group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#e50914]/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Timer className="w-4 h-4 text-[#e50914]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{entry.description}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {entry.projectName && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <Briefcase className="w-3 h-3" /> {entry.projectName}
                        </span>
                      )}
                      {entry.taskTitle && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <CheckSquare className="w-3 h-3" /> {entry.taskTitle}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                        <Calendar className="w-3 h-3" /> {entry.date}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                  <span className="text-xl font-display font-extrabold text-slate-900 dark:text-white">
                    {entry.hoursLogged}h
                  </span>
                  <button
                    onClick={() => openEdit(entry)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors opacity-0 group-hover:opacity-100"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Log Time Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editEntry ? 'Edit Time Entry' : 'Log Time'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Description *"
            placeholder="What did you work on?"
            value={formDesc}
            onChange={e => setFormDesc(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date *"
              type="date"
              value={formDate}
              onChange={e => setFormDate(e.target.value)}
              required
            />
            <Input
              label="Hours *"
              type="number"
              step="0.25"
              min="0.25"
              max="24"
              placeholder="e.g. 2.5"
              value={formHours}
              onChange={e => setFormHours(e.target.value)}
              required
            />
          </div>
          <Select
            label="Project (optional)"
            value={formProjectId}
            onChange={e => { setFormProjectId(e.target.value); setFormTaskId(''); }}
            options={[
              { value: '', label: 'No Project' },
              ...projects.map(p => ({ value: p.id, label: p.name })),
            ]}
          />
          {formProjectId && (
            <Select
              label="Task (optional)"
              value={formTaskId}
              onChange={e => setFormTaskId(e.target.value)}
              options={[
                { value: '', label: 'No Specific Task' },
                ...tasks
                  .filter(t => t.projectId === formProjectId)
                  .map(t => ({ value: t.id, label: t.title })),
              ]}
            />
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={formLoading}>
              {editEntry ? 'Save Changes' : 'Log Time'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
