import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, User as UserIcon, Cpu, Loader2 } from 'lucide-react';

import { User, GrantSubmission, ReviewLog, GrantStatus } from './types';
import { supabase } from './lib/supabaseClient';
import * as api from './lib/api';

import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import GrantForm from './components/GrantForm';
import GrantDetail from './components/GrantDetail';
import ApplicantView from './components/ApplicantView';
import AdminView from './components/AdminView';

type View = 'landing' | 'auth' | 'dashboard' | 'submit-form' | 'detail';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('landing');
  const [submissions, setSubmissions] = useState<GrantSubmission[]>([]);
  const [logs, setLogs] = useState<ReviewLog[]>([]);

  const [checkingSession, setCheckingSession] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedGrant, setSelectedGrant] = useState<GrantSubmission | null>(null);
  const [editingGrant, setEditingGrant] = useState<GrantSubmission | undefined>(undefined);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    setErrorMessage(null);
    try {
      const [grants, reviewLogs] = await Promise.all([api.fetchGrants(), api.fetchLogs()]);
      setSubmissions(grants);
      setLogs(reviewLogs);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load data from the server.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Restore session on load, and react to auth changes (e.g. token refresh, sign-out elsewhere)
  useEffect(() => {
    let active = true;

    api.getCurrentUser().then((user) => {
      if (!active) return;
      setCurrentUser(user);
      setView(user ? 'dashboard' : 'landing');
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setCurrentUser(null);
        setView('landing');
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, loadData]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleLogout = async () => {
    await api.signOut();
    setCurrentUser(null);
    setSubmissions([]);
    setLogs([]);
    setView('landing');
    setSelectedGrant(null);
    setEditingGrant(undefined);
  };

  const handleInitiateGrant = () => {
    setEditingGrant(undefined);
    setView('submit-form');
  };

  const handleEditGrant = (grant: GrantSubmission) => {
    setEditingGrant(grant);
    setView('submit-form');
  };

  const handleSubmitGrant = async (grantData: Partial<GrantSubmission>) => {
    if (!currentUser) return;
    setErrorMessage(null);
    try {
      if (editingGrant) {
        await api.updateGrant(currentUser, editingGrant.id, editingGrant.status, grantData);
      } else {
        await api.createGrant(currentUser, grantData);
      }
      await loadData();
      setView('dashboard');
      setEditingGrant(undefined);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save the proposal.');
    }
  };

  const handleUpdateStatus = async (grantId: string, nextStatus: GrantStatus, comment: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    const grant = submissions.find((g) => g.id === grantId);
    if (!grant) return;
    setErrorMessage(null);
    try {
      await api.updateGrantStatus(currentUser, grantId, grant.status, nextStatus, comment);
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update status.');
    }
  };

  const handleSelectGrant = (grant: GrantSubmission) => {
    setSelectedGrant(grant);
    setView('detail');
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans" id="app-root">
      {currentUser && (
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 px-6 py-4" id="app-header">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('dashboard')} id="header-brand">
              <div className="bg-slate-950 text-white p-2 rounded-lg">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight block">Corporate AI</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block -mt-1">Submissions Portal</span>
              </div>
            </div>

            <div className="flex items-center gap-4" id="header-user-menu">
              <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 py-1.5 px-3.5 rounded-full text-xs">
                <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-bold text-slate-700">{currentUser.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                  currentUser.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                }`}>
                  {currentUser.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 rounded-xl bg-slate-50 transition cursor-pointer"
                title="Log out of session"
                id="btn-header-logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
      )}

      {errorMessage && (
        <div className="bg-red-50 border-b border-red-200 text-red-700 text-sm px-6 py-3 text-center">
          {errorMessage}
        </div>
      )}

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <LandingPage onEnter={() => setView('auth')} />
            </motion.div>
          )}

          {view === 'auth' && (
            <motion.div key="auth" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <AuthPage onBack={() => setView('landing')} onLogin={handleLogin} />
            </motion.div>
          )}

          {view === 'dashboard' && currentUser && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="py-10">
              {loadingData ? (
                <div className="flex justify-center py-24">
                  <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
                </div>
              ) : currentUser.role === 'applicant' ? (
                <ApplicantView
                  currentUser={currentUser}
                  submissions={submissions}
                  onSelectGrant={handleSelectGrant}
                  onInitiateGrant={handleInitiateGrant}
                />
              ) : (
                <AdminView
                  currentUser={currentUser}
                  submissions={submissions}
                  logs={logs}
                  onSelectGrant={handleSelectGrant}
                  onUpdateStatus={handleUpdateStatus}
                />
              )}
            </motion.div>
          )}

          {view === 'submit-form' && currentUser && (
            <motion.div key="form" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.25 }} className="py-10">
              <GrantForm onBack={() => setView('dashboard')} onSubmit={handleSubmitGrant} editingGrant={editingGrant} />
            </motion.div>
          )}

          {view === 'detail' && currentUser && selectedGrant && (
            <motion.div key="detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="py-10">
              <GrantDetail
                grant={submissions.find((g) => g.id === selectedGrant.id) || selectedGrant}
                logs={logs.filter((l) => l.grantId === selectedGrant.id)}
                currentUserRole={currentUser.role}
                onBack={() => setView('dashboard')}
                onEdit={handleEditGrant}
                onUpdateStatus={handleUpdateStatus}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
