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
import { CalendarDays, Plus, CheckCircle, XCircle } from 'lucide-react';

export const LeavePage: React.FC = () => {
  const { isManager } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    loadRequests();
  }, []);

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
      await api.post('/leave', {
        leaveType,
        startDate,
        endDate,
        reason,
      });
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
      await api.patch(`/leave/${selectedReq.id}/review`, {
        status,
        reviewerNotes,
      });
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

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      default: return 'warning';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Leave Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Submit and manage employee leave requests</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => { resetSubmitForm(); setIsSubmitModalOpen(true); }}>
          Submit Leave Request
        </Button>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No leave requests"
          description="Submit a leave request for vacation, sick, or personal leave."
          action={<Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsSubmitModalOpen(true)}>Submit Request</Button>}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-200 dark:border-slate-700/60">
                <tr>
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Dates</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Status</th>
                  {isManager && <th className="py-3.5 px-4 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      {r.userName}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {r.leaveType}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {r.startDate} → {r.endDate}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {r.reason || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={getStatusVariant(r.status)}>{r.status}</Badge>
                    </td>
                    {isManager && (
                      <td className="py-3.5 px-4 text-right">
                        {r.status === 'PENDING' ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => { setSelectedReq(r); setReviewerNotes(''); setIsReviewModalOpen(true); }}
                          >
                            Review
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">Reviewed</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Submit Leave Modal */}
      <Modal isOpen={isSubmitModalOpen} onClose={() => setIsSubmitModalOpen(false)} title="Submit Leave Request">
        <form onSubmit={handleSubmitLeave} className="space-y-4">
          <Select
            label="Leave Type"
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value as any)}
            options={[
              { value: 'VACATION', label: 'Vacation' },
              { value: 'SICK', label: 'Sick Leave' },
              { value: 'PERSONAL', label: 'Personal Leave' },
              { value: 'OTHER', label: 'Other' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <Input label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for leave..." />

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
            <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-xs space-y-1">
              <p><strong>Employee:</strong> {selectedReq.userName}</p>
              <p><strong>Type:</strong> {selectedReq.leaveType}</p>
              <p><strong>Dates:</strong> {selectedReq.startDate} to {selectedReq.endDate}</p>
              <p><strong>Reason:</strong> {selectedReq.reason || 'None provided'}</p>
            </div>

            <Input
              label="Reviewer Notes"
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="Optional notes for employee..."
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
              <Button variant="danger" icon={<XCircle className="w-4 h-4" />} isLoading={formLoading} onClick={() => handleReview('REJECTED')}>
                Reject
              </Button>
              <Button variant="primary" icon={<CheckCircle className="w-4 h-4" />} isLoading={formLoading} onClick={() => handleReview('APPROVED')}>
                Approve
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
