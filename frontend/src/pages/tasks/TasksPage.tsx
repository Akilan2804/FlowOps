import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Task, Project, User } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { TaskDetailsDrawer } from '../../components/tasks/TaskDetailsDrawer';
import { KanbanBoard } from '../../components/tasks/KanbanBoard';
import { Plus, Search, Calendar, MessageSquare, LayoutGrid, List } from 'lucide-react';

type ViewMode = 'list' | 'kanban';

export const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');

  // Drawer
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Create Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [search, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projRes, usersRes] = await Promise.all([
        api.get<{ content: Task[] }>(`/tasks?search=${encodeURIComponent(search)}`),
        api.get<{ content: Project[] }>('/projects?size=100'),
        api.get<{ content: User[] }>('/users?size=100'),
      ]);
      setTasks(tasksRes.data.content || []);
      setProjects(projRes.data.content || []);
      setUsers(usersRes.data.content || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      await api.post('/tasks', {
        title,
        description,
        projectId: projectId || null,
        assigneeId: assigneeId || null,
        priority,
        dueDate: dueDate || null,
      });
      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setProjectId('');
    setAssigneeId('');
    setPriority('MEDIUM');
    setDueDate('');
  };

  const openDrawer = (task: Task) => {
    setSelectedTaskId(task.id);
    setIsDrawerOpen(true);
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'danger';
      case 'HIGH': return 'warning';
      case 'MEDIUM': return 'info';
      default: return 'default';
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'IN_PROGRESS': return 'info';
      case 'IN_REVIEW': return 'warning';
      default: return 'default';
    }
  };

  const filteredTasks = tasks.filter(t => !statusFilter || t.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Task Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage, assign, and execute organizational tasks</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 gap-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-md transition-all ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-700 shadow text-brand-600' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              title="Kanban view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow text-brand-600' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { resetForm(); setIsModalOpen(true); }}>
            Create Task
          </Button>
        </div>
      </div>

      {/* Filters - only show for list view */}
      {viewMode === 'list' && (
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'TODO', label: 'To Do' },
                  { value: 'IN_PROGRESS', label: 'In Progress' },
                  { value: 'IN_REVIEW', label: 'In Review' },
                  { value: 'COMPLETED', label: 'Completed' },
                ]}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Search bar for kanban */}
      {viewMode === 'kanban' && (
        <div className="max-w-sm">
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>
      )}

      {/* Content */}
      {loading ? (
        <Spinner size="lg" />
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          tasks={filteredTasks}
          onTaskClick={openDrawer}
          onTaskUpdated={loadData}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Create tasks to organize team responsibilities and deadlines."
          action={<Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>Create Task</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((t) => (
            <Card
              key={t.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-300 dark:hover:border-brand-700 transition-colors cursor-pointer"
              onClick={() => openDrawer(t)}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={getPriorityVariant(t.priority)} size="sm">{t.priority}</Badge>
                  <Badge variant={getStatusVariant(t.status)} size="sm">{t.status.replace('_', ' ')}</Badge>
                  {t.projectName && <span className="text-xs font-medium text-slate-400">• {t.projectName}</span>}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{t.title}</h3>
                {t.description && <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{t.description}</p>}
              </div>

              <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.dueDate || 'No due date'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.commentCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-700 text-xs font-semibold flex items-center justify-center">
                    {t.assigneeName ? t.assigneeName.charAt(0) : '?'}
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{t.assigneeName || 'Unassigned'}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Task Drawer */}
      <TaskDetailsDrawer
        taskId={selectedTaskId}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onTaskUpdated={loadData}
      />

      {/* Create Task Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input label="Task Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Select
            label="Project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            options={[
              { value: '', label: 'Standalone (No Project)' },
              ...projects.map(p => ({ value: p.id, label: p.name })),
            ]}
          />
          <Select
            label="Assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            options={[
              { value: '', label: 'Unassigned' },
              ...users.map(u => ({ value: u.id, label: `${u.fullName} (${u.role})` })),
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              options={[
                { value: 'LOW', label: 'Low' },
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'HIGH', label: 'High' },
                { value: 'CRITICAL', label: 'Critical' },
              ]}
            />
            <Input label="Due Date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={formLoading}>Create Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
