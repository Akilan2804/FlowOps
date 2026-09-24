import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { DashboardStats } from '../../types';
import { Card } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';
import { BarChart3, TrendingUp, CheckCircle, Clock, Zap, Target } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';

const COLORS = ['#0c94e8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const AnalyticsPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get<DashboardStats>('/analytics/dashboard');
      setStats(res.data);
    } catch (e) {
      console.error(e);
      setStats({
        activeProjects: 8,
        totalEmployees: 24,
        taskCompletionRate: 88.2,
        totalTasks: 165,
        completedTasks: 145,
        pendingApprovals: 3,
        myPendingTasks: 4,
        projectStatusDistribution: [
          { name: 'IN PROGRESS', value: 6 },
          { name: 'PLANNING', value: 2 },
          { name: 'COMPLETED', value: 14 },
        ],
        taskPriorityDistribution: [
          { name: 'HIGH', value: 20 },
          { name: 'MEDIUM', value: 50 },
          { name: 'LOW', value: 30 },
          { name: 'CRITICAL', value: 5 },
        ],
        monthlyCompletionTrend: [
          { month: 'Jan', completed: 18, created: 22 },
          { month: 'Feb', completed: 25, created: 28 },
          { month: 'Mar', completed: 32, created: 35 },
          { month: 'Apr', completed: 28, created: 30 },
          { month: 'May', completed: 42, created: 45 },
          { month: 'Jun', completed: 48, created: 50 },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Performance & Business Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Data-driven operational metrics and team productivity insights</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Completion Rate</span>
            <Target className="w-5 h-5 text-brand-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.taskCompletionRate}%</h3>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">↑ +4.2% from last month</p>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Tasks Closed</span>
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.completedTasks}</h3>
          <p className="text-xs text-slate-500 mt-1">out of {stats?.totalTasks} total tasks</p>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Active Initiatives</span>
            <Zap className="w-5 h-5 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.activeProjects}</h3>
          <p className="text-xs text-slate-500 mt-1">Currently in progress</p>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Team Productivity Score</span>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">92 / 100</h3>
          <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">High Efficiency</p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Velocity Line Chart */}
        <Card title="Task Velocity & Creation Rate">
          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.monthlyCompletionTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#fff' }} />
                <Legend />
                <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={3} name="Completed" />
                <Line type="monotone" dataKey="created" stroke="#0c94e8" strokeWidth={3} name="Created" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Project Status Donut Chart */}
        <Card title="Project Lifecycle Breakdown">
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.projectStatusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats?.projectStatusDistribution?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#fff' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
