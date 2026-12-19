import { useRef, useState } from 'react';
import { FileText, Upload, Loader2, X, ClipboardPaste, Briefcase, Sparkles, AlertCircle } from 'lucide-react';
import { extractTextFromFile } from '@/lib/fileExtract';
import { analyzeResume } from '@/lib/analyze';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { AnalysisResult } from '@/types/analysis';
import { ProgressBar } from '@/components/ProgressBar';

interface NewAnalysisProps {
  onSaved: (result: AnalysisResult, recordId: string) => void;
}

type Step = 'upload' | 'analyzing' | 'done';

export function NewAnalysis({ onSaved }: NewAnalysisProps) {
  const { user } = useAuth();
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const jdInputRef = useRef<HTMLInputElement>(null);

  const [resumeText, setResumeText] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [jdText, setJdText] = useState('');
  const [jdName, setJdName] = useState('');
  const [jdError, setJdError] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [step, setStep] = useState<Step>('upload');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleResumeFile = async (file: File) => {
    setResumeError(null);
    setResumeName(file.name);
    try {
      const text = await extractTextFromFile(file);
      if (!text || text.trim().length < 20) {
        setResumeError('Could not extract enough text from this file. Try a text-based PDF or DOCX.');
        return;
      }
      setResumeText(text);
    } catch (e) {
      setResumeError(e instanceof Error ? e.message : 'Failed to read file.');
    }
  };

  const handleJdFile = async (file: File) => {
    setJdError(null);
    setJdName(file.name);
    try {
      const text = await extractTextFromFile(file);
      if (!text || text.trim().length < 20) {
        setJdError('Could not extract enough text from this file.');
        return;
      }
      setJdText(text);
    } catch (e) {
      setJdError(e instanceof Error ? e.message : 'Failed to read file.');
    }
  };

  const canAnalyze = resumeText.trim().length > 20 && jdText.trim().length > 20;

  const runAnalysis = async () => {
    if (!canAnalyze) return;
    setStep('analyzing');
    setProgress(10);
    setError(null);

    // Simulate progress for UX while analysis runs.
    const timer = setInterval(() => {
      setProgress((p) => Math.min(85, p + Math.random() * 15));
    }, 250);

    try {
      // Yield to allow the progress bar to paint before heavy sync work.
      await new Promise((r) => setTimeout(r, 100));
      const result = analyzeResume(resumeText, jdText, jobTitle);

      setProgress(95);

      // Save to Supabase
      const { data, error: dbError } = await supabase
        .from('analyses')
        .insert({
          resume_name: resumeName || null,
          resume_text: resumeText,
          job_title: jobTitle || null,
          job_description: jdText,
          result,
          ats_score: result.atsScore,
        })
        .select('id')
        .single();

      if (dbError || !data) {
        throw new Error(dbError?.message ?? 'Failed to save analysis.');
      }

      clearInterval(timer);
      setProgress(100);
      await new Promise((r) => setTimeout(r, 300));
      setStep('done');
      onSaved(result, data.id);
    } catch (e) {
      clearInterval(timer);
      setError(e instanceof Error ? e.message : 'Analysis failed.');
      setStep('upload');
    }
  };

  if (step === 'analyzing') {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <div className="card p-10 animate-scale-in">
          <div className="w-16 h-16 mx-auto mb-6 bg-brand-50 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center">
            <Sparkles className="text-brand-500 animate-pulse" size={28} />
          </div>
          <h2 className="text-xl font-bold font-display mb-2">Analyzing your resume</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
            Comparing skills, keywords, and sections against the job description.
          </p>
          <div className="max-w-sm mx-auto">
            <ProgressBar value={progress} color="brand" showValue={false} />
          </div>
          <p className="text-sm text-slate-500 mt-3">{Math.round(progress)}%</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold font-display mb-1">New Resume Analysis</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Upload your resume and a job description to get a comprehensive ATS and skill gap report.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 flex items-start gap-2 text-sm text-red-700 dark:text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Resume upload */}
        <div className="card p-6 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={20} className="text-brand-500" />
            <h2 className="font-semibold font-display">Your Resume</h2>
          </div>

          <input
            ref={resumeInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleResumeFile(f);
            }}
          />

          {!resumeText ? (
            <button
              onClick={() => resumeInputRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center hover:border-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-900/10 transition-colors group"
            >
              <Upload size={28} className="mx-auto mb-3 text-slate-400 group-hover:text-brand-500" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload PDF or DOCX</p>
              <p className="text-xs text-slate-400 mt-1">Click to browse your files</p>
            </button>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                  {resumeName || 'Pasted text'}
                </span>
                <button
                  onClick={() => {
                    setResumeText('');
                    setResumeName('');
                  }}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X size={16} />
                </button>
              </div>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="input h-40 text-xs font-mono resize-y"
                placeholder="Resume text"
              />
              <p className="text-xs text-slate-400 mt-1">{resumeText.length} characters extracted</p>
            </div>
          )}

          {resumeError && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
              <AlertCircle size={12} /> {resumeError}
            </p>
          )}

          <div className="mt-3">
            <label className="label">Or paste resume text</label>
            <textarea
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                if (!resumeName) setResumeName('Pasted text');
              }}
              className="input h-24 text-xs font-mono resize-y"
              placeholder="Paste your resume content here..."
            />
          </div>
        </div>

        {/* JD upload */}
        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <div className="flex items-center gap-2 mb-4">
            <Briefcase size={20} className="text-brand-500" />
            <h2 className="font-semibold font-display">Job Description</h2>
          </div>

          <input
            ref={jdInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleJdFile(f);
            }}
          />

          <div className="flex gap-2 mb-3">
            <button
              onClick={() => jdInputRef.current?.click()}
              className="btn-secondary flex-1 text-xs"
            >
              <Upload size={14} /> Upload PDF
            </button>
            <button
              onClick={() => {
                setJdName('Pasted text');
                document.getElementById('jd-textarea')?.focus();
              }}
              className="btn-secondary flex-1 text-xs"
            >
              <ClipboardPaste size={14} /> Paste Text
            </button>
          </div>

          {jdName && jdName !== 'Pasted text' && (
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{jdName}</span>
              <button
                onClick={() => {
                  setJdText('');
                  setJdName('');
                }}
                className="text-slate-400 hover:text-red-500"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <label className="label">Job title (optional)</label>
          <input
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="e.g. Senior Frontend Engineer"
            className="input mb-3"
          />

          <label className="label">Job description text</label>
          <textarea
            id="jd-textarea"
            value={jdText}
            onChange={(e) => {
              setJdText(e.target.value);
              if (!jdName) setJdName('Pasted text');
            }}
            className="input h-40 text-xs font-mono resize-y"
            placeholder="Paste the job description here..."
          />
          {jdError && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
              <AlertCircle size={12} /> {jdError}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={runAnalysis} disabled={!canAnalyze} className="btn-primary">
          <Sparkles size={16} /> Analyze Resume
        </button>
      </div>
    </div>
  );
}
