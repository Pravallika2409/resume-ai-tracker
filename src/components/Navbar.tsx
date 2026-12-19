import { FileText, LogOut, History, LayoutDashboard, PlusCircle, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from './ThemeToggle';

export type View = 'new' | 'dashboard' | 'admin';

interface NavbarProps {
  view: View;
  setView: (v: View) => void;
}

export function Navbar({ view, setView }: NavbarProps) {
  const { user, signOut } = useAuth();

  const navItems: { id: View; label: string; icon: typeof PlusCircle }[] = [
    { id: 'new', label: 'New Analysis', icon: PlusCircle },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  // Admin link — show for a specific demo admin email, otherwise hidden.
  const isAdmin = user?.email === 'admin@resumeai.dev';
  if (isAdmin) navItems.push({ id: 'admin', label: 'Admin', icon: Shield });

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 text-white rounded-lg p-1.5">
            <FileText size={20} />
          </div>
          <span className="font-bold font-display text-slate-900 dark:text-slate-100 hidden sm:block">
            Resume AI Tracker
          </span>
        </div>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={16} />
                <span className="hidden md:block">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="max-w-[160px] truncate">{user?.email}</span>
          </div>
          <button
            onClick={signOut}
            aria-label="Sign out"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function HistoryButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="btn-ghost">
      <History size={16} /> History
    </button>
  );
}
