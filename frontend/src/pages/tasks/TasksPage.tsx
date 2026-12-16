import React, { useState, useEffect, useCallback } from 'react';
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
import { Plus, Search, Calendar, MessageSquare, LayoutGrid, List, Download, FileSpreadsheet, CheckCircle2, Square, Layers } from 'lucide-react';
import { exportService } from '../../services/exportService';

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

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<string>('');
  const [bulkLoading, setBulkLoading] = useState(false);

  const loadData = useCallback(async () => {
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
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 400);
    return () => clearTimeout(timer);
  }, [loadData]);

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

  // Bulk handlers
  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTasks.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTasks.map(t => t.id)));
    }
  };

  const handleBulkUpdate = async () => {
    if (!bulkStatus || selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => api.patch(`/tasks/${id}/status`, { status: bulkStatus }))
      );
      setSelectedIds(new Set());
      setBulkStatus('');
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setBulkLoading(false);
    }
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

  const handleExportCSV = () => {
    const headers = ['Title', 'Status', 'Priority', 'Project', 'Assignee', 'Due Date', 'Comments'];
    const rows = filteredTasks.map(t => [
      t.title,
      t.status,
      t.priority,
      t.projectName || '—',
      t.assigneeName || 'Unassigned',
      t.dueDate || '—',
      t.commentCount || 0,
    ]);
    exportService.exportToCSV(`FlowOps_Tasks_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  const handleExportPDF = () => {
    const headers = ['Title', 'Status', 'Priority', 'Project', 'Assignee', 'Due Date'];
    const rows = filteredTasks.map(t => [
      t.title,
      t.status,
      t.priority,
      t.projectName || '—',
      t.assigneeName || 'Unassigned',
      t.dueDate || '—',
    ]);
    exportService.exportToPDF(
      `FlowOps_Tasks_${new Date().toISOString().split('T')[0]}`,
      'Company Task Backlog & Execution Summary',
      `Showing ${filteredTasks.length} tasks • Generated by FlowOps Platform`,
      headers,
      rows
    );
  };

  return (
    <div className="space-y-6">
      {/* Responsive Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">Task Management</h1>
          <p className="text-xs sm:text-sm text-slate-500">Manage, assign, and execute organizational tasks</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2">
          {/* Secondary Controls: View Toggle + Export Buttons */}
          <div className="flex items-center justify-between sm:justify-end gap-2">
            {/* View Toggle */}
            <div className="flex items-center bg-slate-100/80 dark:bg-slate-800 rounded-xl p-1 gap-1 border border-slate-200/50 dark:border-slate-700 shrink-0">
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-700 shadow-xs text-slate-900 dark:text-white font-medium' : 'text-slate-400 hover:text-slate-700'}`}
                title="Kanban view"
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-xs text-slate-900 dark:text-white font-medium' : 'text-slate-400 hover:text-slate-700'}`}
                title="List view"
              >
                <List className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="outline"
                size="sm"
                icon={<Download className="w-4 h-4 text-emerald-600 shrink-0" />}
                onClick={handleExportCSV}
                title="Export tasks to CSV"
                className="px-3 py-1.5"
              >
                <span className="hidden sm:inline">Export </span>CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<FileSpreadsheet className="w-4 h-4 text-[#e50914] shrink-0" />}
                onClick={handleExportPDF}
                title="Export tasks to PDF"
                className="px-3 py-1.5"
              >
                <span className="hidden sm:inline">Export </span>PDF
              </Button>
            </div>
          </div>

          {/* Primary Create Task Button - full width on mobile, auto on desktop */}
          <Button 
            icon={<Plus className="w-4 h-4 shrink-0" />} 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="w-full sm:w-auto justify-center shadow-md shadow-[#e50914]/20"
          >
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
          {/* Bulk Action Bar */}
          <div className="flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#e50914] transition-colors"
            >
              {selectedIds.size === filteredTasks.length && filteredTasks.length > 0
                ? <CheckCircle2 className="w-4 h-4 text-[#e50914]" />
                : <Square className="w-4 h-4" />}
              {selectedIds.size > 0 ? `${selectedIds.size} selected` : 'Select All'}
            </button>
            {selectedIds.size > 0 && (
              <>
                <div className="h-4 w-px bg-slate-300 dark:bg-zinc-600" />
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-500" />
                  <span className="text-xs font-semibold text-slate-500">Bulk set status:</span>
                  <select
                    value={bulkStatus}
                    onChange={e => setBulkStatus(e.target.value)}
                    className="text-xs font-semibold border border-slate-200 dark:border-zinc-700 rounded-lg px-2 py-1 bg-white dark:bg-zinc-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#e50914]/40"
                  >
                    <option value="">Choose status…</option>
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                  <Button
                    onClick={handleBulkUpdate}
                    isLoading={bulkLoading}
                    disabled={!bulkStatus}
                  >
                    Apply
                  </Button>
                </div>
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="ml-auto text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors"
                >
                  Clear
                </button>
              </>
            )}
          </div>
          {filteredTasks.map((t) => (
            <Card
              key={t.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors cursor-pointer ${selectedIds.has(t.id) ? 'border-[#e50914]/50 bg-red-50/30 dark:bg-red-950/10' : ''}`}
              onClick={() => openDrawer(t)}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                  onClick={e => { e.stopPropagation(); toggleSelect(t.id); }}
                  className="mt-0.5 shrink-0"
                  title={selectedIds.has(t.id) ? 'Deselect' : 'Select'}
                >
                  {selectedIds.has(t.id)
                    ? <CheckCircle2 className="w-4 h-4 text-[#e50914]" />
                    : <Square className="w-4 h-4 text-slate-300 hover:text-slate-500" />}
                </button>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={getPriorityVariant(t.priority)} size="sm">{t.priority}</Badge>
                    <Badge variant={getStatusVariant(t.status)} size="sm">{t.status.replace('_', ' ')}</Badge>
                    {t.projectName && <span className="text-xs font-medium text-slate-400">• {t.projectName}</span>}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.title}</h3>
                  {t.description && <p className="text-xs text-slate-500 line-clamp-1">{t.description}</p>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs text-slate-500 shrink-0 mt-2 sm:mt-0">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.dueDate || 'No due date'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.commentCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">
                    {t.assigneeName ? t.assigneeName.charAt(0) : '?'}
                  </div>
                  <span className="font-medium text-slate-700">{t.assigneeName || 'Unassigned'}</span>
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
