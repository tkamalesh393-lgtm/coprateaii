import { motion } from 'motion/react';
import { Cpu, ArrowRight, ShieldCheck, GaugeCircle, FileSearch } from 'lucide-react';

interface LandingPageProps {
  onEnter: () => void;
}

const FEATURES = [
  {
    icon: FileSearch,
    title: 'Structured proposals',
    desc: 'Applicants submit budget, timeline, abstract, and deliverables in one consistent format — no more scattered email threads.',
  },
  {
    icon: GaugeCircle,
    title: 'Live status tracking',
    desc: 'Every proposal moves through Draft, Submitted, Under Review, Needs Revision, Approved, or Rejected with a full audit trail.',
  },
  {
    icon: ShieldCheck,
    title: 'Accountable review',
    desc: 'Each decision is logged with the reviewer, the reasoning, and a timestamp — nothing gets approved in the dark.',
  },
];

export default function LandingPage({ onEnter }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-50" id="landing-page">
      <header className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-slate-950 text-white p-2 rounded-lg">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight block">Corporate AI</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block -mt-1">
              Submissions Portal
            </span>
          </div>
        </div>
        <button
          onClick={onEnter}
          id="btn-landing-signin"
          className="text-sm font-bold text-slate-700 hover:text-slate-950 transition px-4 py-2"
        >
          Sign in
        </button>
      </header>

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-6">
            Internal Grant Review System
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight">
            Fund the AI research
            <br className="hidden sm:block" /> worth funding.
          </h1>
          <p className="mt-5 text-slate-500 text-lg max-w-2xl mx-auto">
            Submit internal AI research proposals, track their review status in real time, and
            give the advisory board everything they need to make a fast, well-documented call.
          </p>
          <div className="mt-9 flex items-center justify-center gap-3">
            <button
              onClick={onEnter}
              id="btn-landing-get-started"
              className="inline-flex items-center gap-2 bg-slate-950 text-white font-bold text-sm px-6 py-3.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
            >
              Get started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 + i * 0.08 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 text-left"
            >
              <div className="bg-slate-950 text-white w-10 h-10 rounded-lg flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-400">
        Corporate AI Submissions Portal — internal use only.
      </footer>
    </div>
  );
}
