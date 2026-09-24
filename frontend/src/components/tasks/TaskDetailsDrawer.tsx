import React, { useState, useEffect } from 'react';
import { Drawer } from '../ui/Drawer';
import { Task, TaskComment, ActivityLog } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { api } from '../../services/api';
import { ActivityTimeline } from '../activity/ActivityTimeline';
import { User, Calendar, Folder, MessageSquare, Paperclip, Activity, Send } from 'lucide-react';

interface TaskDetailsDrawerProps {
  taskId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated?: () => void;
}

export const TaskDetailsDrawer: React.FC<TaskDetailsDrawerProps> = ({
  taskId,
  isOpen,
  onClose,
  onTaskUpdated,
}) => {
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [activeTab, setActiveTab] = useState<'comments' | 'activity'>('comments');

  useEffect(() => {
    if (taskId && isOpen) {
      loadTaskDetails();
    }
  }, [taskId, isOpen]);

  const loadTaskDetails = async () => {
    if (!taskId) return;
    try {
      setLoading(true);
      const [taskRes, commentsRes, activityRes] = await Promise.all([
        api.get<Task>(`/tasks/${taskId}`),
        api.get<TaskComment[]>(`/tasks/${taskId}/comments`),
        api.get<ActivityLog[]>(`/activity/entity/TASK/${taskId}`),
      ]);
      setTask(taskRes.data);
      setComments(commentsRes.data || []);
      setActivities(activityRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!taskId || !task) return;
    const newStatus = e.target.value;
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      setTask(prev => prev ? { ...prev, status: newStatus as any } : null);
      if (onTaskUpdated) onTaskUpdated();
      loadTaskDetails();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskId || !newComment.trim()) return;
    try {
      setSubmittingComment(true);
      const res = await api.post<TaskComment>(`/tasks/${taskId}/comments`, { content: newComment.trim() });
      setComments(prev => [...prev, res.data]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const getPriorityVariant = (priority?: string) => {
    switch (priority) {
      case 'CRITICAL': return 'danger';
      case 'HIGH': return 'warning';
      case 'MEDIUM': return 'info';
      default: return 'default';
    }
  };

  const getStatusVariant = (status?: string) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'IN_PROGRESS': return 'info';
      case 'IN_REVIEW': return 'warning';
      default: return 'default';
    }
  };

  if (!isOpen) return null;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Task Details">
      {loading || !task ? (
        <p className="text-center py-8 text-sm text-slate-400">Loading task details...</p>
      ) : (
        <div className="space-y-6">
          {/* Header & Title */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={getPriorityVariant(task.priority)}>{task.priority}</Badge>
              <Badge variant={getStatusVariant(task.status)}>{task.status.replace('_', ' ')}</Badge>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{task.title}</h2>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Folder className="w-4 h-4 text-slate-400" />
              <span>Project: <strong className="text-slate-900 dark:text-slate-200">{task.projectName || 'Standalone'}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <User className="w-4 h-4 text-slate-400" />
              <span>Assignee: <strong className="text-slate-900 dark:text-slate-200">{task.assigneeName || 'Unassigned'}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Due: <strong className="text-slate-900 dark:text-slate-200">{task.dueDate || 'No due date'}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <User className="w-4 h-4 text-slate-400" />
              <span>Created by: <strong className="text-slate-900 dark:text-slate-200">{task.createdByName || 'System'}</strong></span>
            </div>
          </div>

          {/* Status Updater */}
          <div>
            <Select
              label="Update Status"
              value={task.status}
              onChange={handleStatusChange}
              options={[
                { value: 'TODO', label: 'To Do' },
                { value: 'IN_PROGRESS', label: 'In Progress' },
                { value: 'IN_REVIEW', label: 'In Review' },
                { value: 'COMPLETED', label: 'Completed' },
              ]}
            />
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Description
            </h4>
            <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-lg text-sm text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/40">
              {task.description || <span className="italic text-slate-400">No description provided.</span>}
            </div>
          </div>

          {/* Tabs: Comments vs Activity */}
          <div>
            <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4">
              <button
                onClick={() => setActiveTab('comments')}
                className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
                  activeTab === 'comments'
                    ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Comments ({comments.length})
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
                  activeTab === 'activity'
                    ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Activity className="w-4 h-4" />
                Activity History
              </button>
            </div>

            {activeTab === 'comments' ? (
              <div className="space-y-4">
                {/* List Comments */}
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {comments.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No comments yet. Be the first to comment!</p>
                  ) : (
                    comments.map((c) => (
                      <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-lg border border-slate-100 dark:border-slate-700/50">
                        <div className="flex items-center justify-between mb-1 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-200">{c.userName}</span>
                          <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{c.content}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Comment Input */}
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  <Button type="submit" size="sm" isLoading={submittingComment} icon={<Send className="w-3.5 h-3.5" />}>
                    Send
                  </Button>
                </form>
              </div>
            ) : (
              <ActivityTimeline activities={activities} />
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
};
