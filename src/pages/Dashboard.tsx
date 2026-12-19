import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, TrendingUp, PlusCircle, Clock, ChevronRight, BarChart3 } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { AnalysisRecord } from '@/types/analysis';
import { ScoreRing } from '@/components/ScoreRing';
import { ProgressBar } from '@/components/ProgressBar';

export function Dashboard({ onOpenRecord }: { onOpenRecord: (r: AnalysisRecord) => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) setRecords(data as AnalysisRecord[]);
      setLoading(false);
    })();
  }, []);

  const avgScore = records.length
    ? Math.round(records.reduce((a, r) => a + r.ats_score, 0) / records.length)
    : 0;
  const bestScore = records.length ? Math.max(...records.map((r) => r.ats_score)) : 0;
  const trendData = [...records]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((r, i) => ({
      name: `#${i + 1}`,
      score: r.ats_score,
      date: new Date(r.created_at).toLocaleDateString(),
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold font-display">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Welcome back{user?.email ? `, ${user.email}` : ''}. Here's your analysis history.
          </p>
        </div>
        <button onClick={() => navigate('/new')} className="btn-primary">
          <PlusCircle size={16} /> New Analysis
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-brand-50 dark:bg-brand-900/30 rounded-xl p-3">
            <FileText className="text-brand-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{records.length}</div>
            <div className="text-xs text-slate-500">Total Analyses</div>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-accent-50 dark:bg-accent-900/30 rounded-xl p-3">
            <TrendingUp className="text-accent-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{avgScore}%</div>
            <div className="text-xs text-slate-500">Average ATS Score</div>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-amber-50 dark:bg-amber-900/30 rounded-xl p-3">
            <BarChart3 className="text-amber-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{bestScore}%</div>
            <div className="text-xs text-slate-500">Best Score</div>
          </div>
        </div>
        <div className="card p-5 flex flex-col items-center justify-center">
          <ScoreRing score={avgScore} size={70} strokeWidth={6} />
          <div className="text-xs text-slate-500 mt-1">Avg Score</div>
        </div>
      </div>

      {/* Trend chart */}
      {records.length >= 2 && (
        <div className="card p-5 animate-fade-in-up">
          <h3 className="flex items-center gap-2 font-semibold font-display mb-4">
            <TrendingUp size={18} className="text-brand-500" /> Improvement Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <ReferenceLine y={75} stroke="#16a34a" strokeDasharray="4 4" label={{ value: 'Strong', fontSize: 10, fill: '#16a34a' }} />
              <Line type="monotone" dataKey="score" stroke="#337bff" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* History list */}
      <div className="card p-5 animate-fade-in-up">
        <h3 className="flex items-center gap-2 font-semibold font-display mb-4">
          <Clock size={18} className="text-brand-500" /> Analysis History
        </h3>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12">
            <FileText size={32} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-slate-500 mb-4">No analyses yet. Run your first one to see history here.</p>
            <Link to="/new" className="btn-primary inline-flex"><PlusCircle size={16} /> New Analysis</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {records.map((r) => (
              <button
                key={r.id}
                onClick={() => onOpenRecord(r)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="shrink-0">
                    <ScoreRing score={r.ats_score} size={50} strokeWidth={4} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {r.job_title || 'Untitled role'}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {r.resume_name || 'Pasted resume'} • {new Date(r.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:block w-32">
                    <ProgressBar value={r.ats_score} color={r.ats_score >= 75 ? 'accent' : r.ats_score >= 50 ? 'amber' : 'red'} showValue={false} />
                  </div>
                  <ChevronRight size={18} className="text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
