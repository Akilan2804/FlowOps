import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { DashboardStats, Project, Task, ActivityLog } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { ActivityTimeline } from '../../components/activity/ActivityTimeline';
import {
  FolderKanban,
  Users,
  CheckCircle2,
  Clock,
  TrendingUp,
  FileCheck,
  AlertCircle,
  Calendar,
} from 'lucide-react';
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
} from 'recharts';

const COLORS = ['#0c94e8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const DashboardPage: React.FC = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, actRes] = await Promise.all([
        api.get<DashboardStats>('/analytics/dashboard'),
        api.get<ActivityLog[]>('/activity'),
      ]);
      setStats(statsRes.data);
      setActivities(actRes.data || []);
    } catch (e) {
      console.error('Dashboard API error:', e);
      // Show zeros instead of fake mock data
      setStats({
        activeProjects: 0,
        totalEmployees: 0,
        taskCompletionRate: 0,
        totalTasks: 0,
        completedTasks: 0,
        pendingApprovals: 0,
        myPendingTasks: 0,
        projectStatusDistribution: [],
        taskPriorityDistribution: [],
        monthlyCompletionTrend: [],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-800 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.fullName || 'User'}!</h1>
          <p className="text-brand-100 text-sm mt-1">
            {isAdmin
              ? "Here's what's happening across your organization today."
              : isManager
              ? 'Monitor your project deliverables, team progress, and approvals.'
              : 'Track your assigned tasks and personal productivity.'}
          </p>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-medium border border-white/20">
          Role: <strong className="uppercase">{user?.role || 'EMPLOYEE'}</strong>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-4 p-4">
          <div className="p-3 bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 rounded-xl">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Projects</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.activeProjects}</h3>
          </div>
        </Card>

        {isAdmin && (
          <Card className="flex items-center gap-4 p-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Employees</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.totalEmployees}</h3>
            </div>
          </Card>
        )}

        <Card className="flex items-center gap-4 p-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completion Rate</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.taskCompletionRate}%</h3>
          </div>
        </Card>

        {isManager && (
          <Card className="flex items-center gap-4 p-4">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pending Approvals</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.pendingApprovals}</h3>
            </div>
          </Card>
        )}

        {!isAdmin && (
          <Card className="flex items-center gap-4 p-4">
            <div className="p-3 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">My Pending Tasks</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats?.myPendingTasks}</h3>
            </div>
          </Card>
        )}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend Chart */}
        <Card title="Monthly Task Completion Trend" className="lg:col-span-2">
          <div className="h-72 w-full pt-4">
            {stats?.monthlyCompletionTrend && stats.monthlyCompletionTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyCompletionTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                  />
                  <Bar dataKey="completed" fill="#0c94e8" radius={[4, 4, 0, 0]} name="Completed Tasks" />
                  <Bar dataKey="created" fill="#94a3b8" opacity={0.4} radius={[4, 4, 0, 0]} name="Created Tasks" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Not enough data yet. Create and complete tasks to see trends!
              </div>
            )}
          </div>
        </Card>

        {/* Priority Distribution Pie Chart */}
        <Card title="Task Priority Distribution">
          <div className="h-72 w-full flex items-center justify-center">
            {stats?.taskPriorityDistribution && stats.taskPriorityDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.taskPriorityDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stats.taskPriorityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-sm text-slate-400">No tasks created yet.</div>
            )}
          </div>
        </Card>
      </div>

      {/* Activity Timeline Section */}
      <Card title="Recent Activity Timeline">
        <ActivityTimeline activities={activities} />
      </Card>
    </div>
  );
};
