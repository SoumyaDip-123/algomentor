import { useState } from 'react';
import { Menu, Sparkles } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { ArenaPage } from './pages/ArenaPage';
import { DebuggerPage } from './pages/DebuggerPage';
import { CapgeminiPage } from './pages/CapgeminiPage';
import { MentorPage } from './pages/MentorPage';
import { SettingsPage } from './pages/SettingsPage';

function Shell() {
  const { route } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950 px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 p-1.5 text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <span className="text-sm font-bold text-white">AlgoMentor</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {route === 'dashboard' && <DashboardPage />}
          {route === 'arena' && <ArenaPage />}
          {route === 'debugger' && <DebuggerPage />}
          {route === 'capgemini' && <CapgeminiPage />}
          {route === 'mentor' && <MentorPage />}
          {route === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
