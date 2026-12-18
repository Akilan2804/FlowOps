import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { DashboardStats, Task } from '../../types';
import { Spinner } from '../../components/ui/Spinner';
import { 
  Share2, 
  MoreVertical, 
  Download, 
  Bell, 
  Plus, 
  CheckCircle2, 
  Circle, 
  FileText, 
  Target, 
  Loader2, 
  TrendingUp,
  ChevronRight,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  Trash2,
  X
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { useNavigate } from 'react-router-dom';

interface GoalItem {
  id: string;
  text: string;
  completed: boolean;
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const GOALS_KEY = 'flowops_month_goals';
const STATS_CACHE_KEY = 'flowops_dashboard_stats_cache';
const TASKS_CACHE_KEY = 'flowops_recent_tasks_cache';

const readCache = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(() => readCache<DashboardStats>(STATS_CACHE_KEY));
  const [loading, setLoading] = useState(() => !readCache<DashboardStats>(STATS_CACHE_KEY));
  const [recentTasks, setRecentTasks] = useState<Task[]>(() => readCache<Task[]>(TASKS_CACHE_KEY) || []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Overall Info Card Options Dropdown
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);

  // Weekly Progress Interactive States
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(4);
  const [showCreated, setShowCreated] = useState(true);
  const [showCompleted, setShowCompleted] = useState(true);

  // Interactive Month Goals State - persisted to localStorage
  const [goals, setGoals] = useState<GoalItem[]>(() => {
    try {
      const saved = localStorage.getItem(GOALS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');
  const [isGoalMenuOpen, setIsGoalMenuOpen] = useState(false);
  const goalInputRef = useRef<HTMLInputElement>(null);

  // Persist goals to localStorage
  useEffect(() => {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Close options dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setIsOptionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus goal input when opened
  useEffect(() => {
    if (isAddingGoal) goalInputRef.current?.focus();
  }, [isAddingGoal]);

  const loadDashboardData = async () => {
    try {
      if (!stats) setLoading(true);
      const [statsRes, tasksRes] = await Promise.all([
        api.get<DashboardStats>('/analytics/dashboard'),
        api.get<{content: Task[]}>('/tasks?size=5')
      ]);
      setStats(statsRes.data);
      const tasksList = tasksRes.data.content || [];
      setRecentTasks(tasksList);
      try {
        localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(statsRes.data));
        localStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(tasksList));
      } catch {}
    } catch (e) {
      if (!stats) {
        setStats({
          activeProjects: 0,
          totalEmployees: 1,
          taskCompletionRate: 0,
          totalTasks: 0,
          completedTasks: 0,
          pendingApprovals: 0,
          myPendingTasks: 0,
          projectStatusDistribution: [],
          taskPriorityDistribution: [],
          monthlyCompletionTrend: [
            { month: 'M', completed: 0, created: 0 },
            { month: 'T', completed: 0, created: 0 },
            { month: 'W', completed: 0, created: 0 },
            { month: 'T', completed: 0, created: 0 },
            { month: 'F', completed: 0, created: 0 },
            { month: 'S', completed: 0, created: 0 },
            { month: 'S', completed: 0, created: 0 },
          ]
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Real share using Web Share API, fallback to clipboard
  const handleShare = async (sectionName: string, data?: string) => {
    const shareTitle = `FlowOps — ${sectionName}`;
    const shareText = data || `Check out my ${sectionName} on FlowOps!`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        showToast(`✅ Shared ${sectionName}!`);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
          showToast(`📋 Link copied to clipboard!`);
        }
      }
    } else {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      showToast(`📋 Link copied to clipboard!`);
    }
  };

  const handleDownloadReport = () => {
    const s = stats || { totalTasks: 0, activeProjects: 0, completedTasks: 0, taskCompletionRate: 0, myPendingTasks: 0 };
    const csvContent = 
      `FlowOps Monthly Operational Report\n` +
      `Date,${new Date().toLocaleDateString()}\n` +
      `Total Tasks,${s.totalTasks ?? 0}\n` +
      `Active Projects,${s.activeProjects ?? 0}\n` +
      `Completed Tasks,${s.completedTasks ?? 0}\n` +
      `Pending Tasks,${s.myPendingTasks ?? 0}\n` +
      `Completion Rate,${s.taskCompletionRate ?? 0}%\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FlowOps_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('📥 Report downloaded!');
  };

  const toggleGoal = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const deleteGoal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const addGoal = () => {
    if (!newGoalText.trim()) { setIsAddingGoal(false); return; }
    const newGoal: GoalItem = {
      id: Date.now().toString(),
      text: newGoalText.trim(),
      completed: false,
    };
    setGoals(prev => [...prev, newGoal]);
    setNewGoalText('');
    setIsAddingGoal(false);
    showToast('✅ Goal added!');
  };

  const clearCompletedGoals = () => {
    setGoals(prev => prev.filter(g => !g.completed));
    setIsGoalMenuOpen(false);
    showToast('🗑️ Completed goals cleared!');
  };

  if (loading) return <Spinner size="lg" />;

  const s = stats || {
    totalTasks: 0, activeProjects: 0, myPendingTasks: 0, completedTasks: 0,
    taskCompletionRate: 0,
    monthlyCompletionTrend: [
      { month: 'M', completed: 0, created: 0 },
      { month: 'T', completed: 0, created: 0 },
      { month: 'W', completed: 0, created: 0 },
      { month: 'T', completed: 0, created: 0 },
      { month: 'F', completed: 0, created: 0 },
      { month: 'S', completed: 0, created: 0 },
      { month: 'S', completed: 0, created: 0 },
    ]
  };

  const completionPct = Math.round(s.taskCompletionRate ?? (s.totalTasks > 0 ? (s.completedTasks / s.totalTasks) * 100 : 0));
  const radialData = [{ name: 'Progress', value: completionPct, fill: '#e50914' }];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-8 z-50 bg-[#1b1b1b] text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200 border border-zinc-700">
          <Check className="w-4 h-4 text-[#e50914]" />
          {toastMessage}
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Welcome back, {user?.fullName || 'Admin'}! Here is your operational summary.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        
        {/* 1. Overall Information */}
        <div className="lg:col-span-5 bg-[#1b1b1b] rounded-[2rem] md:rounded-[2.5rem] p-5 sm:p-7 text-white shadow-xl border border-zinc-850 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex justify-between items-center mb-8 relative">
              <h2 className="text-lg font-display font-bold text-white tracking-wide">Overall Information</h2>
              <div className="flex gap-2 text-slate-400">
                <button 
                  onClick={() => handleShare('Overall Information', `📊 FlowOps Stats: ${s.totalTasks} tasks, ${s.activeProjects} active projects, ${completionPct}% completion rate.`)}
                  className="p-1.5 hover:text-[#e50914] rounded-full transition-colors"
                  title="Share Dashboard Stats"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <div className="relative" ref={optionsRef}>
                  <button 
                    onClick={() => setIsOptionsOpen(prev => !prev)}
                    className="p-1.5 hover:text-white rounded-full transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {isOptionsOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-[#18181b] border border-zinc-700 rounded-2xl shadow-2xl z-50 p-2 text-xs font-medium">
                      <button 
                        onClick={() => { loadDashboardData(); setIsOptionsOpen(false); showToast('🔄 Data refreshed!'); }}
                        className="w-full text-left px-3 py-2 hover:bg-zinc-800 rounded-xl flex items-center gap-2 text-slate-300 hover:text-white"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Refresh Stats
                      </button>
                      <button 
                        onClick={() => { handleDownloadReport(); setIsOptionsOpen(false); }}
                        className="w-full text-left px-3 py-2 hover:bg-zinc-800 rounded-xl flex items-center gap-2 text-slate-300 hover:text-white"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Data CSV
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-5 sm:mb-8 items-start">
              <div>
                <span className="text-2xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-tight leading-none block">{s.totalTasks ?? 0}</span>
                <p className="text-[11px] sm:text-xs text-slate-400 font-semibold leading-tight mt-1.5 sm:mt-2">Tasks done for all time</p>
              </div>
              <div>
                <span className="text-2xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-tight leading-none block">{s.activeProjects ?? 0}</span>
                <p className="text-[11px] sm:text-xs text-slate-400 font-semibold leading-tight mt-1.5 sm:mt-2">projects are active</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white rounded-2xl p-2.5 sm:p-4 flex flex-col items-center justify-center text-center shadow-sm border border-slate-100 dark:border-zinc-800">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-[#e50914] mb-1" />
              <span className="text-base sm:text-2xl font-bold font-display">{s.totalTasks ?? 0}</span>
              <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Tasks</span>
            </div>
            <div className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white rounded-2xl p-2.5 sm:p-4 flex flex-col items-center justify-center text-center shadow-sm border border-slate-100 dark:border-zinc-800">
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#e50914] mb-1 animate-spin-slow" />
              <span className="text-base sm:text-2xl font-bold font-display">{s.myPendingTasks ?? 0}</span>
              <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">In Progress</span>
            </div>
            <div className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white rounded-2xl p-2.5 sm:p-4 flex flex-col items-center justify-center text-center shadow-sm border border-slate-100 dark:border-zinc-800">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 mb-1" />
              <span className="text-base sm:text-2xl font-bold font-display">{s.completedTasks ?? 0}</span>
              <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Completed</span>
            </div>
          </div>
        </div>

        {/* 2. Weekly Progress Chart Card */}
        <div className="lg:col-span-4 bg-white dark:bg-[#18181b] rounded-[2rem] md:rounded-[2.5rem] p-5 sm:p-7 border border-slate-200/80 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">Weekly progress</h2>
                <div className="flex items-center gap-4 mt-2">
                  <button 
                    onClick={() => setShowCreated(prev => !prev)}
                    className={`text-xs font-bold flex items-center gap-1.5 transition-opacity ${showCreated ? 'opacity-100 text-slate-900 dark:text-white' : 'opacity-40 text-slate-400'}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e50914]" /> Created
                    {showCreated ? <Eye className="w-3 h-3 text-slate-400" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                  </button>
                  <button 
                    onClick={() => setShowCompleted(prev => !prev)}
                    className={`text-xs font-bold flex items-center gap-1.5 transition-opacity ${showCompleted ? 'opacity-100 text-slate-900 dark:text-white' : 'opacity-40 text-slate-400'}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-600" /> Completed
                    {showCompleted ? <Eye className="w-3 h-3 text-slate-400" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                  </button>
                </div>
              </div>
              <button 
                onClick={() => handleShare('Weekly Progress', `📈 My weekly progress: ${s.monthlyCompletionTrend?.[selectedDayIndex]?.completed || 0} tasks completed this week!`)}
                className="p-2 bg-slate-50 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-zinc-700 rounded-full text-slate-600 dark:text-slate-300 hover:text-[#e50914] transition-colors"
                title="Share weekly progress"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="h-44 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={s.monthlyCompletionTrend}>
                  <defs>
                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e50914" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#e50914" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  {showCreated && (
                    <Area type="monotone" dataKey="created" stroke="#e50914" strokeWidth={2.5} fill="url(#colorCreated)" />
                  )}
                  {showCompleted && (
                    <Area type="monotone" dataKey="completed" stroke="#cbd5e1" strokeWidth={2} fill="none" />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex justify-between items-center px-2 text-xs font-bold border-t border-slate-100 dark:border-zinc-800 pt-3 mt-2">
            {WEEKDAYS.map((day, idx) => {
              const isSelected = selectedDayIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedDayIndex(idx);
                    const dayData = s.monthlyCompletionTrend?.[idx];
                    if (dayData) {
                      showToast(`📅 ${day}: ${dayData.created} Created, ${dayData.completed} Completed`);
                    }
                  }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-[#e50914] text-white shadow-sm shadow-[#e50914]/30 font-bold scale-110' 
                      : 'text-slate-400 hover:text-[#e50914] dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Month Progress Card */}
        <div className="lg:col-span-3 bg-white dark:bg-[#18181b] rounded-[2.5rem] p-5 sm:p-6 border border-slate-200/80 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">Month progress</h2>
                <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {s.totalTasks > 0 ? `${completionPct}% completed overall` : 'No tasks recorded yet'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => handleShare('Month Progress', `🎯 ${completionPct}% task completion rate this month on FlowOps!`)}
                  className="p-1.5 text-slate-400 hover:text-[#e50914] dark:hover:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <TrendingUp className="w-4 h-4 text-[#e50914]" />
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between my-4">
             <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#e50914]" /> Tasks
                </div>
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400" /> Projects
                </div>
                <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-200 dark:bg-zinc-700" /> Approvals
                </div>
             </div>
             <div className="relative w-20 h-20 sm:w-22 sm:h-22">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                    <RadialBar background dataKey="value" cornerRadius={10} fill="#e50914" />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-display font-extrabold text-slate-900 dark:text-white">{completionPct}%</span>
                </div>
             </div>
          </div>

          <div className="flex items-center gap-2 mt-2 pt-2">
            <button 
              onClick={() => handleShare('Month Progress', `🎯 ${completionPct}% task completion this month!`)}
              className="w-9 h-9 rounded-full bg-[#e50914] text-white flex items-center justify-center shrink-0 hover:bg-[#c50711] transition-colors shadow-sm shadow-[#e50914]/25 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={handleDownloadReport}
              className="flex-1 h-9 px-4 rounded-full border border-red-200/80 dark:border-zinc-700 bg-red-50 dark:bg-zinc-800 hover:bg-red-100 dark:hover:bg-zinc-700 text-red-950 dark:text-red-200 flex items-center justify-center gap-2 text-[11.5px] font-bold transition-all whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" /> Report
            </button>
          </div>
        </div>

      </div>

      {/* Bottom Grid: Month Goals + Tasks in Process */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        
        {/* Month Goals Card - Fully Functional */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] p-5 sm:p-7 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5 sm:mb-6">
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">Month goals:</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setIsAddingGoal(true); setIsGoalMenuOpen(false); }}
                  className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:border-slate-400 transition-colors"
                  title="Add new goal"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setIsGoalMenuOpen(prev => !prev)}
                    className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                  {isGoalMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl z-50 p-2 text-xs font-medium">
                      <button
                        onClick={() => { setIsAddingGoal(true); setIsGoalMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl flex items-center gap-2 text-slate-700 dark:text-slate-200"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add New Goal
                      </button>
                      <button
                        onClick={clearCompletedGoals}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl flex items-center gap-2 text-slate-500 dark:text-slate-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear Completed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {goals.map(goal => (
                <div 
                  key={goal.id} 
                  className="flex items-center gap-3.5 group"
                >
                  <button
                    onClick={() => toggleGoal(goal.id)}
                    className="shrink-0 transition-colors"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#e50914] fill-[#e50914]" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-zinc-600 group-hover:text-[#e50914]" />
                    )}
                  </button>
                  <span 
                    onClick={() => toggleGoal(goal.id)}
                    className={`text-sm font-semibold flex-1 cursor-pointer transition-colors ${
                      goal.completed ? 'text-slate-400 dark:text-slate-500 line-through decoration-slate-400' : 'text-slate-700 dark:text-slate-200 hover:text-[#e50914] dark:hover:text-red-400'
                    }`}
                  >
                    {goal.text}
                  </span>
                  <button
                    onClick={(e) => deleteGoal(goal.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-[#e50914] transition-all"
                    title="Delete goal"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Add Goal Input */}
              {isAddingGoal && (
                <div className="flex items-center gap-3 mt-2">
                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                  <input
                    ref={goalInputRef}
                    type="text"
                    value={newGoalText}
                    onChange={(e) => setNewGoalText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addGoal();
                      if (e.key === 'Escape') { setIsAddingGoal(false); setNewGoalText(''); }
                    }}
                    onBlur={addGoal}
                    placeholder="Type goal and press Enter..."
                    className="flex-1 text-sm font-semibold bg-transparent border-b border-red-300 dark:border-zinc-600 focus:border-[#e50914] dark:focus:border-red-400 focus:outline-none text-slate-700 dark:text-slate-300 placeholder-slate-400 pb-0.5 transition-colors"
                  />
                </div>
              )}

              {goals.length === 0 && !isAddingGoal && (
                <p className="text-xs text-slate-400 text-center py-4">No goals yet. Click + to add one!</p>
              )}
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs font-bold text-slate-400">
            <span>{goals.filter(g => g.completed).length} of {goals.length} completed</span>
            <span className="text-[#e50914] font-bold cursor-pointer hover:underline" onClick={() => navigate('/tasks')}>View all</span>
          </div>
        </div>

        {/* Tasks in process */}
        <div className="lg:col-span-8 bg-white dark:bg-[#18181b] rounded-[2rem] md:rounded-[2.5rem] p-5 sm:p-7 border border-slate-200/80 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
           <div className="flex justify-between items-center mb-4 sm:mb-5">
             <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
               Tasks in process ({recentTasks.length})
             </h2>
             <button onClick={() => navigate('/tasks')} className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#e50914] dark:hover:text-red-400 flex items-center gap-1 transition-colors">
               Open archive <ChevronRight className="w-3.5 h-3.5" />
             </button>
           </div>
           
           <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
             {recentTasks.map(task => (
               <div key={task.id} className="bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700 rounded-3xl p-5 hover:bg-white dark:hover:bg-zinc-800 hover:border-red-200 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between h-44" onClick={() => navigate('/tasks')}>
                 <div className="flex justify-between items-start">
                   <div className="w-9 h-9 rounded-2xl bg-red-50 dark:bg-zinc-800 border border-red-100 dark:border-zinc-700 flex items-center justify-center shadow-2xs">
                     <FileText className="w-4 h-4 text-[#e50914]" />
                   </div>
                   <button className="text-slate-400 hover:text-slate-700 dark:hover:text-white"><MoreVertical className="w-4 h-4" /></button>
                 </div>
                 <div>
                   <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">{task.title}</h3>
                   {task.projectName && <p className="text-[11px] font-medium text-slate-400 mt-1">• {task.projectName}</p>}
                 </div>
                 <div className="flex justify-between items-center pt-2 border-t border-slate-200/40 dark:border-zinc-700">
                   <span className="text-[11px] font-bold text-slate-400">{task.dueDate || 'Today'}</span>
                   <div className="w-7 h-7 rounded-full bg-[#e50914] text-white flex items-center justify-center shadow-sm shadow-[#e50914]/25">
                     <Bell className="w-3.5 h-3.5" />
                   </div>
                 </div>
               </div>
             ))}

             <div 
               onClick={() => navigate('/tasks')} 
               className="border-2 border-dashed border-slate-200/80 dark:border-zinc-700 hover:border-[#e50914] bg-slate-50/40 dark:bg-zinc-800/20 hover:bg-red-50/30 dark:hover:bg-zinc-800/40 cursor-pointer rounded-3xl p-5 flex flex-col items-center justify-center h-44 transition-all group"
             >
                <div className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-slate-400 group-hover:text-[#e50914] group-hover:border-[#e50914] mb-2 transition-colors">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-[#e50914] dark:group-hover:text-red-400 transition-colors">Add task</span>
             </div>
           </div>
        </div>

      </div>

    </div>
  );
};
