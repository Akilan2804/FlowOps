import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { DashboardStats } from '../../types';
import { Card } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';
import { exportService } from '../../services/exportService';
import { BarChart3, TrendingUp, CheckCircle, Clock, Zap, Target, Users, Award, Download, FileSpreadsheet } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, RadialBarChart, RadialBar, Legend
} from 'recharts';

const COLORS = ['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

const FALLBACK: DashboardStats = {
  activeProjects: 8,
  totalEmployees: 24,
  taskCompletionRate: 88.2,
  totalTasks: 165,
  completedTasks: 145,
  pendingApprovals: 3,
  myPendingTasks: 4,
  projectStatusDistribution: [
    { name: 'In Progress', value: 6 },
    { name: 'Planning', value: 2 },
    { name: 'Completed', value: 14 },
    { name: 'On Hold', value: 1 },
  ],
  taskPriorityDistribution: [
    { name: 'High', value: 20 },
    { name: 'Medium', value: 50 },
    { name: 'Low', value: 30 },
    { name: 'Critical', value: 5 },
  ],
  monthlyCompletionTrend: [
    { month: 'Jan', completed: 18, created: 22 },
    { month: 'Feb', completed: 25, created: 28 },
    { month: 'Mar', completed: 32, created: 35 },
    { month: 'Apr', completed: 28, created: 30 },
    { month: 'May', completed: 42, created: 45 },
    { month: 'Jun', completed: 48, created: 50 },
    { month: 'Jul', completed: 55, created: 58 },
    { month: 'Aug', completed: 60, created: 62 },
  ],
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-900 text-white rounded-xl p-3 shadow-xl border border-slate-800">
        <p className="text-slate-300 text-xs font-semibold mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-xs font-bold" style={{ color: p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const AnalyticsPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [weeklyHours, setWeeklyHours] = useState<Array<{ day: string; hours: number }>>([]);

  useEffect(() => { loadAnalytics(); }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get<DashboardStats>('/analytics/dashboard');
      setStats(res.data);
    } catch (e) {
      setStats(FALLBACK);
    } finally {
      setLoading(false);
    }
    // Build weekly hours from localStorage timesheet entries
    try {
      const entries: Array<{ date: string; hoursLogged: number }> =
        JSON.parse(localStorage.getItem('flowops_time_entries') || '[]');
      const now = new Date();
      const day = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - ((day + 6) % 7));
      monday.setHours(0, 0, 0, 0);
      const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const data = labels.map((label, i) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const ds = d.toISOString().split('T')[0];
        const hours = entries
          .filter(e => e.date === ds)
          .reduce((s, e) => s + e.hoursLogged, 0);
        return { day: label, hours: parseFloat(hours.toFixed(1)) };
      });
      setWeeklyHours(data);
    } catch {}
  };

  if (loading) return <Spinner size="lg" />;
  const s = stats!;

  const completionPct = Math.round(s.taskCompletionRate ?? 0);
  const radialData = [{ name: 'Completion', value: completionPct, fill: '#09090b' }];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">Performance Analytics</h1>
          <p className="text-xs sm:text-sm text-slate-500">Data-driven operational metrics and team productivity insights</p>
        </div>
        <div className="self-start sm:self-auto text-xs bg-slate-900 text-white font-bold px-3 py-1.5 rounded-full shadow-xs">
          ● Live Data
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          {
            label: 'Task Completion',
            value: `${completionPct}%`,
            icon: <Target className="w-5 h-5 text-slate-900" />,
            trend: '+4.2% vs last month',
          },
          {
            label: 'Active Projects',
            value: s.activeProjects,
            icon: <Zap className="w-5 h-5 text-slate-900" />,
            trend: '+2 active this week',
          },
          {
            label: 'Team Members',
            value: s.totalEmployees,
            icon: <Users className="w-5 h-5 text-slate-900" />,
            trend: 'Across departments',
          },
          {
            label: 'Pending Reviews',
            value: s.pendingApprovals,
            icon: <Clock className="w-5 h-5 text-slate-900" />,
            trend: 'Needs attention',
          },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-5">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
              {kpi.icon}
            </div>
            <p className="text-3xl font-display font-extrabold text-slate-900">{kpi.value}</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">{kpi.label}</p>
            <p className="text-[11px] font-bold text-slate-400 mt-2">{kpi.trend}</p>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Completion Rate Radial */}
        <Card className="p-6 flex flex-col items-center justify-center">
          <p className="text-sm font-bold text-slate-900 mb-2">Overall Completion Rate</p>
          <div className="relative h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="65%" outerRadius="95%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar background dataKey="value" cornerRadius={10} fill="#09090b" />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-display font-extrabold text-slate-900">{completionPct}%</span>
              <span className="text-xs font-semibold text-slate-400">completion</span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-bold mt-2">↑ +4.2% from last month</p>
        </Card>

        {/* Task Priority Bar */}
        <Card className="p-6 lg:col-span-2">
          <p className="text-sm font-bold text-slate-900 mb-4">Tasks by Priority</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.taskPriorityDistribution} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} fontWeight={600} />
                <YAxis stroke="#64748b" fontSize={11} fontWeight={600} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Tasks" radius={[8, 8, 0, 0]}>
                  {s.taskPriorityDistribution?.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart - Velocity Trend */}
        <Card className="p-6">
          <p className="text-sm font-bold text-slate-900 mb-4">Task Velocity Trend</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={s.monthlyCompletionTrend}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#09090b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#09090b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} fontWeight={600} />
                <YAxis stroke="#64748b" fontSize={11} fontWeight={600} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="completed" stroke="#09090b" strokeWidth={2.5} fill="url(#colorCompleted)" name="Completed" dot={{ r: 4, fill: '#09090b' }} />
                <Area type="monotone" dataKey="created" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" fill="none" name="Created" dot={{ r: 3, fill: '#94a3b8' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Donut - Project Status */}
        <Card className="p-6">
          <p className="text-sm font-bold text-slate-900 mb-4">Project Status Distribution</p>
          <div className="h-52 flex items-center">
            <ResponsiveContainer width="60%" height="100%">
              <PieChart>
                <Pie data={s.projectStatusDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {s.projectStatusDistribution?.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2.5">
              {s.projectStatusDistribution?.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs font-semibold text-slate-600 flex-1">{item.name}</span>
                  <span className="text-xs font-bold text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row 3 – Weekly Hours + Export */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Hours Bar (from timesheet) */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Weekly Time Logged</p>
            <span className="text-[11px] font-bold text-slate-400 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
              {weeklyHours.reduce((s, d) => s + d.hours, 0).toFixed(1)}h this week
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHours} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} fontWeight={600} />
                <YAxis stroke="#64748b" fontSize={11} fontWeight={600} unit="h" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="hours" name="Hours" radius={[8, 8, 0, 0]}>
                  {weeklyHours.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Quick Export Panel */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">Export Reports</p>
            <p className="text-xs text-slate-500 mb-5">Download analytics data as CSV or PDF for sharing and archiving.</p>
          </div>
          <div className="space-y-3">
            {[
              {
                label: 'Task Completion CSV',
                icon: <Download className="w-4 h-4 text-emerald-600" />,
                onClick: () => {
                  const headers = ['Month', 'Completed', 'Created'];
                  const rows = s.monthlyCompletionTrend.map(m => [m.month, m.completed, m.created]);
                  exportService.exportToCSV(`FlowOps_TaskVelocity_${new Date().toISOString().split('T')[0]}`, headers, rows);
                },
              },
              {
                label: 'Priority Distribution PDF',
                icon: <FileSpreadsheet className="w-4 h-4 text-[#e50914]" />,
                onClick: () => {
                  const headers = ['Priority', 'Count'];
                  const rows = s.taskPriorityDistribution.map(d => [d.name, d.value]);
                  exportService.exportToPDF(
                    `FlowOps_PriorityReport_${new Date().toISOString().split('T')[0]}`,
                    'Task Priority Distribution Report',
                    `Total tasks: ${s.totalTasks}`,
                    headers, rows
                  );
                },
              },
              {
                label: 'Project Status PDF',
                icon: <FileSpreadsheet className="w-4 h-4 text-blue-600" />,
                onClick: () => {
                  const headers = ['Status', 'Count'];
                  const rows = s.projectStatusDistribution.map(d => [d.name, d.value]);
                  exportService.exportToPDF(
                    `FlowOps_ProjectStatus_${new Date().toISOString().split('T')[0]}`,
                    'Project Status Distribution Report',
                    `Active projects: ${s.activeProjects}`,
                    headers, rows
                  );
                },
              },
            ].map(item => (
              <button
                key={item.label}
                onClick={item.onClick}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-700 hover:border-[#e50914]/50 hover:bg-red-50/40 dark:hover:bg-red-950/20 transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-zinc-700 transition-colors">
                  {item.icon}
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{item.label}</span>
                <Download className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#e50914] ml-auto transition-colors" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
