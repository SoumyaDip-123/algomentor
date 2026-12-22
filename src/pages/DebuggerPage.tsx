import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { CodeEditorPanel } from '../components/CodeEditorPanel';
import { MentorChatPanel } from '../components/MentorChatPanel';
import { DEBUG_CHALLENGES } from '../data/debugChallenges';
import { analyzeCodeStatically } from '../services/staticAnalyzer';
import { runCodeInWorker, runFreeformSnippet } from '../services/codeRunner';
import type { Language, RunResult } from '../types';
import { useApp } from '../context/AppContext';

const DEFAULT_BUGGY_PLAYGROUND = `// Paste any buggy code here and click "Analyze & Run"
function findMax(arr) {
  let maxSum = 0; // Try with all negative numbers!
  for (let i = 0; i <= arr.length; i++) {
    if (arr[i] > maxSum) maxSum = arr[i];
  }
  return maxSum;
}

console.log("Result:", findMax([-10, -3, -7]));
`;

export function DebuggerPage() {
  const { progress, markDebugSolved } = useApp();
  const [mode, setMode] = useState<'playground' | 'challenges'>('challenges');
  const [lang, setLang] = useState<Language>('javascript');
  const [freeCode, setFreeCode] = useState(DEFAULT_BUGGY_PLAYGROUND);
  const [errorInput, setErrorInput] = useState('');
  const [freeOutput, setFreeOutput] = useState<{ logs: string[]; error?: string; runtimeMs: number } | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<{ text: string; nonce: number } | null>(null);

  // Challenge state
  const [selectedId, setSelectedId] = useState(DEBUG_CHALLENGES[0].id);
  const challenge = useMemo(
    () => DEBUG_CHALLENGES.find((c) => c.id === selectedId) || DEBUG_CHALLENGES[0],
    [selectedId],
  );
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const challengeCode = drafts[challenge.id] ?? challenge.buggyCode;
  const [challengeResult, setChallengeResult] = useState<RunResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);

  const staticIssues = useMemo(
    () =>
      mode === 'playground'
        ? analyzeCodeStatically(freeCode, lang)
        : analyzeCodeStatically(challengeCode, challenge.language),
    [mode, freeCode, lang, challengeCode, challenge.language],
  );

  const handleRunFree = async () => {
    if (lang === 'javascript') {
      const res = await runFreeformSnippet(freeCode);
      setFreeOutput(res);
    }
    setPendingPrompt({
      text: 'Analyze this code for bugs. Provide Root Cause, Failing Dry-Run, Minimal Fix, and Prevention Tip.',
      nonce: Date.now(),
    });
  };

  const handleVerifyChallenge = async () => {
    setRunning(true);
    const res = await runCodeInWorker(
      challengeCode,
      challenge.functionName,
      challenge.argOrder,
      challenge.testCases,
    );
    setRunning(false);
    setChallengeResult(res);
    if (res.ok) {
      markDebugSolved(challenge.id, challenge.title);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Bug className="h-6 w-6 text-amber-400" />
            Interactive Debugging Lab
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Catch off-by-one errors, infinite loops, and edge-case traps with instant static scanning & AI root-cause analysis.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          <button
            onClick={() => setMode('challenges')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'challenges' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bug-Hunt Challenges ({progress.solvedDebugIds.length}/{DEBUG_CHALLENGES.length})
          </button>
          <button
            onClick={() => setMode('playground')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'playground' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Debug Any Code
          </button>
        </div>
      </div>

      {mode === 'challenges' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Challenge List */}
          <div className="lg:col-span-3 space-y-2">
            {DEBUG_CHALLENGES.map((c) => {
              const active = c.id === challenge.id;
              const solved = progress.solvedDebugIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedId(c.id);
                    setChallengeResult(null);
                    setShowHint(false);
                    setShowSolution(false);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    active
                      ? 'border-indigo-500/50 bg-indigo-500/15'
                      : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-white">{c.title}</p>
                    {solved && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {c.topic} · {c.difficulty}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Challenge Editor & Diagnosis */}
          <div className="lg:col-span-9 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-white">{challenge.title}</h2>
                <span className="rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                  Symptom: {challenge.actualOutput}
                </span>
              </div>
              <p className="text-xs text-slate-300">{challenge.symptom}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                <div className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2">
                  <span className="text-slate-500">Input:</span>{' '}
                  <span className="text-slate-200">{challenge.failingInput}</span>
                </div>
                <div className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2">
                  <span className="text-slate-500">Expected:</span>{' '}
                  <span className="text-emerald-400">{challenge.expectedOutput}</span>
                </div>
                <div className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2">
                  <span className="text-slate-500">Actual:</span>{' '}
                  <span className="text-rose-400">{challenge.actualOutput}</span>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2">
                <span className="text-xs font-medium text-slate-300">Fix the bug below</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20"
                  >
                    <Lightbulb className="h-3.5 w-3.5" /> Hint
                  </button>
                  <button
                    onClick={() => setShowSolution((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                  >
                    <Wrench className="h-3.5 w-3.5" /> {showSolution ? 'Hide Fix' : 'Reveal Fix'}
                  </button>
                  <button
                    onClick={() =>
                      setDrafts((prev) => ({ ...prev, [challenge.id]: challenge.buggyCode }))
                    }
                    className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                    title="Reset buggy code"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={handleVerifyChallenge}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {running ? 'Verifying...' : 'Verify Fix'}
                  </button>
                </div>
              </div>
              <div className="h-72">
                <CodeEditorPanel
                  value={challengeCode}
                  onChange={(val) => setDrafts((prev) => ({ ...prev, [challenge.id]: val }))}
                  language="javascript"
                />
              </div>
            </div>

            {showHint && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-100">
                <strong className="text-amber-300">Hint:</strong> {challenge.hint}
              </div>
            )}

            {challengeResult && (
              <div
                className={`rounded-xl border p-4 space-y-2 ${
                  challengeResult.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {challengeResult.ok ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-200">
                        Bug Squashed! {challengeResult.passedCount}/{challengeResult.totalCount} tests passed.
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-200">
                        {challengeResult.syntaxError ||
                          `${challengeResult.passedCount}/${challengeResult.totalCount} tests passed — keep debugging!`}
                      </span>
                    </>
                  )}
                </div>
                {challengeResult.results.map((r) => (
                  <div key={r.id} className="font-mono text-[11px] text-slate-300">
                    {r.passed ? '✓' : '✗'} {r.label}: input={r.inputDisplay} | expected={r.expectedDisplay} | got={r.actualDisplay}
                  </div>
                ))}
              </div>
            )}

            {showSolution && (
              <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/90 p-4 space-y-3 text-xs">
                <div>
                  <h4 className="font-semibold text-rose-300">Root Cause</h4>
                  <p className="mt-1 text-slate-300">{challenge.rootCause}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-emerald-300">Fix Explanation</h4>
                  <p className="mt-1 text-slate-300">{challenge.fixExplanation}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-cyan-300">Prevention Tip</h4>
                  <p className="mt-1 text-slate-300">{challenge.preventionTip}</p>
                </div>
                <button
                  onClick={() =>
                    setDrafts((prev) => ({ ...prev, [challenge.id]: challenge.fixedCode }))
                  }
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Apply Fix to Editor
                </button>
              </div>
            )}

            {/* Static Analyzer Preview */}
            {staticIssues.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <ShieldAlert className="h-4 w-4" />
                  Static Analyzer Hints ({staticIssues.length})
                </h4>
                {staticIssues.map((iss, i) => (
                  <div key={i} className="text-xs text-slate-300">
                    <span className="font-mono text-amber-400">Line {iss.line}:</span> {iss.message}{' '}
                    <span className="text-indigo-300">({iss.suggestion})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Language)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="javascript">JavaScript (Runnable)</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
                <button
                  onClick={handleRunFree}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Analyze {lang === 'javascript' ? '& Run' : 'with AI'}
                </button>
              </div>
              <div className="h-80">
                <CodeEditorPanel value={freeCode} onChange={setFreeCode} language={lang} />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <label className="text-xs font-medium text-slate-300">
                Optional Error Message / Failing Test Case
              </label>
              <textarea
                rows={2}
                value={errorInput}
                onChange={(e) => setErrorInput(e.target.value)}
                placeholder="Paste stack trace, wrong output, or failing input..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Static Findings + Runtime Output */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <AlertCircle className="h-4 w-4" /> Static Diagnostics ({staticIssues.length})
                </h4>
                {staticIssues.length === 0 ? (
                  <p className="text-xs text-emerald-400">No obvious static traps found.</p>
                ) : (
                  staticIssues.map((iss, i) => (
                    <div key={i} className="rounded-lg bg-slate-950 border border-slate-800 p-2 text-[11px]">
                      <p className="font-semibold text-amber-300">
                        Line {iss.line} · {iss.rule}
                      </p>
                      <p className="text-slate-300 mt-0.5">{iss.message}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
                <h4 className="text-xs font-semibold text-cyan-300">Runtime Console</h4>
                {!freeOutput ? (
                  <p className="text-xs text-slate-500">Click Analyze & Run to execute JS snippets.</p>
                ) : (
                  <div className="font-mono text-[11px] space-y-1">
                    {freeOutput.error && <p className="text-rose-400">{freeOutput.error}</p>}
                    {freeOutput.logs.map((l, i) => (
                      <p key={i} className="text-slate-200">
                        {l}
                      </p>
                    ))}
                    <p className="text-slate-500 pt-1">{freeOutput.runtimeMs}ms</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 h-[620px] overflow-hidden rounded-2xl border border-slate-800">
            <MentorChatPanel
              context={{
                code: freeCode,
                language: lang,
                errorInput,
                mode: 'debug',
              }}
              pendingPrompt={pendingPrompt}
              quickPrompts={[
                'Find root cause bug',
                'Suggest minimal fix',
                'Dry-run with edge case',
                'Explain time complexity',
              ]}
              welcomeMessage="Paste any buggy code on the left and click **Analyze & Run** — I'll break down the root cause, dry-run trace, and minimal fix."
            />
          </div>
        </div>
      )}
    </div>
  );
}
