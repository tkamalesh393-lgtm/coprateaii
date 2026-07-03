import { Plus, FileText, Inbox } from 'lucide-react';
import { User, GrantSubmission } from '../types';
import { STATUS_STYLES, STATUS_DOT, formatCurrency, formatDate } from '../lib/statusStyles';

interface ApplicantViewProps {
  currentUser: User;
  submissions: GrantSubmission[];
  onSelectGrant: (grant: GrantSubmission) => void;
  onInitiateGrant: () => void;
}

export default function ApplicantView({
  currentUser,
  submissions,
  onSelectGrant,
  onInitiateGrant,
}: ApplicantViewProps) {
  const mine = submissions.filter((g) => g.applicantId === currentUser.id);

  const stats = [
    { label: 'Total proposals', value: mine.length },
    { label: 'Under review', value: mine.filter((g) => g.status === 'Under Review').length },
    { label: 'Approved', value: mine.filter((g) => g.status === 'Approved').length },
    { label: 'Needs revision', value: mine.filter((g) => g.status === 'Needs Revision').length },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6" id="applicant-view">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">
            Welcome back, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your research proposals and their review status.
          </p>
        </div>
        <button
          onClick={onInitiateGrant}
          id="btn-new-proposal"
          className="flex items-center gap-2 bg-slate-950 text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New proposal
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-2xl font-black text-slate-950">{s.value}</p>
            <p className="text-xs text-slate-500 font-semibold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {mine.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-16 text-center">
          <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">No proposals yet</p>
          <p className="text-sm text-slate-400 mt-1">Submit your first research proposal to get started.</p>
          <button
            onClick={onInitiateGrant}
            className="mt-5 inline-flex items-center gap-2 bg-slate-950 text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New proposal
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {mine.map((g, i) => (
            <button
              key={g.id}
              onClick={() => onSelectGrant(g)}
              id={`row-grant-${g.id}`}
              className={`w-full text-left flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition cursor-pointer ${
                i !== 0 ? 'border-t border-slate-100' : ''
              }`}
            >
              <div className="bg-slate-100 text-slate-500 w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex-grow min-w-0">
                <p className="font-bold text-sm text-slate-900 truncate">{g.title || 'Untitled proposal'}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {g.category} &middot; {formatCurrency(g.budget)} &middot; {formatDate(g.updatedAt)}
                </p>
              </div>
              <span
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex-shrink-0 ${STATUS_STYLES[g.status]}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[g.status]}`} />
                {g.status}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
