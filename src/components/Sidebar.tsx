import {
  Bug,
  Code2,
  GraduationCap,
  LayoutDashboard,
  MessageSquareCode,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import type { RouteId } from '../types';
import { useApp } from '../context/AppContext';
import { DSA_PROBLEMS } from '../data/problems';
import { DEBUG_CHALLENGES } from '../data/debugChallenges';

const NAV_ITEMS: { id: RouteId; label: string; icon: typeof LayoutDashboard; badge?: string }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'arena', label: 'DSA Arena', icon: Code2 },
  { id: 'debugger', label: 'Debugging Lab', icon: Bug },
  { id: 'capgemini', label: 'Capgemini Hub', icon: GraduationCap, badge: 'EXAM' },
  { id: 'mentor', label: 'AI Mentor', icon: MessageSquareCode },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { route, setRoute, progress, settings } = useApp();

  const handleNav = (id: RouteId) => {
    setRoute(id);
    onClose();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-800/90 bg-slate-950 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <button
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">AlgoMentor</p>
              <p className="text-[10px] font-medium text-indigo-400">DSA · Debug · Capgemini</p>
            </div>
          </button>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => {
            const active = route === id;
            return (
              <button
                key={id}
                onClick={() => handleNav(id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-xs'
                    : 'text-slate-400 border border-transparent hover:bg-slate-900 hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                  {label}
                </span>
                {badge && (
                  <span className="rounded-full bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-cyan-300 border border-cyan-500/30">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Progress Card */}
        <div className="border-t border-slate-800/80 p-3 space-y-2.5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Problems Solved</span>
              <span className="font-semibold text-white">
                {progress.solvedProblemIds.length}/{DSA_PROBLEMS.length}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                style={{
                  width: `${Math.round((progress.solvedProblemIds.length / DSA_PROBLEMS.length) * 100)}%`,
                }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400">
              <span>Bugs Fixed: {progress.solvedDebugIds.length}/{DEBUG_CHALLENGES.length}</span>
              <span>🔥 {progress.streakDays}d streak</span>
            </div>
          </div>
          <div className="flex items-center justify-between px-1 text-[10px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  settings.geminiApiKey ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {settings.geminiApiKey ? 'Gemini Live' : 'Offline Mentor'}
            </span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
