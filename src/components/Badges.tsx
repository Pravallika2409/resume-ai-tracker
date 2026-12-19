import type { ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
}

const variants = {
  success: 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  error: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  info: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function Badge({ children, variant = 'neutral' }: BadgeProps) {
  return <span className={`badge ${variants[variant]}`}>{children}</span>;
}

export function ImportanceBadge({ level }: { level: 'High' | 'Medium' | 'Low' }) {
  const map = { High: 'error', Medium: 'warning', Low: 'info' } as const;
  return <Badge variant={map[level]}>{level}</Badge>;
}

export function DifficultyBadge({ level }: { level: 'Beginner' | 'Intermediate' | 'Advanced' }) {
  const map = { Beginner: 'success', Intermediate: 'warning', Advanced: 'error' } as const;
  return <Badge variant={map[level]}>{level}</Badge>;
}

export function StrengthItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent-500" />
      <span>{children}</span>
    </li>
  );
}

export function WeaknessItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
      <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-500" />
      <span>{children}</span>
    </li>
  );
}

export function InfoItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
      <Info size={16} className="mt-0.5 shrink-0 text-brand-500" />
      <span>{children}</span>
    </li>
  );
}
