import { useEffect, useState } from 'react';
import { Users, FileText, TrendingUp, BarChart3, Shield } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { AnalysisRecord } from '@/types/analysis';

const PIE_COLORS = ['#337bff', '#16a34a', '#f59e0b', '#dc2626', '#8b5cf6', '#06b6d4'];

export function AdminPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      // Admin reads all analyses — relies on a permissive policy or service role.
      // With RLS, only the admin's own rows return unless an admin policy is added.
      // For this demo we query what's accessible and show aggregate stats.
      const { data, error } = await supabase.from('analyses').select('*').order('created_at', { ascending: false });
      if (!error && data) setRecords(data as AnalysisRecord[]);
      setLoading(false);
    })();
  }, []);

  // Popular job roles
  const roleCounts = new Map<string, number>();
  records.forEach((r) => {
    const role = r.job_title || 'Untitled';
    roleCounts.set(role, (roleCounts.get(role) ?? 0) + 1);
  });
  const popularRoles = [...roleCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // Score distribution
  const buckets = [
    { name: '0–25', count: 0 },
    { name: '26–50', count: 0 },
    { name: '51–75', count: 0 },
    { name: '76–100', count: 0 },
  ];
  records.forEach((r) => {
    if (r.ats_score <= 25) buckets[0].count++;
    else if (r.ats_score <= 50) buckets[1].count++;
    else if (r.ats_score <= 75) buckets[2].count++;
    else buckets[3].count++;
  });

  const avgScore = records.length ? Math.round(records.reduce((a, r) => a + r.ats_score, 0) / records.length) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 animate-fade-in">
        <Shield className="text-brand-500" size={22} />
        <div>
          <h1 className="text-2xl font-bold font-display">Admin Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Signed in as {user?.email}. Platform-wide resume analysis statistics.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-brand-50 dark:bg-brand-900/30 rounded-xl p-3">
            <FileText className="text-brand-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{records.length}</div>
            <div className="text-xs text-slate-500">Resumes Analyzed</div>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-accent-50 dark:bg-accent-900/30 rounded-xl p-3">
            <TrendingUp className="text-accent-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{avgScore}%</div>
            <div className="text-xs text-slate-500">Avg ATS Score</div>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-amber-50 dark:bg-amber-900/30 rounded-xl p-3">
            <BarChart3 className="text-amber-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{roleCounts.size}</div>
            <div className="text-xs text-slate-500">Unique Job Roles</div>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="bg-brand-50 dark:bg-brand-900/30 rounded-xl p-3">
            <Users className="text-brand-500" size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{new Set(records.map((r) => r.user_id)).size}</div>
            <div className="text-xs text-slate-500">Active Users</div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : records.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">No analyses available yet.</div>
      ) : (
        <>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-5 animate-fade-in-up">
              <h3 className="font-semibold font-display mb-4">Popular Job Roles</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={popularRoles} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#337bff" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card p-5 animate-fade-in-up">
              <h3 className="font-semibold font-display mb-4">ATS Score Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={buckets} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {buckets.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent analyses table */}
          <div className="card p-5 animate-fade-in-up">
            <h3 className="font-semibold font-display mb-4">Recent Analyses</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-4 font-medium">Role</th>
                    <th className="py-2 pr-4 font-medium">Resume</th>
                    <th className="py-2 pr-4 font-medium">ATS</th>
                    <th className="py-2 pr-4 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {records.slice(0, 15).map((r) => (
                    <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800/50">
                      <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">{r.job_title || 'Untitled'}</td>
                      <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{r.resume_name || 'Pasted'}</td>
                      <td className="py-2 pr-4">
                        <span className={`badge ${r.ats_score >= 75 ? 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300' : r.ats_score >= 50 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'}`}>
                          {r.ats_score}%
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-slate-500 text-xs">{new Date(r.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
