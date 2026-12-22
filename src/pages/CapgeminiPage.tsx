import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flag,
  GraduationCap,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  ALL_QUIZ_QUESTIONS,
  CAPGEMINI_ROUNDS,
  CS_FUNDAMENTAL_QUESTIONS,
  LOGIC_QUESTIONS,
  PSEUDOCODE_QUESTIONS,
} from '../data/capgeminiQuiz';
import type { QuizQuestion } from '../types';
import { useApp } from '../context/AppContext';

type QuizMode = 'pseudocode' | 'cs' | 'logic' | 'mock';

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CapgeminiPage() {
  const { recordQuizAttempt, progress } = useApp();
  const [view, setView] = useState<'hub' | 'quiz' | 'result' | 'roadmap'>('hub');
  const [mode, setMode] = useState<QuizMode>('pseudocode');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [instantExplain, setInstantExplain] = useState(true);

  const startQuiz = (selectedMode: QuizMode) => {
    let qs: QuizQuestion[] = [];
    let dur = 600;
    if (selectedMode === 'pseudocode') {
      qs = [...PSEUDOCODE_QUESTIONS];
      dur = 15 * 60;
      setInstantExplain(true);
    } else if (selectedMode === 'cs') {
      qs = [...CS_FUNDAMENTAL_QUESTIONS];
      dur = 12 * 60;
      setInstantExplain(true);
    } else if (selectedMode === 'logic') {
      qs = [...LOGIC_QUESTIONS];
      dur = 6 * 60;
      setInstantExplain(true);
    } else {
      // Balanced timed mock test (18 mixed questions)
      const shuffled = [...ALL_QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
      qs = shuffled.slice(0, 18);
      dur = 20 * 60;
      setInstantExplain(false);
    }
    setMode(selectedMode);
    setQuestions(qs);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setTimeLeft(dur);
    setTotalDuration(dur);
    setView('quiz');
  };

  const finishQuiz = () => {
    const breakdown: Record<string, { correct: number; total: number }> = {};
    let correct = 0;
    questions.forEach((q, idx) => {
      if (!breakdown[q.category]) breakdown[q.category] = { correct: 0, total: 0 };
      breakdown[q.category].total += 1;
      if (answers[idx] === q.correctIndex) {
        correct += 1;
        breakdown[q.category].correct += 1;
      }
    });
    recordQuizAttempt({
      id: `q-${Date.now()}`,
      date: new Date().toISOString(),
      mode,
      totalQuestions: questions.length,
      correctCount: correct,
      durationSec: totalDuration - timeLeft,
      categoryBreakdown: breakdown,
    });
    setView('result');
  };

  useEffect(() => {
    if (view !== 'quiz') return;
    if (timeLeft <= 0) {
      finishQuiz();
      return;
    }
    const id = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, timeLeft]);

  const currentQ = questions[currentIdx];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <GraduationCap className="h-6 w-6 text-cyan-400" />
            Capgemini Exam Prep Hub
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Practice pseudocode output tracing, CS fundamentals, logic aptitude, and realistic timed mock exams.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          <button
            onClick={() => setView('hub')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              view === 'hub' || view === 'quiz' || view === 'result'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Practice & Mock Tests
          </button>
          <button
            onClick={() => setView('roadmap')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              view === 'roadmap' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            5-Round Roadmap
          </button>
        </div>
      </div>

      {/* HUB VIEW */}
      {view === 'hub' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                id: 'pseudocode' as QuizMode,
                title: 'Pseudocode Tracer Drill',
                count: `${PSEUDOCODE_QUESTIONS.length} questions · 15 min`,
                desc: 'Bitwise ops (^, &, <<, >>), nested loops, recursion tracing, arrays, and short-circuit logic with step-by-step dry runs.',
                accent: 'from-indigo-500/20 to-slate-900 border-indigo-500/30',
              },
              {
                id: 'cs' as QuizMode,
                title: 'CS Fundamentals Bank',
                count: `${CS_FUNDAMENTAL_QUESTIONS.length} questions · 12 min`,
                desc: 'DBMS/SQL (GROUP BY, HAVING, 3NF, ACID), OS (deadlocks, SJF, thrashing), CN (OSI, TCP), OOPs & DSA complexity.',
                accent: 'from-cyan-500/20 to-slate-900 border-cyan-500/30',
              },
              {
                id: 'logic' as QuizMode,
                title: 'Aptitude & Number Logic',
                count: `${LOGIC_QUESTIONS.length} questions · 6 min`,
                desc: 'Warm-up for game-based deductive & inductive reasoning with number series, decoding, and speed drills.',
                accent: 'from-emerald-500/20 to-slate-900 border-emerald-500/30',
              },
              {
                id: 'mock' as QuizMode,
                title: 'Full Timed Mock Exam',
                count: '18 mixed questions · 20 min',
                desc: 'Real exam simulation (explanations revealed only after submit), question navigator palette, and weak-area report.',
                accent: 'from-amber-500/20 to-slate-900 border-amber-500/30',
              },
            ].map((card) => (
              <div
                key={card.id}
                className={`rounded-2xl border bg-gradient-to-br p-5 flex flex-col justify-between gap-4 ${card.accent}`}
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    {card.count}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-white">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{card.desc}</p>
                </div>
                <button
                  onClick={() => startQuiz(card.id)}
                  className="inline-flex w-fit items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white border border-white/15 transition-colors"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Launch Session
                </button>
              </div>
            ))}
          </div>

          {progress.quizAttempts.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <h2 className="text-sm font-semibold text-white mb-3">Recent Quiz History</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {progress.quizAttempts.slice(0, 6).map((a) => {
                  const pct = Math.round((a.correctCount / Math.max(a.totalQuestions, 1)) * 100);
                  return (
                    <div
                      key={a.id}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase text-slate-200">{a.mode}</p>
                        <p className="text-[11px] text-slate-500">
                          {a.correctCount}/{a.totalQuestions} · {formatClock(a.durationSec)}
                        </p>
                      </div>
                      <span
                        className={`text-lg font-bold ${
                          pct >= 75 ? 'text-emerald-400' : pct >= 50 ? 'text-amber-400' : 'text-rose-400'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* QUIZ VIEW */}
      {view === 'quiz' && currentQ && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-9 space-y-4">
            {/* Timer & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2.5">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-semibold text-white">
                  Question {currentIdx + 1} / {questions.length}
                </span>
                <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300 border border-cyan-500/30">
                  {currentQ.category}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`flex items-center gap-1.5 font-mono text-xs font-bold ${
                    timeLeft < 60 ? 'text-rose-400 animate-pulse' : 'text-amber-300'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {formatClock(timeLeft)}
                </span>
                <button
                  onClick={finishQuiz}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  Submit Test
                </button>
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
              <p className="text-base font-medium leading-relaxed text-white">{currentQ.question}</p>

              {currentQ.code && (
                <pre className="overflow-x-auto rounded-xl border border-slate-700/80 bg-slate-950 p-4 font-mono text-xs leading-6 text-cyan-200">
                  <code>{currentQ.code}</code>
                </pre>
              )}

              <div className="space-y-2.5 pt-1">
                {currentQ.options.map((opt, oi) => {
                  const chosen = answers[currentIdx] === oi;
                  const showFeedback = instantExplain && answers[currentIdx] !== undefined;
                  const isCorrect = oi === currentQ.correctIndex;
                  let cls =
                    'border-slate-700/80 bg-slate-950/70 text-slate-200 hover:border-indigo-500/60';
                  if (showFeedback) {
                    if (isCorrect) cls = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                    else if (chosen) cls = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                  } else if (chosen) {
                    cls = 'border-indigo-500 bg-indigo-500/20 text-white';
                  }

                  return (
                    <button
                      key={oi}
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oi }))}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono text-xs font-bold text-slate-300">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {instantExplain && answers[currentIdx] !== undefined && (
                <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-4 space-y-2 text-xs">
                  <p className="font-semibold text-indigo-200">
                    {answers[currentIdx] === currentQ.correctIndex ? '✓ Correct! ' : '✗ Explanation: '}
                    {currentQ.explanation}
                  </p>
                  {currentQ.traceSteps && (
                    <div className="rounded-lg bg-slate-950/80 p-3 font-mono text-[11px] space-y-1 text-cyan-200">
                      {currentQ.traceSteps.map((s, si) => (
                        <p key={si}>→ {s}</p>
                      ))}
                    </div>
                  )}
                  {currentQ.shortcutTip && (
                    <p className="text-amber-300">💡 Shortcut: {currentQ.shortcutTip}</p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    flagged[currentIdx]
                      ? 'border-amber-500/50 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {flagged[currentIdx] ? 'Flagged' : 'Mark for Review'}
                </button>
                <div className="flex gap-2">
                  <button
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={currentIdx === questions.length - 1}
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Navigator Palette */}
          <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 h-fit">
            <p className="text-xs font-semibold text-white mb-3">Question Palette</p>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((_, i) => {
                const answered = answers[i] !== undefined;
                const isFlag = flagged[i];
                const isCur = i === currentIdx;
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentIdx(i)}
                    className={`h-8 rounded-lg text-xs font-bold transition-all ${
                      isCur
                        ? 'ring-2 ring-indigo-400 bg-indigo-600 text-white'
                        : isFlag
                          ? 'bg-amber-500/25 text-amber-200 border border-amber-500/40'
                          : answered
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1 text-[10px] text-slate-400">
              <p>● Answered: {Object.keys(answers).length}/{questions.length}</p>
              <p>● Flagged: {Object.values(flagged).filter(Boolean).length}</p>
            </div>
          </div>
        </div>
      )}

      {/* RESULT VIEW */}
      {view === 'result' && (
        <div className="space-y-5">
          {(() => {
            const correct = questions.filter((q, i) => answers[i] === q.correctIndex).length;
            const pct = Math.round((correct / Math.max(questions.length, 1)) * 100);
            return (
              <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30">
                    <Award className="h-8 w-8 text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Score: {correct} / {questions.length} ({pct}%)
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Time taken: {formatClock(totalDuration - timeLeft)} ·{' '}
                      {pct >= 75
                        ? 'Strong readiness — keep practicing harder recursion & SQL!'
                        : 'Review the explanations below to lock in the patterns.'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startQuiz(mode)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Retake
                  </button>
                  <button
                    onClick={() => setView('hub')}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200"
                  >
                    Back to Hub
                  </button>
                </div>
              </div>
            );
          })()}

          <div className="space-y-3">
            {questions.map((q, i) => {
              const ok = answers[i] === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    ok ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-white">
                      {i + 1}. {q.question}
                    </p>
                    {ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300">
                    Your answer:{' '}
                    <span className={ok ? 'text-emerald-300' : 'text-rose-300'}>
                      {answers[i] !== undefined ? q.options[answers[i]] : 'Unanswered'}
                    </span>{' '}
                    · Correct: <span className="text-emerald-300">{q.options[q.correctIndex]}</span>
                  </p>
                  <p className="text-xs text-slate-400">{q.explanation}</p>
                  {q.traceSteps && (
                    <div className="rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-cyan-200 space-y-0.5">
                      {q.traceSteps.map((s, si) => (
                        <p key={si}>→ {s}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5-ROUND ROADMAP */}
      {view === 'roadmap' && (
        <div className="space-y-4">
          {CAPGEMINI_ROUNDS.map((r) => (
            <div
              key={r.round}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col sm:flex-row gap-4 justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-indigo-500/20 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    {r.round}
                  </span>
                  <h3 className="text-base font-semibold text-white">{r.title}</h3>
                </div>
                <p className="text-xs text-slate-300">{r.focus}</p>
                <p className="text-xs text-amber-300">💡 Strategy: {r.tip}</p>
              </div>
              <span className="shrink-0 self-start rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-[11px] font-mono text-slate-300">
                {r.duration}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
