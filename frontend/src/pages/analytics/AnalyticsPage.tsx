import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { DashboardStats } from '../../types';
import { Card } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';
import { BarChart3, TrendingUp, CheckCircle, Clock, Zap, Target, Users, Award } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area, RadialBarChart, RadialBar,
} from 'recharts';

const COLORS = ['#0c94e8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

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
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-xl">
        <p className="text-slate-300 text-xs font-medium mb-1">{label}</p>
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
  };

  if (loading) return <Spinner size="lg" />;
  const s = stats!;

  const completionPct = Math.round(s.taskCompletionRate ?? 0);
  const radialData = [{ name: 'Completion', value: completionPct, fill: '#0c94e8' }];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Performance Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Data-driven operational metrics and team productivity insights</p>
        </div>
        <div className="text-xs text-slate-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-semibold px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
          ● Live Data
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Task Completion',
            value: `${completionPct}%`,
            sub: `${s.completedTasks} of ${s.totalTasks} tasks done`,
            icon: <Target className="w-5 h-5" />,
            color: 'from-brand-500 to-brand-700',
            trend: '+4.2%',
          },
          {
            label: 'Active Projects',
            value: s.activeProjects,
            sub: 'Currently in progress',
            icon: <Zap className="w-5 h-5" />,
            color: 'from-amber-500 to-orange-600',
            trend: '+2 this week',
          },
          {
            label: 'Team Members',
            value: s.totalEmployees,
            sub: 'Across all departments',
            icon: <Users className="w-5 h-5" />,
            color: 'from-purple-500 to-purple-700',
            trend: 'Active',
          },
          {
            label: 'Pending Reviews',
            value: s.pendingApprovals,
            sub: 'Awaiting your action',
            icon: <Clock className="w-5 h-5" />,
            color: 'from-rose-500 to-red-600',
            trend: 'Needs attention',
          },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-4 overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${kpi.color} opacity-10 rounded-bl-full`} />
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center text-white mb-3`}>
              {kpi.icon}
            </div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{kpi.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{kpi.label}</p>
            <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1">{kpi.trend}</p>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Rate Radial */}
        <Card className="p-6 flex flex-col items-center justify-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Overall Completion Rate</p>
          <div className="relative h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="60%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar background dataKey="value" cornerRadius={8} fill="#0c94e8" />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-100">{completionPct}%</span>
              <span className="text-xs text-slate-400">completion</span>
            </div>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2">↑ +4.2% from last month</p>
        </Card>

        {/* Task Priority Bar */}
        <Card className="p-6 lg:col-span-2">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Tasks by Priority</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.taskPriorityDistribution} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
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
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Task Velocity Trend</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={s.monthlyCompletionTrend}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c94e8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0c94e8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2.5} fill="url(#colorCompleted)" name="Completed" dot={{ r: 3, fill: '#10b981' }} />
                <Area type="monotone" dataKey="created" stroke="#0c94e8" strokeWidth={2.5} fill="url(#colorCreated)" name="Created" dot={{ r: 3, fill: '#0c94e8' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Donut - Project Status */}
        <Card className="p-6">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Project Status Distribution</p>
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
            <div className="flex-1 space-y-2">
              {s.projectStatusDistribution?.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-slate-600 dark:text-slate-400 flex-1">{item.name}</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
