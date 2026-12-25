import { Link, useLocation } from 'react-router-dom';
import { Cloud, BarChart3, Bookmark, GitCompare, HelpCircle } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/scenarios', label: 'Scenarios', icon: Bookmark },
  { to: '/compare', label: 'Compare', icon: GitCompare },
  { to: '/how-we-decide', label: 'How We Decide', icon: HelpCircle },
];

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-400 ring-1 ring-indigo-500/30">
            <Cloud className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-semibold tracking-tight text-white">CloudWise</span>
            <span className="ml-2 hidden rounded bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 sm:inline">
              Advisor
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to || (to !== '/' && pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 ring-1 ring-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
