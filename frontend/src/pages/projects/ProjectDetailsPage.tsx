import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Project, Task, ActivityLog, User } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { ActivityTimeline } from '../../components/activity/ActivityTimeline';
import { TaskDetailsDrawer } from '../../components/tasks/TaskDetailsDrawer';
import {
  ArrowLeft,
  Calendar,
  UserCheck,
  CheckSquare,
  Clock,
  Plus,
  Users,
  ListTodo,
  Activity,
} from 'lucide-react';

export const ProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Drawer
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (id) loadProjectData();
  }, [id]);

  const loadProjectData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [projRes, tasksRes, actRes] = await Promise.all([
        api.get<Project>(`/projects/${id}`),
        api.get<Task[]>(`/tasks/project/${id}`),
        api.get<ActivityLog[]>(`/activity/entity/PROJECT/${id}`),
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data || []);
      setActivities(actRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusVariant = (status?: string) => {
    switch (status) {
      case 'IN_PROGRESS': return 'info';
      case 'COMPLETED': return 'success';
      case 'ON_HOLD': return 'warning';
      case 'CANCELLED': return 'danger';
      default: return 'default';
    }
  };

  if (loading) return <Spinner size="lg" />;
  if (!project) return <p className="text-center py-8">Project not found.</p>;

  return (
    <div className="space-y-6">
      {/* Back Button & Title */}
      <div>
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{project.name}</h1>
              <Badge variant={getStatusVariant(project.status)}>{project.status.replace('_', ' ')}</Badge>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{project.description || 'No description provided.'}</p>
          </div>
        </div>
      </div>

      {/* OVERVIEW STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Manager</p>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">{project.managerName || 'Unassigned'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Timeline</p>
          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1">
            {project.startDate || 'TBD'} → {project.endDate || 'TBD'}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Progress</p>
          <p className="text-base font-bold text-brand-600 dark:text-brand-400 mt-1">{project.progress}%</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Tasks Completed</p>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
            {project.completedTasks} / {project.activeTasks + project.completedTasks}
          </p>
        </Card>
      </div>

      {/* Main Grid: Tasks & Members vs Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Tasks & Members */}
        <div className="lg:col-span-2 space-y-6">
          {/* TASKS LIST */}
          <Card title="Project Tasks">
            {tasks.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No tasks in this project yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => { setSelectedTaskId(t.id); setIsDrawerOpen(true); }}
                    className="py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/20 px-2 rounded-lg cursor-pointer transition-colors"
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Assignee: {t.assigneeName || 'Unassigned'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={t.status === 'COMPLETED' ? 'success' : 'info'} size="sm">
                        {t.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* TEAM MEMBERS */}
          <Card title="Team Members">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.members?.map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-700/50">
                  <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-700 font-semibold flex items-center justify-center text-xs">
                    {m.fullName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{m.fullName}</p>
                    <p className="text-[10px] text-slate-400">{m.role} • {m.departmentName || 'General'}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Activity Timeline */}
        <Card title="Activity Timeline">
          <ActivityTimeline activities={activities} />
        </Card>
      </div>

      {/* Task Drawer */}
      <TaskDetailsDrawer
        taskId={selectedTaskId}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onTaskUpdated={loadProjectData}
      />
    </div>
  );
};
