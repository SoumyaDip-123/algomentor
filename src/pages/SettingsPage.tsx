import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { GeminiModel, Language } from '../types';

export function SettingsPage() {
  const { settings, updateSettings, exportData, importData, resetProgress } = useApp();
  const [showKey, setShowKey] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleExport = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algomentor-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Progress backup exported!');
  };

  const handleImport = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importData(String(reader.result || ''));
      flash(ok ? 'Progress imported successfully!' : 'Invalid backup JSON file.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6 lg:p-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings & Integrations</h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure your live Gemini AI tutor, study preferences, and progress backups.
        </p>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {statusMsg}
        </div>
      )}

      {/* Gemini API Configuration */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Gemini API Key (Optional)</h2>
            <p className="text-xs text-slate-400">
              AlgoMentor works offline out of the box with its built-in Socratic Mentor & static debugger. Adding your own Gemini API key unlocks live streaming AI tutoring and deep debugging using the official <code className="text-indigo-300">@google/genai</code> Interactions API.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-300">API Key</label>
            <div className="relative mt-1 flex gap-2">
              <input
                type={showKey ? 'text' : 'password'}
                value={settings.geminiApiKey}
                onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
                placeholder="AIza..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100 placeholder-slate-600 focus:border-indigo-500 focus:outline-none"
              />
              <button
                onClick={() => setShowKey((v) => !v)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 text-slate-300 hover:bg-slate-700"
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              {settings.geminiApiKey && (
                <button
                  onClick={() => {
                    updateSettings({ geminiApiKey: '' });
                    flash('API key cleared from browser storage.');
                  }}
                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Model</label>
            <select
              value={settings.geminiModel}
              onChange={(e) => updateSettings({ geminiModel: e.target.value as GeminiModel })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="gemini-4-hydrogen">gemini-4-hydrogen (Recommended — Fast & Balanced)</option>
              <option value="gemini-4-neon">gemini-4-neon (Frontier Intelligence)</option>
              <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Ultra-Fast, Lowest Cost)</option>
            </select>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-[11px] text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>
              Privacy first: Your API key is stored <strong>only in your browser’s localStorage</strong> and never sent to any third-party backend or committed to GitHub.
            </span>
          </div>
        </div>
      </section>

      {/* Study Profile */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Study Preferences</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-300">Display Name</label>
            <input
              value={settings.candidateName}
              onChange={(e) => updateSettings({ candidateName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300">Default Language</label>
            <select
              value={settings.defaultLanguage}
              onChange={(e) => updateSettings({ defaultLanguage: e.target.value as Language })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300">Target Exam Date</label>
            <input
              type="date"
              value={settings.targetExamDate}
              onChange={(e) => updateSettings({ targetExamDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Progress Backup & Reset</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <Download className="h-4 w-4" /> Export JSON
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700">
            <Upload className="h-4 w-4" /> Import JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => handleImport(e.target.files?.[0])}
            />
          </label>
          <button
            onClick={() => {
              if (window.confirm('Reset all solved problems, drafts, notes, and quiz history?')) {
                resetProgress();
                flash('All progress has been reset.');
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-4 w-4" /> Reset Progress
          </button>
        </div>
      </section>
    </div>
  );
}
