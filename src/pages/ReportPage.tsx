import { useState } from 'react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  Target, Zap, TrendingUp, AlertTriangle, MessageSquare, Percent,
  GraduationCap, Award, FolderGit2, FileCheck, SpellCheck, ListChecks,
  BookOpen, Lightbulb, MessageCircle, FilePlus, Download, ChevronDown, ChevronUp,
  CheckCircle2, XCircle, ExternalLink, Clock, Brain,
} from 'lucide-react';
import type { AnalysisResult } from '@/types/analysis';
import { ScoreRing } from '@/components/ScoreRing';
import { ProgressBar } from '@/components/ProgressBar';
import { SectionCard } from '@/components/SectionCard';
import { Badge, ImportanceBadge, DifficultyBadge, StrengthItem, WeaknessItem, InfoItem } from '@/components/Badges';
import { downloadReportPdf } from '@/lib/pdfExport';

const PIE_COLORS = ['#16a34a', '#f59e0b', '#dc2626', '#3b82f6'];

export function ReportPage({ result, jobTitle, resumeName, date }: { result: AnalysisResult; jobTitle?: string; resumeName?: string; date: string }) {
  const [openRoadmap, setOpenRoadmap] = useState<number | null>(0);
  const [openInterview, setOpenInterview] = useState<'technical' | 'hr' | 'project' | 'scenario' | 'coding' | null>('technical');
  const [copied, setCopied] = useState(false);

  const pieData = [
    { name: 'Matching Skills', value: result.matchingSkills.length },
    { name: 'Missing Technical', value: result.missingTechnicalSkills.length },
    { name: 'Missing Soft', value: result.missingSoftSkills.length },
    { name: 'Missing Keywords', value: result.missingKeywords.length },
  ].filter((d) => d.value > 0);

  const keywordData = result.keywordMatch.slice(0, 12);

  const copyOptimized = () => {
    navigator.clipboard.writeText(result.optimizedResume);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold font-display">Analysis Report</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {jobTitle && <span className="font-medium">{jobTitle} • </span>}
            {resumeName && <span>{resumeName} • </span>}
            {new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
          </p>
        </div>
        <button onClick={() => downloadReportPdf(result, jobTitle, resumeName, date)} className="btn-secondary">
          <Download size={16} /> Download PDF
        </button>
      </div>

      {/* Top score row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up">
        <div className="card p-5 flex flex-col items-center justify-center">
          <ScoreRing score={result.atsScore} label="ATS Score" size={130} />
        </div>
        <div className="card p-5 flex flex-col items-center justify-center">
          <ScoreRing score={result.skillMatchPct} label="Skill Match" size={130} />
        </div>
        <div className="card p-5 flex flex-col items-center justify-center">
          <ScoreRing score={result.keywordMatchPct} label="Keyword Match" size={130} />
        </div>
        <div className="card p-5 flex flex-col items-center justify-center">
          <ScoreRing score={result.hiringProbability} label="Hire Prob." size={130} />
        </div>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <SectionCard title="Skill Radar" icon={<Target size={18} />} className="lg:col-span-1">
          {result.skillRadar.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={result.skillRadar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Resume" dataKey="resume" stroke="#337bff" fill="#337bff" fillOpacity={0.3} />
                <Radar name="Job" dataKey="job" stroke="#16a34a" fill="#16a34a" fillOpacity={0.2} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">Not enough skill data for a radar chart.</p>
          )}
        </SectionCard>

        <SectionCard title="Skill Distribution" icon={<Percent size={18} />} className="lg:col-span-1">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Keyword Match" icon={<Zap size={18} />} className="lg:col-span-1">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={keywordData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" domain={[0, 1]} tick={{ fontSize: 11 }} tickFormatter={(v) => (v ? 'Yes' : 'No')} />
              <YAxis type="category" dataKey="keyword" tick={{ fontSize: 10 }} width={80} />
              <Tooltip
                formatter={(v) => (Number(v) ? 'Present in resume' : 'Missing from resume')}
              />
              <Bar dataKey="inResume" radius={[0, 4, 4, 0]}>
                {keywordData.map((d, i) => (
                  <Cell key={i} fill={d.inResume ? '#16a34a' : '#dc2626'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Strengths" icon={<TrendingUp size={18} />}>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => <StrengthItem key={i}>{s}</StrengthItem>)}
          </ul>
        </SectionCard>
        <SectionCard title="Weaknesses" icon={<AlertTriangle size={18} />}>
          <ul className="space-y-2">
            {result.weaknesses.map((s, i) => <WeaknessItem key={i}>{s}</WeaknessItem>)}
          </ul>
        </SectionCard>
      </div>

      {/* Recruiter feedback & readiness */}
      <div className="grid lg:grid-cols-3 gap-6">
        <SectionCard title="Recruiter Feedback Simulation" icon={<MessageSquare size={18} />} className="lg:col-span-2">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
            "{result.recruiterFeedback}"
          </p>
        </SectionCard>
        <SectionCard title="Readiness" icon={<Brain size={18} />}>
          <div className="space-y-4">
            <div>
              <ProgressBar value={result.interviewReadiness} label="Interview Readiness" color="brand" />
            </div>
            <div>
              <ProgressBar value={result.hiringProbability} label="Hiring Probability" color="accent" />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              <Clock size={12} className="inline mr-1" />
              {result.estimatedTimeToJobReady}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Detailed scores */}
      <SectionCard title="Detailed Scores" icon={<FileCheck size={18} />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <ProgressBar value={result.formattingScore} label="Formatting Score" color="brand" />
          <ProgressBar value={result.grammarScore} label="Grammar & Spelling" color="accent" />
          <ProgressBar value={result.skillMatchPct} label="Skill Match" color="brand" />
          <ProgressBar value={result.keywordMatchPct} label="Keyword Match" color="amber" />
          <ProgressBar value={result.interviewReadiness} label="Interview Readiness" color="brand" />
          <ProgressBar value={result.hiringProbability} label="Hiring Probability" color="accent" />
        </div>
      </SectionCard>

      {/* Section completeness */}
      <SectionCard title="Resume Section Completeness" icon={<ListChecks size={18} />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {result.sectionCompleteness.map((s) => (
            <div key={s.section} className="flex items-center gap-2 text-sm">
              {s.present ? (
                <CheckCircle2 size={16} className="text-accent-500 shrink-0" />
              ) : (
                <XCircle size={16} className="text-red-500 shrink-0" />
              )}
              <div>
                <div className="font-medium text-slate-700 dark:text-slate-300">{s.section}</div>
                <div className="text-xs text-slate-400">{s.note}</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Experience, education, certifications, projects */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Experience Gap" icon={<Clock size={18} />}>
          <p className="text-sm text-slate-700 dark:text-slate-300">{result.experienceGap}</p>
        </SectionCard>
        <SectionCard title="Education Match" icon={<GraduationCap size={18} />}>
          <p className="text-sm text-slate-700 dark:text-slate-300">{result.educationMatch}</p>
        </SectionCard>
        <SectionCard title="Certification Suggestions" icon={<Award size={18} />}>
          <ul className="space-y-2">
            {result.certificationSuggestions.map((c, i) => <InfoItem key={i}>{c}</InfoItem>)}
          </ul>
        </SectionCard>
        <SectionCard title="Projects Missing for the Role" icon={<FolderGit2 size={18} />}>
          <ul className="space-y-2">
            {result.projectsMissing.length > 0 ? (
              result.projectsMissing.map((p, i) => <InfoItem key={i}>{p}</InfoItem>)
            ) : (
              <InfoItem>No specific project gaps identified.</InfoItem>
            )}
          </ul>
        </SectionCard>
      </div>

      {/* Matching & missing skills */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Matching Skills" icon={<CheckCircle2 size={18} />}>
          {result.matchingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {result.matchingSkills.map((s) => <Badge key={s} variant="success">{s}</Badge>)}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No direct skill matches found.</p>
          )}
        </SectionCard>
        <SectionCard title="Missing Keywords" icon={<Zap size={18} />}>
          {result.missingKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.map((k) => <Badge key={k} variant="warning">{k}</Badge>)}
            </div>
          ) : (
            <p className="text-sm text-slate-400">All key keywords are present.</p>
          )}
        </SectionCard>
      </div>

      {/* Skill gap analysis */}
      <SectionCard title="Skill Gap Analysis — Technical" icon={<Target size={18} />}>
        {result.missingTechnicalSkills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-4 font-medium">Skill</th>
                  <th className="py-2 pr-4 font-medium">Importance</th>
                  <th className="py-2 pr-4 font-medium">Difficulty</th>
                  <th className="py-2 pr-4 font-medium">Learning Time</th>
                  <th className="py-2 font-medium">Why It Matters</th>
                </tr>
              </thead>
              <tbody>
                {result.missingTechnicalSkills.map((s) => (
                  <tr key={s.name} className="border-b border-slate-100 dark:border-slate-800/50">
                    <td className="py-3 pr-4 font-medium text-slate-800 dark:text-slate-200">{s.name}</td>
                    <td className="py-3 pr-4"><ImportanceBadge level={s.importance} /></td>
                    <td className="py-3 pr-4"><DifficultyBadge level={s.difficulty} /></td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{s.learningTime}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-400 text-xs">{s.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-400">No technical skill gaps detected.</p>
        )}
      </SectionCard>

      {result.missingSoftSkills.length > 0 && (
        <SectionCard title="Skill Gap Analysis — Soft Skills" icon={<MessageCircle size={18} />}>
          <div className="flex flex-wrap gap-3">
            {result.missingSoftSkills.map((s) => (
              <div key={s.name} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 min-w-[200px]">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{s.name}</span>
                  <ImportanceBadge level={s.importance} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.why}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Learning roadmaps */}
      {result.learningRoadmaps.length > 0 && (
        <SectionCard title="Personalized Learning Roadmaps" icon={<BookOpen size={18} />}>
          <div className="space-y-3">
            {result.learningRoadmaps.map((rm, i) => (
              <div key={rm.skill} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <button
                  onClick={() => setOpenRoadmap(openRoadmap === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span className="font-semibold font-display flex items-center gap-2">
                    <Badge variant="info">{rm.skill}</Badge>
                    <span className="text-xs text-slate-400 hidden sm:block">{rm.estimatedPrepTime}</span>
                  </span>
                  {openRoadmap === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {openRoadmap === i && (
                  <div className="p-4 pt-0 space-y-4 animate-fade-in">
                    <p className="text-sm text-slate-600 dark:text-slate-400">{rm.whyNeeded}</p>
                    <div>
                      <h4 className="text-xs uppercase font-semibold text-slate-500 mb-2">Step-by-step plan</h4>
                      <ol className="space-y-2">
                        {rm.steps.map((step, si) => (
                          <li key={si} className="flex gap-3 text-sm">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 flex items-center justify-center text-xs font-bold">
                              {si + 1}
                            </span>
                            <div>
                              <div className="font-medium text-slate-800 dark:text-slate-200">{step.title}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">{step.detail}</div>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-xs uppercase font-semibold text-slate-500 mb-2">Free resources</h4>
                        <ul className="space-y-1">
                          {rm.resources.map((r, ri) => (
                            <li key={ri}>
                              <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
                                <ExternalLink size={12} /> {r.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-semibold text-slate-500 mb-2">Practice sites</h4>
                        <ul className="space-y-1">
                          {rm.practiceSites.map((p, pi) => <li key={pi} className="text-sm text-slate-600 dark:text-slate-400">• {p}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-semibold text-slate-500 mb-2">Suggested projects</h4>
                        <ul className="space-y-1">
                          {rm.suggestedProjects.map((p, pi) => <li key={pi} className="text-sm text-slate-600 dark:text-slate-400">• {p}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-semibold text-slate-500 mb-2">Interview questions</h4>
                        <ul className="space-y-1">
                          {rm.interviewQuestions.map((q, qi) => <li key={qi} className="text-sm text-slate-600 dark:text-slate-400">• {q}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Resume improvement suggestions */}
      <SectionCard title="Resume Improvement Suggestions" icon={<Lightbulb size={18} />}>
        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold mb-2">Better Summary</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">{result.resumeSuggestions.betterSummary}</p>
            <h4 className="text-sm font-semibold mt-4 mb-2">Strong Action Verbs</h4>
            <div className="flex flex-wrap gap-2">
              {result.resumeSuggestions.actionVerbs.map((v) => <Badge key={v} variant="info">{v}</Badge>)}
            </div>
            <h4 className="text-sm font-semibold mt-4 mb-2">ATS Keywords to Add</h4>
            <div className="flex flex-wrap gap-2">
              {result.resumeSuggestions.atsKeywords.length > 0 ? (
                result.resumeSuggestions.atsKeywords.map((k) => <Badge key={k} variant="warning">{k}</Badge>)
              ) : <span className="text-sm text-slate-400">No missing keywords.</span>}
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold mb-2">Improved Project Descriptions</h4>
              <ul className="space-y-1">
                {result.resumeSuggestions.improvedProjectDescriptions.map((p, i) => <InfoItem key={i}>{p}</InfoItem>)}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2">Formatting Improvements</h4>
              <ul className="space-y-1">
                {result.resumeSuggestions.formattingImprovements.map((p, i) => <InfoItem key={i}>{p}</InfoItem>)}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2">Quantifiable Achievements</h4>
              <ul className="space-y-1">
                {result.resumeSuggestions.quantifiableAchievements.map((p, i) => <InfoItem key={i}>{p}</InfoItem>)}
              </ul>
            </div>
            {result.resumeSuggestions.sectionsToAdd.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Sections to Add</h4>
                <div className="flex flex-wrap gap-2">
                  {result.resumeSuggestions.sectionsToAdd.map((s) => <Badge key={s} variant="success">{s}</Badge>)}
                </div>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Interview prep */}
      <SectionCard title="Interview Preparation" icon={<MessageCircle size={18} />}>
        <div className="flex flex-wrap gap-2 mb-4">
          {(['technical', 'hr', 'project', 'scenario', 'coding'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setOpenInterview(openInterview === t ? null : t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                openInterview === t
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t} questions
            </button>
          ))}
        </div>
        {openInterview && (
          <div className="space-y-3 animate-fade-in">
            {result.interviewPrep[openInterview].map((q, i) => (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-1">
                  Q{i + 1}. {q.question}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{q.answer}</p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* AI optimized resume */}
      <SectionCard
        title="AI Resume Optimizer"
        icon={<FilePlus size={18} />}
        action={
          <button onClick={copyOptimized} className="btn-secondary text-xs">
            {copied ? <CheckCircle2 size={14} /> : <Download size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        }
      >
        <pre className="text-xs font-mono whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 max-h-96 overflow-y-auto text-slate-700 dark:text-slate-300">
          {result.optimizedResume}
        </pre>
      </SectionCard>

      {/* Final recommendations */}
      <SectionCard title="Final Recommendations" icon={<CheckCircle2 size={18} />}>
        <ul className="space-y-2">
          {result.finalRecommendations.map((r, i) => <StrengthItem key={i}>{r}</StrengthItem>)}
        </ul>
      </SectionCard>
    </div>
  );
}
