import {
  ArrowRight,
  Bookmark,
  Bug,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_TOPICS, DSA_PROBLEMS } from '../data/problems';
import { DEBUG_CHALLENGES } from '../data/debugChallenges';
import { daysUntil, formatRelativeTime } from '../utils/storage';

export function DashboardPage() {
  const { setRoute, openProblem, progress, settings } = useApp();

  const totalProblems = DSA_PROBLEMS.length;
  const solvedCount = progress.solvedProblemIds.length;
  const debugSolved = progress.solvedDebugIds.length;
  const countdown = daysUntil(settings.targetExamDate);

  const avgQuizPct =
    progress.quizAttempts.length > 0
      ? Math.round(
          progress.quizAttempts.reduce(
            (acc, a) => acc + (a.correctCount / Math.max(a.totalQuestions, 1)) * 100,
            0,
          ) / progress.quizAttempts.length,
        )
      : 0;

  // Weighted readiness score: 45% DSA, 20% Debug Lab, 35% Capgemini Quizzes
  const dsaRatio = solvedCount / Math.max(totalProblems, 1);
  const dbgRatio = debugSolved / Math.max(DEBUG_CHALLENGES.length, 1);
  const quizRatio = avgQuizPct / 100;
  const readiness = Math.round((dsaRatio * 45 + dbgRatio * 20 + quizRatio * 35));

  const easyTotal = DSA_PROBLEMS.filter((p) => p.difficulty === 'Easy').length;
  const medTotal = DSA_PROBLEMS.filter((p) => p.difficulty === 'Medium').length;
  const easySolved = DSA_PROBLEMS.filter(
    (p) => p.difficulty === 'Easy' && progress.solvedProblemIds.includes(p.id),
  ).length;
  const medSolved = DSA_PROBLEMS.filter(
    (p) => p.difficulty === 'Medium' && progress.solvedProblemIds.includes(p.id),
  ).length;

  const capgeminiHot = DSA_PROBLEMS.filter((p) => p.capgeminiRelevant).slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 animate-fade-in">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-slate-900 via-indigo-950/50 to-slate-900 p-6 sm:p-8 bg-grid-subtle">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Welcome back, {settings.candidateName || 'Developer'}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Master DSA, crush debugging, and ace{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">
                Capgemini
              </span>
              .
            </h1>
            <p className="text-sm text-slate-300 sm:text-base">
              Run real code tests in an isolated browser sandbox, diagnose bugs with instant static analysis & AI hints, and simulate timed Capgemini pseudocode exams.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={() => setRoute('arena')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition-colors"
              >
                <Code2 className="h-4 w-4" />
                Open DSA Arena
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setRoute('capgemini')}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors"
              >
                <GraduationCap className="h-4 w-4" />
                Start Capgemini Mock
              </button>
              <button
                onClick={() => setRoute('debugger')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <Bug className="h-4 w-4 text-amber-400" />
                Debugging Lab
              </button>
            </div>
          </div>

          {/* Readiness Ring */}
          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-slate-800/90 bg-slate-950/75 p-5 backdrop-blur-xs">
            <div className="relative h-24 w-24">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="rgba(51,65,85,0.6)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#readinessGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(readiness, 2) * 2.64} 264`}
                />
                <defs>
                  <linearGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-white">{readiness}%</span>
                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  Ready
                </span>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-white">Exam Readiness</p>
              <p className="flex items-center gap-1.5 text-slate-400">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                {countdown > 0 ? `${countdown} days to target date` : 'Exam date reached!'}
              </p>
              <p className="flex items-center gap-1.5 text-slate-400">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                Quiz avg: {progress.quizAttempts.length > 0 ? `${avgQuizPct}%` : 'No quiz yet'}
              </p>
              <p className="flex items-center gap-1.5 text-slate-400">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                {progress.streakDays} day streak
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">DSA Solved</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {solvedCount} <span className="text-sm font-normal text-slate-500">/ {totalProblems}</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Easy {easySolved}/{easyTotal} · Medium {medSolved}/{medTotal}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Bugs Fixed</span>
            <Bug className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {debugSolved}{' '}
            <span className="text-sm font-normal text-slate-500">/ {DEBUG_CHALLENGES.length}</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Interactive root-cause drills</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Quiz Accuracy</span>
            <Target className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {progress.quizAttempts.length > 0 ? `${avgQuizPct}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {progress.quizAttempts.length} completed attempt{progress.quizAttempts.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">AI Tutor Mode</span>
            <Sparkles className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-lg font-bold text-white">
            {settings.geminiApiKey ? 'Gemini Live' : 'Offline Mentor'}
          </p>
          <button
            onClick={() => setRoute('settings')}
            className="mt-1 text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
          >
            {settings.geminiApiKey ? `Using ${settings.geminiModel}` : 'Connect Gemini API key →'}
          </button>
        </div>
      </section>

      {/* Main Split: Hot Problems + Topic Mastery & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Capgemini Hot Coding Problems */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">High-Yield Capgemini Coding Sheet</h2>
              <p className="text-xs text-slate-400">Most frequently asked patterns in technical coding rounds</p>
            </div>
            <button
              onClick={() => setRoute('arena')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              View all {totalProblems} →
            </button>
          </div>
          <div className="divide-y divide-slate-800/80">
            {capgeminiHot.map((p) => {
              const solved = progress.solvedProblemIds.includes(p.id);
              const bookmarked = progress.bookmarkedProblemIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => openProblem(p.id)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-800/40 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                        solved
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                          : 'border-slate-700 bg-slate-800/60 text-slate-400'
                      }`}
                    >
                      {solved ? '✓' : p.number}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-100 flex items-center gap-1.5">
                        {p.title}
                        {bookmarked && <Bookmark className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {p.topic} · {p.approach.keyPattern}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.difficulty === 'Easy'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : p.difficulty === 'Medium'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {p.difficulty}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Topic Mastery + Recent Activity */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold text-white mb-3">Topic Mastery</h2>
            <div className="space-y-2.5">
              {ALL_TOPICS.map((topic) => {
                const items = DSA_PROBLEMS.filter((p) => p.topic === topic);
                const done = items.filter((p) => progress.solvedProblemIds.includes(p.id)).length;
                const pct = Math.round((done / Math.max(items.length, 1)) * 100);
                return (
                  <div key={topic}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300 font-medium">{topic}</span>
                      <span className="text-slate-500">
                        {done}/{items.length}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold text-white mb-3">Recent Activity</h2>
            {progress.activity.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Solve a problem, fix a bug, or take a Capgemini quiz to start tracking your progress!
              </p>
            ) : (
              <div className="space-y-2.5">
                {progress.activity.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-lg bg-slate-950/60 px-3 py-2 border border-slate-800/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-200">{item.title}</p>
                      <p className="truncate text-[10px] text-slate-500">{item.subtitle}</p>
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-500">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
