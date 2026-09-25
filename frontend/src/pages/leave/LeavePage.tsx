import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { LeaveRequest } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { CalendarDays, Plus, CheckCircle, XCircle, Clock, Users, Umbrella, Stethoscope, User } from 'lucide-react';

const LEAVE_TYPE_META: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  VACATION:  { label: 'Vacation',      color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',   icon: <Umbrella className="w-3.5 h-3.5" /> },
  SICK:      { label: 'Sick Leave',    color: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',       icon: <Stethoscope className="w-3.5 h-3.5" /> },
  PERSONAL:  { label: 'Personal',      color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300', icon: <User className="w-3.5 h-3.5" /> },
  OTHER:     { label: 'Other',         color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',  icon: <CalendarDays className="w-3.5 h-3.5" /> },
};

const getDayCount = (start: string, end: string) => {
  if (!start || !end) return 0;
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
};

export const LeavePage: React.FC = () => {
  const { isManager } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Submit Modal
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<'VACATION' | 'SICK' | 'PERSONAL' | 'OTHER'>('VACATION');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Review Modal
  const [selectedReq, setSelectedReq] = useState<LeaveRequest | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewerNotes, setReviewerNotes] = useState('');

  useEffect(() => { loadRequests(); }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get<{ content: LeaveRequest[] }>('/leave');
      setRequests(res.data.content || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      await api.post('/leave', { leaveType, startDate, endDate, reason });
      setIsSubmitModalOpen(false);
      resetSubmitForm();
      loadRequests();
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleReview = async (status: 'APPROVED' | 'REJECTED') => {
    if (!selectedReq) return;
    try {
      setFormLoading(true);
      await api.patch(`/leave/${selectedReq.id}/review`, { status, reviewerNotes });
      setIsReviewModalOpen(false);
      setSelectedReq(null);
      setReviewerNotes('');
      loadRequests();
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const resetSubmitForm = () => {
    setLeaveType('VACATION');
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  const pending = requests.filter(r => r.status === 'PENDING');
  const approved = requests.filter(r => r.status === 'APPROVED');
  const rejected = requests.filter(r => r.status === 'REJECTED');

  const filteredRequests = activeTab === 'all' ? requests
    : activeTab === 'pending' ? pending
    : activeTab === 'approved' ? approved
    : rejected;

  const TABS = [
    { id: 'all' as const,      label: 'All',      count: requests.length },
    { id: 'pending' as const,  label: 'Pending',  count: pending.length,  dot: 'bg-amber-500' },
    { id: 'approved' as const, label: 'Approved', count: approved.length, dot: 'bg-emerald-500' },
    { id: 'rejected' as const, label: 'Rejected', count: rejected.length, dot: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Leave Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Submit and manage employee time-off requests</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => { resetSubmitForm(); setIsSubmitModalOpen(true); }}>
          Request Time Off
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: requests.length, icon: <CalendarDays className="w-5 h-5" />, color: 'text-brand-600 bg-brand-100 dark:bg-brand-900/40' },
          { label: 'Pending Review', value: pending.length,  icon: <Clock className="w-5 h-5" />,        color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/40' },
          { label: 'Approved',       value: approved.length, icon: <CheckCircle className="w-5 h-5" />,  color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40' },
          { label: 'Rejected',       value: rejected.length, icon: <XCircle className="w-5 h-5" />,      color: 'text-red-600 bg-red-100 dark:bg-red-900/40' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stat.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-700">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.dot && <span className={`w-2 h-2 rounded-full ${tab.dot}`} />}
            {tab.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
              activeTab === tab.id
                ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <Spinner size="lg" />
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          title="No leave requests"
          description={activeTab === 'all' ? 'Submit a leave request for vacation, sick, or personal leave.' : `No ${activeTab} requests.`}
          action={activeTab === 'all' ? <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsSubmitModalOpen(true)}>Request Time Off</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((r) => {
            const meta = LEAVE_TYPE_META[r.leaveType] || LEAVE_TYPE_META.OTHER;
            const days = getDayCount(r.startDate, r.endDate);
            return (
              <Card key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-sm flex-shrink-0">
                    {r.userName ? r.userName.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{r.userName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${meta.color}`}>
                        {meta.icon} {meta.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {r.startDate} → {r.endDate} ({days} day{days !== 1 ? 's' : ''})
                      </span>
                    </div>
                    {r.reason && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">"{r.reason}"</p>}
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' :
                    r.status === 'REJECTED' ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                    'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                  }`}>
                    {r.status === 'PENDING' ? '⏳ Pending' : r.status === 'APPROVED' ? '✓ Approved' : '✕ Rejected'}
                  </span>
                  {isManager && r.status === 'PENDING' && (
                    <Button
                      size="sm"
                      onClick={() => { setSelectedReq(r); setReviewerNotes(''); setIsReviewModalOpen(true); }}
                    >
                      Review
                    </Button>
                  )}
                  {r.reviewerNotes && <p className="text-[10px] text-slate-400 italic max-w-[160px] text-right">"{r.reviewerNotes}"</p>}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Submit Leave Modal */}
      <Modal isOpen={isSubmitModalOpen} onClose={() => setIsSubmitModalOpen(false)} title="Request Time Off">
        <form onSubmit={handleSubmitLeave} className="space-y-4">
          <Select
            label="Leave Type"
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value as any)}
            options={[
              { value: 'VACATION', label: '🌴 Vacation' },
              { value: 'SICK', label: '🤒 Sick Leave' },
              { value: 'PERSONAL', label: '👤 Personal Leave' },
              { value: 'OTHER', label: '📅 Other' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          {startDate && endDate && (
            <div className="text-xs text-center text-brand-600 dark:text-brand-400 font-medium bg-brand-50 dark:bg-brand-900/30 rounded-lg py-2">
              📅 {getDayCount(startDate, endDate)} day{getDayCount(startDate, endDate) !== 1 ? 's' : ''} requested
            </div>
          )}
          <Input label="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Brief reason for leave..." />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <Button variant="secondary" onClick={() => setIsSubmitModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={formLoading}>Submit Request</Button>
          </div>
        </form>
      </Modal>

      {/* Manager Review Modal */}
      <Modal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} title="Review Leave Request">
        {selectedReq && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl space-y-2 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
                  {selectedReq.userName?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{selectedReq.userName}</p>
                  <p className="text-xs text-slate-500">{LEAVE_TYPE_META[selectedReq.leaveType]?.label}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div><span className="text-slate-400">From:</span> <span className="font-medium">{selectedReq.startDate}</span></div>
                <div><span className="text-slate-400">To:</span> <span className="font-medium">{selectedReq.endDate}</span></div>
                <div className="col-span-2"><span className="text-slate-400">Days:</span> <span className="font-medium">{getDayCount(selectedReq.startDate, selectedReq.endDate)}</span></div>
              </div>
              {selectedReq.reason && <p className="text-xs text-slate-600 dark:text-slate-400 italic border-t border-slate-200 dark:border-slate-700 pt-2">"{selectedReq.reason}"</p>}
            </div>

            <Input
              label="Reviewer Notes (optional)"
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="Optional message to the employee..."
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
              <Button variant="danger" icon={<XCircle className="w-4 h-4" />} isLoading={formLoading} onClick={() => handleReview('REJECTED')}>
                Reject
              </Button>
              <Button icon={<CheckCircle className="w-4 h-4" />} isLoading={formLoading} onClick={() => handleReview('APPROVED')}>
                Approve
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
