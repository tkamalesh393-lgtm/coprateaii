import { useMemo, useState } from 'react';
import { FileText, Inbox, Search } from 'lucide-react';
import { User, GrantSubmission, ReviewLog, GrantStatus } from '../types';
import { STATUS_STYLES, STATUS_DOT, formatCurrency, formatDate } from '../lib/statusStyles';

interface AdminViewProps {
  currentUser: User;
  submissions: GrantSubmission[];
  logs: ReviewLog[];
  onSelectGrant: (grant: GrantSubmission) => void;
  onUpdateStatus: (grantId: string, status: GrantStatus, comment: string) => void;
}

const FILTERS: Array<GrantStatus | 'All'> = [
  'All',
  'Submitted',
  'Under Review',
  'Needs Revision',
  'Approved',
  'Rejected',
];

export default function AdminView({ submissions, onSelectGrant }: AdminViewProps) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [query, setQuery] = useState('');

  const stats = [
    { label: 'Total submitted', value: submissions.filter((g) => g.status !== 'Draft').length },
    { label: 'Awaiting review', value: submissions.filter((g) => g.status === 'Submitted').length },
    { label: 'Under review', value: submissions.filter((g) => g.status === 'Under Review').length },
    { label: 'Approved', value: submissions.filter((g) => g.status === 'Approved').length },
  ];

  const filtered = useMemo(() => {
    return submissions
      .filter((g) => g.status !== 'Draft')
      .filter((g) => filter === 'All' || g.status === filter)
      .filter((g) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          g.title.toLowerCase().includes(q) ||
          g.applicantName.toLowerCase().includes(q) ||
          g.organization.toLowerCase().includes(q)
        );
      });
  }, [submissions, filter, query]);

  return (
    <div className="max-w-6xl mx-auto px-6" id="admin-view">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-slate-950">Advisory board review</h1>
        <p className="text-sm text-slate-500 mt-1">Triage and evaluate submitted research proposals.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-2xl font-black text-slate-950">{s.value}</p>
            <p className="text-xs text-slate-500 font-semibold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              id={`filter-${f.replace(/\s/g, '-')}`}
              className={`text-xs font-bold px-3.5 py-2 rounded-full border transition cursor-pointer ${
                filter === f
                  ? 'bg-slate-950 text-white border-slate-950'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            id="input-search"
            placeholder="Search proposals..."
            className="pl-8 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400 w-56"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-16 text-center">
          <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">No proposals match this filter</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {filtered.map((g, i) => (
            <button
              key={g.id}
              onClick={() => onSelectGrant(g)}
              id={`row-admin-grant-${g.id}`}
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
                  {g.applicantName} &middot; {g.organization} &middot; {formatCurrency(g.budget)} &middot;{' '}
                  {formatDate(g.updatedAt)}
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
