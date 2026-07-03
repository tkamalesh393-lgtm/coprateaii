import { useState } from 'react';
import { ArrowLeft, Pencil, Clock, DollarSign, Calendar, CheckCircle2, XCircle, RotateCcw, Loader2 } from 'lucide-react';
import { GrantSubmission, ReviewLog, GrantStatus, UserRole } from '../types';
import { STATUS_STYLES, STATUS_DOT, formatCurrency, formatDate } from '../lib/statusStyles';

interface GrantDetailProps {
  grant: GrantSubmission;
  logs: ReviewLog[];
  currentUserRole: UserRole;
  onBack: () => void;
  onEdit: (grant: GrantSubmission) => void;
  onUpdateStatus?: (grantId: string, status: GrantStatus, comment: string) => void | Promise<void>;
}

const ADMIN_ACTIONS: Array<{ label: string; status: GrantStatus; icon: any; style: string }> = [
  { label: 'Mark under review', status: 'Under Review', icon: Clock, style: 'bg-amber-600 hover:bg-amber-700' },
  { label: 'Request revision', status: 'Needs Revision', icon: RotateCcw, style: 'bg-orange-600 hover:bg-orange-700' },
  { label: 'Approve', status: 'Approved', icon: CheckCircle2, style: 'bg-emerald-600 hover:bg-emerald-700' },
  { label: 'Reject', status: 'Rejected', icon: XCircle, style: 'bg-red-600 hover:bg-red-700' },
];

export default function GrantDetail({
  grant,
  logs,
  currentUserRole,
  onBack,
  onEdit,
  onUpdateStatus,
}: GrantDetailProps) {
  const [comment, setComment] = useState('');
  const [pendingStatus, setPendingStatus] = useState<GrantStatus | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canEdit =
    currentUserRole === 'applicant' && (grant.status === 'Draft' || grant.status === 'Needs Revision');

  const handleConfirmAction = async () => {
    if (!pendingStatus || !onUpdateStatus) return;
    setSubmitting(true);
    try {
      await onUpdateStatus(grant.id, pendingStatus, comment || `Status changed to ${pendingStatus}.`);
      setComment('');
      setPendingStatus(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6" id="grant-detail">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          id="btn-detail-back"
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>
        {canEdit && (
          <button
            onClick={() => onEdit(grant)}
            id="btn-detail-edit"
            className="flex items-center gap-1.5 text-sm font-bold text-slate-700 border border-slate-200 px-4 py-2 rounded-xl hover:border-slate-300 transition cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" /> Edit proposal
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-7 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${STATUS_STYLES[grant.status]}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[grant.status]}`} />
              {grant.status}
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-950 mt-3">
              {grant.title || 'Untitled proposal'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {grant.applicantName} &middot; {grant.organization} &middot; {grant.category}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-3">
            <DollarSign className="w-4 h-4 text-slate-400" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Budget</p>
              <p className="text-sm font-bold text-slate-900">{formatCurrency(grant.budget)}</p>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-3">
            <Clock className="w-4 h-4 text-slate-400" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Timeline</p>
              <p className="text-sm font-bold text-slate-900">{grant.timeline} months</p>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-slate-400" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Last updated</p>
              <p className="text-sm font-bold text-slate-900">{formatDate(grant.updatedAt)}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Abstract</h3>
          <p className="text-sm text-slate-700 leading-relaxed">{grant.abstract}</p>
        </div>

        <div className="mt-6">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Detailed pitch</h3>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{grant.detailedPitch}</p>
        </div>

        {grant.keyDeliverables.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Key deliverables</h3>
            <ul className="space-y-1.5">
              {grant.keyDeliverables.map((d, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 flex-shrink-0" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {currentUserRole === 'admin' && onUpdateStatus && (
        <div className="bg-white border border-slate-200 rounded-2xl p-7 mb-6">
          <h3 className="text-sm font-black text-slate-900 mb-4">Review action</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {ADMIN_ACTIONS.map((a) => (
              <button
                key={a.status}
                onClick={() => setPendingStatus(a.status)}
                id={`btn-action-${a.status.replace(/\s/g, '-')}`}
                className={`flex items-center gap-1.5 text-xs font-bold text-white px-3.5 py-2 rounded-xl transition cursor-pointer ${a.style} ${
                  pendingStatus === a.status ? 'ring-2 ring-offset-2 ring-slate-950' : ''
                }`}
              >
                <a.icon className="w-3.5 h-3.5" /> {a.label}
              </button>
            ))}
          </div>

          {pendingStatus && (
            <div className="space-y-3">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                id="input-review-comment"
                placeholder={`Add a comment explaining why you're moving this to "${pendingStatus}"...`}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400 resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmAction}
                  disabled={submitting}
                  id="btn-confirm-action"
                  className="flex items-center gap-2 bg-slate-950 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirm
                </button>
                <button
                  onClick={() => {
                    setPendingStatus(null);
                    setComment('');
                  }}
                  className="text-sm font-bold text-slate-500 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-7">
        <h3 className="text-sm font-black text-slate-900 mb-4">Review history</h3>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-400">No review activity yet.</p>
        ) : (
          <div className="space-y-5">
            {logs.map((log) => (
              <div key={log.id} className="flex gap-4">
                <div className="flex flex-col items-center flex-shrink-0">
                  <span className={`w-2.5 h-2.5 rounded-full mt-1.5 ${STATUS_DOT[log.statusTo]}`} />
                  <span className="w-px flex-grow bg-slate-100 mt-1" />
                </div>
                <div className="pb-1">
                  <p className="text-sm text-slate-800">
                    <span className="font-bold">{log.authorName}</span>{' '}
                    moved this from <span className="font-semibold">{log.statusFrom}</span> to{' '}
                    <span className="font-semibold">{log.statusTo}</span>
                  </p>
                  {log.comment && <p className="text-sm text-slate-500 mt-1">{log.comment}</p>}
                  <p className="text-[11px] text-slate-400 mt-1">{formatDate(log.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
