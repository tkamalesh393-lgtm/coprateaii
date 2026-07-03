import { useState } from 'react';
import { ArrowLeft, Cpu, Loader2 } from 'lucide-react';
import { User } from '../types';
import * as api from '../lib/api';

interface AuthPageProps {
  onBack: () => void;
  onLogin: (user: User) => void;
}

type Mode = 'signin' | 'signup';

export default function AuthPage({ onBack, onLogin }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>('signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState<'applicant' | 'admin'>('applicant');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user =
        mode === 'signin'
          ? await api.signIn(email, password)
          : await api.signUp(name, email, password, organization, role);
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12" id="auth-page">
      <div className="w-full max-w-md">
        <button
          onClick={onBack}
          id="btn-auth-back"
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-3 mb-8">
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

        <div className="bg-white border border-slate-200 rounded-2xl p-7">
          <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-6">
            <button
              type="button"
              id="btn-mode-signin"
              onClick={() => setMode('signin')}
              className={`flex-1 text-sm font-bold py-2 rounded-lg transition cursor-pointer ${
                mode === 'signin' ? 'bg-white shadow text-slate-950' : 'text-slate-500'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              id="btn-mode-signup"
              onClick={() => setMode('signup')}
              className={`flex-1 text-sm font-bold py-2 rounded-lg transition cursor-pointer ${
                mode === 'signup' ? 'bg-white shadow text-slate-950' : 'text-slate-500'
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Full name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  id="input-name"
                  className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
                  placeholder="Dr. Elena Rostova"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Work email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                id="input-email"
                className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Password</label>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                id="input-password"
                className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
                placeholder="At least 6 characters"
              />
            </div>

            {mode === 'signup' && (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Organization</label>
                  <input
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    id="input-organization"
                    className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-400"
                    placeholder="Neural Dynamics Labs"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Account type</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      id="btn-role-applicant"
                      onClick={() => setRole('applicant')}
                      className={`text-sm font-bold py-2.5 rounded-xl border transition cursor-pointer ${
                        role === 'applicant'
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      Applicant
                    </button>
                    <button
                      type="button"
                      id="btn-role-admin"
                      onClick={() => setRole('admin')}
                      className={`text-sm font-bold py-2.5 rounded-xl border transition cursor-pointer ${
                        role === 'admin'
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      Reviewer / Admin
                    </button>
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              id="btn-auth-submit"
              className="w-full flex items-center justify-center gap-2 bg-slate-950 text-white font-bold text-sm py-3 rounded-xl hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>

        {mode === 'signup' && (
          <p className="text-center text-xs text-slate-400 mt-5">
            Depending on your Supabase project settings, you may need to confirm your email
            before signing in.
          </p>
        )}
      </div>
    </div>
  );
}
