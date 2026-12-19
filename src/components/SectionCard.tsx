import type { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function SectionCard({ title, icon, children, className = '', action }: SectionCardProps) {
  return (
    <section className={`card p-5 animate-fade-in-up ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex items-center gap-2 text-base font-semibold font-display text-slate-900 dark:text-slate-100">
          {icon && <span className="text-brand-500">{icon}</span>}
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}
