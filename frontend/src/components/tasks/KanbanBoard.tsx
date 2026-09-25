import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Task } from '../../types';
import { api } from '../../services/api';
import { Calendar, MessageSquare, CheckCircle, Eye, AlertCircle, Clock } from 'lucide-react';

const COLUMNS = [
  { id: 'TODO',        label: 'To Do',      color: 'bg-slate-400',   icon: Clock,        bg: 'bg-slate-50 dark:bg-slate-800/50' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'bg-blue-500',    icon: AlertCircle,  bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { id: 'IN_REVIEW',   label: 'In Review',   color: 'bg-amber-500',   icon: Eye,          bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { id: 'COMPLETED',   label: 'Completed',   color: 'bg-emerald-500', icon: CheckCircle,  bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
];

const PRIORITY_STYLES: Record<string, string> = {
  CRITICAL: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 border border-red-200 dark:border-red-800',
  HIGH:     'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300 border border-orange-200 dark:border-orange-800',
  MEDIUM:   'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
  LOW:      'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600',
};

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onTaskUpdated: () => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ tasks, onTaskClick, onTaskUpdated }) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const getColumnTasks = (status: string) => tasks.filter(t => t.status === status);

  const onDragStart = (start: any) => setDraggingId(start.draggableId);

  const onDragEnd = async (result: DropResult) => {
    setDraggingId(null);
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    try {
      await api.patch(`/tasks/${draggableId}/status`, { status: destination.droppableId });
      onTaskUpdated();
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = getColumnTasks(col.id);
          const Icon = col.icon;
          return (
            <div key={col.id} className={`flex flex-col rounded-2xl ${col.bg} border border-slate-200 dark:border-slate-700 min-h-96`}>
              <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${col.color}`} />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{col.label}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${col.color} text-white`}>
                  {colTasks.length}
                </span>
              </div>
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 p-3 space-y-3 overflow-y-auto transition-colors ${snapshot.isDraggingOver ? 'bg-brand-50/50 dark:bg-brand-900/10' : ''}`}
                    style={{ minHeight: 200 }}
                  >
                    {colTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => onTaskClick(task)}
                            className={`bg-white dark:bg-slate-800 rounded-xl p-3.5 border cursor-pointer group transition-all duration-200 ${
                              snapshot.isDragging
                                ? 'border-brand-400 shadow-2xl rotate-1 scale-105'
                                : 'border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-md'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.LOW}`}>
                                {task.priority}
                              </span>
                              {task.projectName && (
                                <span className="text-[10px] text-slate-400 truncate">• {task.projectName}</span>
                              )}
                            </div>
                            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                              {task.title}
                            </h4>
                            <div className="flex items-center justify-between mt-3">
                              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                                {task.dueDate && (
                                  <span className={`flex items-center gap-1 ${isOverdue(task.dueDate) && task.status !== 'COMPLETED' ? 'text-red-500 font-medium' : ''}`}>
                                    <Calendar className="w-3 h-3" />
                                    {task.dueDate}
                                  </span>
                                )}
                                {(task.commentCount ?? 0) > 0 && (
                                  <span className="flex items-center gap-1">
                                    <MessageSquare className="w-3 h-3" />
                                    {task.commentCount}
                                  </span>
                                )}
                              </div>
                              {task.assigneeName && (
                                <div className="w-6 h-6 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0" title={task.assigneeName}>
                                  {task.assigneeName.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {colTasks.length === 0 && !snapshot.isDraggingOver && (
                      <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-600">
                        <div className="text-2xl mb-1">✦</div>
                        Drop tasks here
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};
