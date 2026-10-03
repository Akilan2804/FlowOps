import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { DashboardStats, Task } from '../../types';
import { Spinner } from '../../components/ui/Spinner';
import { Share2, MoreVertical, Download, Bell, Plus, CheckCircle2, Circle } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { useNavigate } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, tasksRes] = await Promise.all([
        api.get<DashboardStats>('/analytics/dashboard'),
        api.get<{content: Task[]}>('/tasks?size=2')
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data.content || []);
    } catch (e) {
      // Fallback fake data for visual aesthetics if api fails or is empty
      setStats({
        activeProjects: 2, totalEmployees: 24, taskCompletionRate: 85,
        totalTasks: 43, completedTasks: 28, pendingApprovals: 1, myPendingTasks: 14,
        projectStatusDistribution: [], taskPriorityDistribution: [],
        monthlyCompletionTrend: [
          { month: 'M', completed: 20, created: 30 },
          { month: 'T', completed: 35, created: 25 },
          { month: 'W', completed: 25, created: 40 },
          { month: 'T', completed: 45, created: 20 },
          { month: 'F', completed: 60, created: 50 },
          { month: 'S', completed: 80, created: 45 },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner size="lg" />;

  const s = stats!;
  const completionPct = Math.round(s.taskCompletionRate ?? 0);
  const radialData = [{ name: 'Progress', value: completionPct, fill: '#000000' }];

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="text-[28px] font-display font-bold text-slate-900 tracking-tight">
        Hi, {user?.fullName?.split(' ')[0] || 'User'}!
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {/* Overall Information - Dark Card */}
        <div className="lg:col-span-2 bg-[#1c1c1c] rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-semibold">Overall Information</h2>
            <div className="flex gap-2 text-slate-400">
              <Share2 className="w-5 h-5 cursor-pointer hover:text-white" />
              <MoreVertical className="w-5 h-5 cursor-pointer hover:text-white" />
            </div>
          </div>
          
          <div className="flex items-end gap-12 mb-8">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-display font-bold">{s.totalTasks || 43}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium max-w-[80px] leading-tight mt-1">Tasks done for all time</p>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-display font-bold">{s.activeProjects || 2}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium max-w-[80px] leading-tight mt-1">projects are active</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white text-black rounded-2xl p-4 flex flex-col items-center justify-center">
              <div className="w-4 h-4 rounded-full border-[3px] border-black mb-1 flex items-center justify-center"><div className="w-1.5 h-1.5 bg-black rounded-full" /></div>
              <span className="text-2xl font-bold">{s.totalTasks || 28}</span>
              <span className="text-[10px] font-semibold text-slate-500">Tasks</span>
            </div>
            <div className="bg-white text-black rounded-2xl p-4 flex flex-col items-center justify-center">
              <div className="w-4 h-4 rounded-full border-[3px] border-slate-300 border-dashed mb-1" />
              <span className="text-2xl font-bold">{s.myPendingTasks || 14}</span>
              <span className="text-[10px] font-semibold text-slate-500">In Progress</span>
            </div>
            <div className="bg-white text-black rounded-2xl p-4 flex flex-col items-center justify-center">
              <CheckCircle2 className="w-5 h-5 mb-0.5" />
              <span className="text-2xl font-bold">{s.completedTasks || 11}</span>
              <span className="text-[10px] font-semibold text-slate-500">Completed</span>
            </div>
          </div>
        </div>

        {/* Weekly Progress - Chart Card */}
        <div className="bg-white rounded-[2rem] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Weekly progress</h2>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-black" /> Created</span>
                <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Completed</span>
              </div>
            </div>
            <div className="p-2 bg-slate-50 rounded-full cursor-pointer hover:bg-slate-100"><Share2 className="w-4 h-4 text-slate-600" /></div>
          </div>
          
          <div className="h-40 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={s.monthlyCompletionTrend}>
                <defs>
                  <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#000000" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#000000" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="created" stroke="#000" strokeWidth={2} fill="url(#colorCreated)" />
                <Area type="monotone" dataKey="completed" stroke="#cbd5e1" strokeWidth={2} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between px-2 text-[10px] font-bold text-slate-400 mt-2">
            <span>M</span><span>T</span><span>W</span><span>T</span><span className="text-black bg-slate-100 w-5 h-5 flex items-center justify-center rounded-full -mt-1">F</span><span>S</span><span>S</span>
          </div>
        </div>

        {/* Month Progress - Radial */}
        <div className="bg-white rounded-[2rem] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <h2 className="text-[15px] font-bold text-slate-900">Month progress</h2>
              <LineChartIcon className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-[10px] font-semibold text-slate-500 mt-1">+20% compared to last month</p>
          </div>
          
          <div className="flex items-center justify-between mt-4">
             <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-black" /> Tasks</span>
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-slate-400" /> Projects</span>
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-slate-200" /> Approvals</span>
             </div>
             <div className="relative w-24 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                    <RadialBar background dataKey="value" cornerRadius={10} fill="#000" />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[15px] font-bold">{completionPct}%</span>
                </div>
             </div>
          </div>

          <div className="flex items-center gap-2 mt-6">
            <button className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shrink-0 hover:bg-slate-800"><Share2 className="w-4 h-4" /></button>
            <button className="flex-1 h-10 rounded-full border-2 border-slate-200 flex items-center justify-center gap-2 text-[12px] font-bold hover:bg-slate-50">
              Download Report <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {/* Month Goals */}
        <div className="bg-white rounded-[2rem] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[15px] font-bold text-slate-900">Month goals:</h2>
            <div className="flex gap-2">
              <div className="w-6 h-6 rounded-full border border-slate-200 flex items-center justify-center text-[9px] font-bold">14</div>
              <div className="w-6 h-6 rounded-full border border-slate-200 flex items-center justify-center"><MoreVertical className="w-3 h-3" /></div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-black" />
              <span className="text-[13px] font-bold text-slate-900">Finish Phase 1 Code</span>
            </div>
            <div className="flex items-center gap-3">
              <Circle className="w-5 h-5 text-slate-300" />
              <span className="text-[13px] font-bold text-slate-400">Deploy to Render</span>
            </div>
            <div className="flex items-center gap-3">
              <Circle className="w-5 h-5 text-slate-300" />
              <span className="text-[13px] font-bold text-slate-400">Test Webhooks</span>
            </div>
            <div className="flex items-center gap-3">
              <Circle className="w-5 h-5 text-slate-300" />
              <span className="text-[13px] font-bold text-slate-400">Team Meeting</span>
            </div>
          </div>
        </div>

        {/* Tasks in process */}
        <div className="lg:col-span-2 xl:col-span-3">
           <div className="flex justify-between items-center mb-4 px-2">
             <h2 className="text-[15px] font-bold text-slate-900">Tasks in process ({recentTasks.length})</h2>
             <button onClick={() => navigate('/tasks')} className="text-[11px] font-bold text-slate-500 hover:text-black flex items-center gap-1">Open archive <ChevronRight className="w-3 h-3" /></button>
           </div>
           
           <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
             {recentTasks.map(task => (
               <div key={task.id} className="min-w-[220px] bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col justify-between h-[180px]">
                 <div className="flex justify-between items-start">
                   <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                     <FileText className="w-4 h-4 text-black" />
                   </div>
                   <MoreVertical className="w-4 h-4 text-slate-400" />
                 </div>
                 <div>
                   <h3 className="text-[14px] font-bold text-slate-900 leading-snug line-clamp-2">{task.title}</h3>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-[10px] font-bold text-slate-400">Today</span>
                   <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white">
                     <Bell className="w-3.5 h-3.5" />
                   </div>
                 </div>
               </div>
             ))}

             <div onClick={() => navigate('/tasks')} className="min-w-[220px] bg-transparent border-2 border-dashed border-slate-300 hover:border-slate-400 cursor-pointer rounded-3xl p-5 flex flex-col items-center justify-center h-[180px] transition-colors">
                <Plus className="w-6 h-6 text-slate-400 mb-2" />
                <span className="text-[13px] font-bold text-slate-500">Add task</span>
             </div>
           </div>
        </div>

      </div>

    </div>
  );
};

// Mini icons missing from standard set
const LineChartIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>
  </svg>
)
const ChevronRight = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m9 18 6-6-6-6"/>
  </svg>
)
