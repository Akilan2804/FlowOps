import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { ApprovalRequest } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { FileCheck, CheckCircle, XCircle } from 'lucide-react';

export const ApprovalsPage: React.FC = () => {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = async () => {
    try {
      setLoading(true);
      const res = await api.get<{ content: ApprovalRequest[] }>('/approvals');
      setApprovals(res.data.content || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      setActionLoading(true);
      await api.patch(`/approvals/${id}/review`, { status, notes: `Reviewed by manager` });
      loadApprovals();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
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
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Approval Workflow Queue</h1>
        <p className="text-sm text-slate-500">Review pending operational and administrative approval requests</p>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : approvals.length === 0 ? (
        <EmptyState
          title="No pending approvals"
          description="All approval requests have been processed."
          icon={<FileCheck className="w-12 h-12 text-slate-300" />}
        />
      ) : (
        <div className="space-y-4">
          {approvals.map((req) => (
            <Card key={req.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={getStatusVariant(req.status)}>{req.status}</Badge>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{req.type}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">Request from {req.requesterName}</h3>
                {req.notes && <p className="text-xs text-slate-500 mt-1">{req.notes}</p>}
                <p className="text-[11px] text-slate-400 mt-2">Submitted on {new Date(req.createdAt).toLocaleDateString()}</p>
              </div>

              {req.status === 'PENDING' && (
                <div className="flex items-center gap-2 sm:gap-3 shrink-0 w-full sm:w-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<XCircle className="w-4 h-4 text-red-500" />}
                    isLoading={actionLoading}
                    onClick={() => handleReview(req.id, 'REJECTED')}
                    className="flex-1 sm:flex-initial justify-center"
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    icon={<CheckCircle className="w-4 h-4" />}
                    isLoading={actionLoading}
                    onClick={() => handleReview(req.id, 'APPROVED')}
                    className="flex-1 sm:flex-initial justify-center"
                  >
                    Approve
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
