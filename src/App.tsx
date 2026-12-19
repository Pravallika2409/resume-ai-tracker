import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Navbar, type View } from '@/components/Navbar';
import { AuthPage } from '@/pages/AuthPage';
import { NewAnalysis } from '@/pages/NewAnalysis';
import { Dashboard } from '@/pages/Dashboard';
import { AdminPage } from '@/pages/AdminPage';
import { ReportPage } from '@/pages/ReportPage';
import type { AnalysisRecord, AnalysisResult } from '@/types/analysis';

function AppShell() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<View>('new');
  const [activeReport, setActiveReport] = useState<{
    result: AnalysisResult;
    jobTitle?: string;
    resumeName?: string;
    date: string;
  } | null>(null);

  // Sync view with route
  useEffect(() => {
    const path = window.location.hash.replace('#/', '') || 'new';
    if (path === 'dashboard') setView('dashboard');
    else if (path === 'admin') setView('admin');
    else if (path === 'new') setView('new');
  }, []);

  const handleViewChange = (v: View) => {
    setView(v);
    setActiveReport(null);
    if (v === 'new') navigate('/new');
    else if (v === 'dashboard') navigate('/dashboard');
    else if (v === 'admin') navigate('/admin');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="skeleton h-12 w-12 rounded-full" />
      </div>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  const openRecord = (r: AnalysisRecord) => {
    setActiveReport({
      result: r.result,
      jobTitle: r.job_title ?? undefined,
      resumeName: r.resume_name ?? undefined,
      date: r.created_at,
    });
    setView('new'); // report renders within the main area
  };

  const onSaved = (result: AnalysisResult, _id: string) => {
    setActiveReport({
      result,
      jobTitle: undefined,
      resumeName: undefined,
      date: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen">
      <Navbar view={view} setView={handleViewChange} />
      <main>
        {activeReport ? (
          <ReportPage
            result={activeReport.result}
            jobTitle={activeReport.jobTitle}
            resumeName={activeReport.resumeName}
            date={activeReport.date}
          />
        ) : view === 'new' ? (
          <NewAnalysis onSaved={onSaved} />
        ) : view === 'dashboard' ? (
          <Dashboard onOpenRecord={openRecord} />
        ) : view === 'admin' ? (
          <AdminPage />
        ) : null}
      </main>
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-slate-400">
          Resume AI Tracker — AI-powered ATS & skill gap analysis. Results are heuristic estimates, not guarantees.
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="*" element={<AppShell />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}

export default App;
