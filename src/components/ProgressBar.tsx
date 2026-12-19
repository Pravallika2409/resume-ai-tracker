interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  color?: 'brand' | 'accent' | 'amber' | 'red';
  showValue?: boolean;
}

const colorMap = {
  brand: 'bg-brand-500',
  accent: 'bg-accent-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
};

export function ProgressBar({ value, max = 100, label, color = 'brand', showValue = true }: ProgressBarProps) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-600 dark:text-slate-400">{label}</span>
          {showValue && <span className="font-semibold text-slate-700 dark:text-slate-300">{pct}%</span>}
        </div>
      )}
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full ${colorMap[color]} transition-all duration-1000 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
