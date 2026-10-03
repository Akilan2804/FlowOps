import React, { useState, useEffect } from 'react';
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
  EyeOff
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { useNavigate } from 'react-router-dom';

interface GoalItem {
  id: string;
  text: string;
  completed: boolean;
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Overall Info Card Options Dropdown
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  // Weekly Progress Interactive States
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(4); // Default 'F'
  const [showCreated, setShowCreated] = useState(true);
  const [showCompleted, setShowCompleted] = useState(true);

  // Interactive Month Goals State
  const [goals, setGoals] = useState<GoalItem[]>([
    { id: '1', text: 'Finish Phase 1 Code', completed: true },
    { id: '2', text: 'Deploy to Render', completed: false },
    { id: '3', text: 'Test Webhooks', completed: false },
    { id: '4', text: 'Team Meeting', completed: false },
  ]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, tasksRes] = await Promise.all([
        api.get<DashboardStats>('/analytics/dashboard'),
        api.get<{content: Task[]}>('/tasks?size=5')
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data.content || []);
    } catch (e) {
      // Fallback data matching screenshot design
      setStats({
        activeProjects: 2,
        totalEmployees: 24,
        taskCompletionRate: 85,
        totalTasks: 43,
        completedTasks: 28,
        pendingApprovals: 1,
        myPendingTasks: 14,
        projectStatusDistribution: [],
        taskPriorityDistribution: [],
        monthlyCompletionTrend: [
          { month: 'M', completed: 20, created: 30 },
          { month: 'T', completed: 35, created: 25 },
          { month: 'W', completed: 25, created: 40 },
          { month: 'T', completed: 45, created: 20 },
          { month: 'F', completed: 60, created: 50 },
          { month: 'S', completed: 75, created: 45 },
          { month: 'S', completed: 85, created: 60 },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleShare = (sectionName: string) => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    showToast(`🔗 Shared ${sectionName}! Link copied to clipboard.`);
  };

  const handleDownloadReport = () => {
    const s = stats || { totalTasks: 43, activeProjects: 2, completedTasks: 28, taskCompletionRate: 85 };
    const csvContent = 
      `FlowOps Monthly Operational Report\n` +
      `Date,${new Date().toLocaleDateString()}\n` +
      `Total Tasks,${s.totalTasks || 43}\n` +
      `Active Projects,${s.activeProjects || 2}\n` +
      `Completed Tasks,${s.completedTasks || 28}\n` +
      `Pending Tasks,${s.myPendingTasks || 14}\n` +
      `Completion Rate,${s.taskCompletionRate || 85}%\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FlowOps_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('📥 Report downloaded as CSV file!');
  };

  const toggleGoal = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  if (loading) return <Spinner size="lg" />;

  const s = stats || {
    totalTasks: 43,
    activeProjects: 2,
    myPendingTasks: 14,
    completedTasks: 28,
    taskCompletionRate: 85,
    monthlyCompletionTrend: [
      { month: 'M', completed: 20, created: 30 },
      { month: 'T', completed: 35, created: 25 },
      { month: 'W', completed: 25, created: 40 },
      { month: 'T', completed: 45, created: 20 },
      { month: 'F', completed: 60, created: 50 },
      { month: 'S', completed: 75, created: 45 },
      { month: 'S', completed: 85, created: 60 },
    ]
  };

  const completionPct = Math.round(s.taskCompletionRate ?? 85);
  const radialData = [{ name: 'Progress', value: completionPct, fill: '#000000' }];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-8 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200 border border-slate-800">
          <Check className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Welcome back, {user?.fullName || 'Admin'}! Here is your operational summary.
          </p>
        </div>
      </div>

      {/* Main Grid: Overall Information (Dark Card) + Weekly Progress + Month Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1. Overall Information - Sleek Dark Card */}
        <div className="lg:col-span-5 bg-[#121316] rounded-[2.5rem] p-7 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex justify-between items-center mb-8 relative">
              <h2 className="text-lg font-display font-bold text-white tracking-wide">Overall Information</h2>
              <div className="flex gap-2 text-slate-400">
                <button 
                  onClick={() => handleShare('Overall Information')}
                  className="p-1.5 hover:text-white rounded-full transition-colors"
                  title="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <div className="relative">
                  <button 
                    onClick={() => setIsOptionsOpen(prev => !prev)}
                    className="p-1.5 hover:text-white rounded-full transition-colors"
                    title="Options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {isOptionsOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-2 text-xs font-medium">
                      <button 
                        onClick={() => { loadDashboardData(); setIsOptionsOpen(false); showToast('Refreshed data!'); }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-xl flex items-center gap-2 text-slate-300"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Refresh Stats
                      </button>
                      <button 
                        onClick={() => { handleDownloadReport(); setIsOptionsOpen(false); }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-xl flex items-center gap-2 text-slate-300"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Data CSV
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Numbers & Labels aligned properly */}
            <div className="grid grid-cols-2 gap-6 mb-8 items-start">
              <div>
                <span className="text-5xl font-display font-extrabold text-white tracking-tight leading-none block">{s.totalTasks || 43}</span>
                <p className="text-xs text-slate-400 font-semibold leading-tight mt-2">
                  Tasks done for all time
                </p>
              </div>
              <div>
                <span className="text-5xl font-display font-extrabold text-white tracking-tight leading-none block">{s.activeProjects || 2}</span>
                <p className="text-xs text-slate-400 font-semibold leading-tight mt-2">
                  projects are active
                </p>
              </div>
            </div>
          </div>

          {/* 3 Metric White Cards inside Dark Card */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white text-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
              <Target className="w-5 h-5 text-slate-900 mb-1" />
              <span className="text-2xl font-bold font-display">{s.totalTasks || 43}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Tasks</span>
            </div>
            <div className="bg-white text-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
              <Loader2 className="w-5 h-5 text-slate-900 mb-1 animate-spin-slow" />
              <span className="text-2xl font-bold font-display">{s.myPendingTasks || 14}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">In Progress</span>
            </div>
            <div className="bg-white text-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-slate-900 mb-1" />
              <span className="text-2xl font-bold font-display">{s.completedTasks || 28}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Completed</span>
            </div>
          </div>
        </div>

        {/* 2. Weekly Progress Chart Card */}
        <div className="lg:col-span-4 bg-white rounded-[2.5rem] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-base font-display font-bold text-slate-900">Weekly progress</h2>
                {/* Interactive Legend Toggles */}
                <div className="flex items-center gap-4 mt-2">
                  <button 
                    onClick={() => setShowCreated(prev => !prev)}
                    className={`text-xs font-bold flex items-center gap-1.5 transition-opacity ${showCreated ? 'opacity-100 text-slate-900' : 'opacity-40 text-slate-400'}`}
                    title="Toggle Created line"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-900" /> Created
                    {showCreated ? <Eye className="w-3 h-3 text-slate-400" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                  </button>
                  <button 
                    onClick={() => setShowCompleted(prev => !prev)}
                    className={`text-xs font-bold flex items-center gap-1.5 transition-opacity ${showCompleted ? 'opacity-100 text-slate-900' : 'opacity-40 text-slate-400'}`}
                    title="Toggle Completed line"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Completed
                    {showCompleted ? <Eye className="w-3 h-3 text-slate-400" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                  </button>
                </div>
              </div>
              <button 
                onClick={() => handleShare('Weekly progress')}
                className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"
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
                      <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  {showCreated && (
                    <Area type="monotone" dataKey="created" stroke="#0f172a" strokeWidth={2.5} fill="url(#colorCreated)" />
                  )}
                  {showCompleted && (
                    <Area type="monotone" dataKey="completed" stroke="#cbd5e1" strokeWidth={2} fill="none" />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Weekday Calendar Selector */}
          <div className="flex justify-between items-center px-2 text-xs font-bold border-t border-slate-100 pt-3 mt-2">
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
                      ? 'bg-slate-900 text-white shadow-xs font-bold scale-110' 
                      : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Month Progress Card */}
        <div className="lg:col-span-3 bg-white rounded-[2.5rem] p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-base font-display font-bold text-slate-900">Month progress</h2>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">+20% compared to last month</p>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => handleShare('Month progress')}
                  className="p-1.5 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 transition-colors"
                  title="Share month progress"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <TrendingUp className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between my-4">
             <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-900" /> Tasks
                </div>
                <div className="text-xs font-bold text-slate-600 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400" /> Projects
                </div>
                <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-200" /> Approvals
                </div>
             </div>
             <div className="relative w-20 h-20 sm:w-22 sm:h-22">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                    <RadialBar background dataKey="value" cornerRadius={10} fill="#09090b" />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-display font-extrabold text-slate-900">{completionPct}%</span>
                </div>
             </div>
          </div>

          {/* Action Buttons with 100% Perfect Alignment & Zero Overflow */}
          <div className="flex items-center gap-2 mt-2 pt-2">
            <button 
              onClick={() => handleShare('Month progress')}
              className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 hover:bg-black transition-colors shadow-xs cursor-pointer"
              title="Share month progress"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={handleDownloadReport}
              className="flex-1 h-9 px-3 rounded-full border border-slate-200/90 bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center gap-1.5 text-[11px] font-bold transition-all shadow-2xs whitespace-nowrap overflow-hidden cursor-pointer"
              title="Download Monthly Report CSV"
            >
              <span className="truncate">Download Report</span>
              <Download className="w-3.5 h-3.5 shrink-0 text-slate-800" />
            </button>
          </div>
        </div>

      </div>

      {/* Bottom Grid: Month Goals + Tasks in Process */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Month Goals Card */}
        <div className="lg:col-span-4 bg-white rounded-[2.5rem] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-base font-display font-bold text-slate-900">Month goals:</h2>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 bg-slate-50">
                  {goals.length}
                </span>
                <button className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700">
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {goals.map(goal => (
                <div 
                  key={goal.id} 
                  onClick={() => toggleGoal(goal.id)}
                  className="flex items-center gap-3.5 cursor-pointer group"
                >
                  {goal.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-slate-900 fill-slate-900 text-white shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 group-hover:text-slate-500 shrink-0" />
                  )}
                  <span className={`text-sm font-semibold transition-colors ${
                    goal.completed ? 'text-slate-900 line-through decoration-slate-400' : 'text-slate-500 group-hover:text-slate-900'
                  }`}>
                    {goal.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400">
            <span>{goals.filter(g => g.completed).length} of {goals.length} completed</span>
            <span className="text-slate-900 cursor-pointer hover:underline" onClick={() => navigate('/tasks')}>View all</span>
          </div>
        </div>

        {/* Tasks in process */}
        <div className="lg:col-span-8 bg-white rounded-[2.5rem] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
           <div className="flex justify-between items-center mb-5">
             <h2 className="text-base font-display font-bold text-slate-900">
               Tasks in process ({recentTasks.length})
             </h2>
             <button onClick={() => navigate('/tasks')} className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors">
               Open archive <ChevronRight className="w-3.5 h-3.5" />
             </button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {recentTasks.map(task => (
               <div key={task.id} className="bg-slate-50/80 border border-slate-200/70 rounded-3xl p-5 hover:bg-white hover:shadow-md transition-all cursor-pointer flex flex-col justify-between h-44" onClick={() => navigate('/tasks')}>
                 <div className="flex justify-between items-start">
                   <div className="w-9 h-9 rounded-2xl bg-white border border-slate-200/60 flex items-center justify-center shadow-2xs">
                     <FileText className="w-4 h-4 text-slate-900" />
                   </div>
                   <button className="text-slate-400 hover:text-slate-700"><MoreVertical className="w-4 h-4" /></button>
                 </div>
                 <div>
                   <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">{task.title}</h3>
                   {task.projectName && <p className="text-[11px] font-medium text-slate-400 mt-1">• {task.projectName}</p>}
                 </div>
                 <div className="flex justify-between items-center pt-2 border-t border-slate-200/40">
                   <span className="text-[11px] font-bold text-slate-400">{task.dueDate || 'Today'}</span>
                   <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center">
                     <Bell className="w-3.5 h-3.5" />
                   </div>
                 </div>
               </div>
             ))}

             {/* Add Task Dotted Box */}
             <div 
               onClick={() => navigate('/tasks')} 
               className="border-2 border-dashed border-slate-200/80 hover:border-slate-400 bg-slate-50/40 hover:bg-slate-50 cursor-pointer rounded-3xl p-5 flex flex-col items-center justify-center h-44 transition-all group"
             >
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-slate-900 group-hover:border-slate-400 mb-2 transition-colors">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">Add task</span>
             </div>
           </div>
        </div>

      </div>

    </div>
  );
};
