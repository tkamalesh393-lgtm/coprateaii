import { useState } from 'react';
import { ArrowLeft, Plus, X, Loader2 } from 'lucide-react';
import { GrantSubmission } from '../types';
import { CATEGORIES } from '../mockData';

interface GrantFormProps {
  onBack: () => void;
  onSubmit: (data: Partial<GrantSubmission>) => void | Promise<void>;
  editingGrant?: GrantSubmission;
}

export default function GrantForm({ onBack, onSubmit, editingGrant }: GrantFormProps) {
  const [title, setTitle] = useState(editingGrant?.title ?? '');
  const [category, setCategory] = useState(editingGrant?.category ?? CATEGORIES[0]);
  const [budget, setBudget] = useState(editingGrant?.budget ?? 50000);
  const [timeline, setTimeline] = useState(editingGrant?.timeline ?? 12);
  const [abstract, setAbstract] = useState(editingGrant?.abstract ?? '');
  const [detailedPitch, setDetailedPitch] = useState(editingGrant?.detailedPitch ?? '');
  const [deliverables, setDeliverables] = useState<string[]>(
    editingGrant?.keyDeliverables?.length ? editingGrant.keyDeliverables : ['']
  );
  const [submitting, setSubmitting] = useState(false);

  const updateDeliverable = (i: number, value: string) => {
    setDeliverables((prev) => prev.map((d, idx) => (idx === i ? value : d)));
  };

  const addDeliverable = () => setDeliverables((prev) => [...prev, '']);
  const removeDeliverable = (i: number) =>
    setDeliverables((prev) => prev.filter((_, idx) => idx !== i));

  const buildPayload = (status: GrantSubmission['status']): Partial<GrantSubmission> => ({
    title,
    category,
    budget: Number(budget),
    timeline: Number(timeline),
    abstract,
    detailedPitch,
    keyDeliverables: deliverables.map((d) => d.trim()).filter(Boolean),
    status,
  });

  const handleSave = async (status: GrantSubmission['status']) => {
    setSubmitting(true);
    try {
      await onSubmit(buildPayload(status));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6" id="grant-form">
      <button
        onClick={onBack}
        id="btn-form-back"
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </button>

      <h1 className="text-2xl font-black tracking-tight text-slate-950">
        {editingGrant ? 'Edit proposal' : 'New research proposal'}
      </h1>
      <p className="text-sm text-slate-500 mt-1.5 mb-8">
        Fill in the details the advisory board needs to evaluate this project.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave('Submitted');
        }}
        className="space-y-6"
      >
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Project title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              id="input-title"
              className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
              placeholder="e.g. DeepGlow: Real-time Generative Radiance Fields"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                id="select-category"
                className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400 bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Budget (USD)</label>
              <input
                required
                type="number"
                min={0}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                id="input-budget"
                className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Timeline (months)</label>
              <input
                required
                type="number"
                min={1}
                value={timeline}
                onChange={(e) => setTimeline(Number(e.target.value))}
                id="input-timeline"
                className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">
              Abstract <span className="text-slate-400 normal-case font-medium">(1-2 sentence summary)</span>
            </label>
            <textarea
              required
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              rows={3}
              id="input-abstract"
              className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400 resize-none"
              placeholder="A concise summary the board can scan in ten seconds."
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Detailed pitch</label>
            <textarea
              required
              value={detailedPitch}
              onChange={(e) => setDetailedPitch(e.target.value)}
              rows={6}
              id="input-pitch"
              className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400 resize-none"
              placeholder="Explain the problem, your approach, and why it matters."
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Key deliverables</label>
            <div className="mt-1.5 space-y-2">
              {deliverables.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    value={d}
                    onChange={(e) => updateDeliverable(i, e.target.value)}
                    id={`input-deliverable-${i}`}
                    className="flex-grow border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
                    placeholder={`Deliverable ${i + 1}`}
                  />
                  {deliverables.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDeliverable(i)}
                      className="p-2 text-slate-400 hover:text-red-600 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addDeliverable}
                id="btn-add-deliverable"
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add deliverable
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSave('Draft')}
            id="btn-save-draft"
            className="flex items-center gap-2 text-sm font-bold text-slate-600 px-5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 transition disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Save as draft
          </button>
          <button
            type="submit"
            disabled={submitting}
            id="btn-submit-proposal"
            className="flex items-center gap-2 text-sm font-bold text-white bg-slate-950 px-6 py-2.5 rounded-xl hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit for review
          </button>
        </div>
      </form>
    </div>
  );
}
