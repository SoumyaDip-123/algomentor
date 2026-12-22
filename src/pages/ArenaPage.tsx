import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_TOPICS, DSA_PROBLEMS } from '../data/problems';
import type { Difficulty, Language, RunResult, Topic } from '../types';
import { CodeEditorPanel } from '../components/CodeEditorPanel';
import { MarkdownText } from '../components/MarkdownText';
import { MentorChatPanel } from '../components/MentorChatPanel';
import { runCodeInWorker } from '../services/codeRunner';
import { analyzeCodeStatically } from '../services/staticAnalyzer';

const LANG_LABELS: Record<Language, string> = {
  javascript: 'JavaScript (Runnable)',
  python: 'Python (Draft + AI)',
  java: 'Java (Draft + AI)',
  cpp: 'C++ (Draft + AI)',
};

export function ArenaPage() {
  const {
    selectedProblemId,
    setSelectedProblemId,
    progress,
    settings,
    saveCodeDraft,
    saveNote,
    markProblemSolved,
    markProblemAttempted,
    toggleBookmark,
  } = useApp();

  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState<Difficulty | 'All'>('All');
  const [topicFilter, setTopicFilter] = useState<Topic | 'All'>('All');
  const [capgeminiOnly, setCapgeminiOnly] = useState(false);
  const [showList, setShowList] = useState(true);
  const [showMentor, setShowMentor] = useState(true);
  const [mobilePane, setMobilePane] = useState<'statement' | 'code' | 'ai'>('statement');
  const [leftTab, setLeftTab] = useState<'description' | 'hints' | 'editorial' | 'notes'>('description');
  const [bottomTab, setBottomTab] = useState<'tests' | 'console' | 'static'>('tests');
  const [lang, setLang] = useState<Language>(settings.defaultLanguage);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [pendingPrompt, setPendingPrompt] = useState<{ text: string; nonce: number } | null>(null);

  const problem = useMemo(
    () => DSA_PROBLEMS.find((p) => p.id === selectedProblemId) || DSA_PROBLEMS[0],
    [selectedProblemId],
  );

  const filteredProblems = useMemo(() => {
    return DSA_PROBLEMS.filter((p) => {
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (capgeminiOnly && !p.capgeminiRelevant) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.topic.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [diffFilter, topicFilter, capgeminiOnly, search]);

  const code = progress.codeDrafts[problem.id]?.[lang] ?? problem.starterCode[lang];
  const staticIssues = useMemo(() => analyzeCodeStatically(code, lang), [code, lang]);
  const isSolved = progress.solvedProblemIds.includes(problem.id);
  const isBookmarked = progress.bookmarkedProblemIds.includes(problem.id);

  const handleSelectProblem = (id: string) => {
    setSelectedProblemId(id);
    setRunResult(null);
    setRevealedHints(0);
    setLeftTab('description');
  };

  const handleRun = async () => {
    if (lang !== 'javascript') {
      setBottomTab('static');
      setPendingPrompt({
        text: `Review and trace my ${lang} code for "${problem.title}" and tell me if it handles all edge cases.`,
        nonce: Date.now(),
      });
      setShowMentor(true);
      return;
    }

    setRunning(true);
    setBottomTab('tests');
    const result = await runCodeInWorker(
      code,
      problem.functionName,
      problem.argOrder,
      problem.testCases,
      problem.compareMode ?? 'exact',
    );
    setRunning(false);
    setRunResult(result);
    if (result.ok) {
      markProblemSolved(problem.id, problem.title);
    } else {
      markProblemAttempted(problem.id, problem.title);
    }
  };

  const handleAskDebug = () => {
    setShowMentor(true);
    setPendingPrompt({
      text: 'Debug my current code and explain why the failing test case happens.',
      nonce: Date.now(),
    });
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] lg:h-screen flex-col overflow-hidden bg-slate-950">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setShowList((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
          >
            {showList ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            Problems
          </button>
          <span className="truncate text-sm font-semibold text-white">
            #{problem.number} {problem.title}
          </span>
          <span
            className={`hidden sm:inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              problem.difficulty === 'Easy'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : problem.difficulty === 'Medium'
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
            }`}
          >
            {problem.difficulty}
          </span>
          {isSolved && (
            <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={lang}
            onChange={(e) => {
              setLang(e.target.value as Language);
              setRunResult(null);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            {(Object.keys(LANG_LABELS) as Language[]).map((l) => (
              <option key={l} value={l}>
                {LANG_LABELS[l]}
              </option>
            ))}
          </select>

          <button
            onClick={() => saveCodeDraft(problem.id, lang, problem.starterCode[lang])}
            title="Reset to starter code"
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {running ? 'Running...' : lang === 'javascript' ? 'Run Tests' : 'AI Review'}
          </button>

          <button
            onClick={handleAskDebug}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Debug
          </button>

          <button
            onClick={() => setShowMentor((v) => !v)}
            title="Toggle AI Mentor"
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            {showMentor ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="flex lg:hidden border-b border-slate-800 bg-slate-900/70 px-2 py-1.5 gap-1">
        {([
          ['statement', 'Problem'],
          ['code', 'Code & Tests'],
          ['ai', 'AI Mentor'],
        ] as const).map(([pane, label]) => (
          <button
            key={pane}
            onClick={() => setMobilePane(pane)}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mobilePane === pane ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Problem List Drawer */}
        {showList && (
          <div className={`${mobilePane === 'statement' ? 'hidden md:flex' : 'hidden'} w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950/90 lg:flex`}>
            <div className="space-y-2 border-b border-slate-800 p-2.5">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search problems..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pl-8 pr-2.5 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex gap-1.5">
                <select
                  value={diffFilter}
                  onChange={(e) => setDiffFilter(e.target.value as Difficulty | 'All')}
                  className="flex-1 rounded-md border border-slate-800 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-300 focus:outline-none"
                >
                  <option value="All">All Diff</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                </select>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value as Topic | 'All')}
                  className="flex-1 rounded-md border border-slate-800 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-300 focus:outline-none"
                >
                  <option value="All">All Topics</option>
                  {ALL_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={capgeminiOnly}
                  onChange={(e) => setCapgeminiOnly(e.target.checked)}
                  className="rounded border-slate-700 accent-cyan-500"
                />
                Capgemini Hot Sheet only
              </label>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
              {filteredProblems.map((p) => {
                const active = p.id === problem.id;
                const done = progress.solvedProblemIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectProblem(p.id)}
                    className={`flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors ${
                      active ? 'bg-indigo-500/15 border-l-2 border-indigo-400' : 'hover:bg-slate-900'
                    }`}
                  >
                    <span
                      className={`mt-0.5 text-[11px] font-bold ${
                        done ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {done ? '✓' : `${p.number}.`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-xs font-medium ${active ? 'text-white' : 'text-slate-300'}`}>
                        {p.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                        <span
                          className={
                            p.difficulty === 'Easy' ? 'text-emerald-400' : 'text-amber-400'
                          }
                        >
                          {p.difficulty}
                        </span>
                        <span>·</span>
                        <span className="truncate">{p.topic}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Problem Statement Column */}
        <div className={`${mobilePane === 'statement' ? 'flex' : 'hidden'} lg:flex w-full lg:w-[34%] min-w-[260px] flex-col border-r border-slate-800 bg-slate-950`}>
          <div className="flex items-center border-b border-slate-800 bg-slate-900/50 px-2">
            {(['description', 'hints', 'editorial', 'notes'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setLeftTab(tab)}
                className={`px-3 py-2.5 text-xs font-medium capitalize border-b-2 transition-colors ${
                  leftTab === tab
                    ? 'border-indigo-400 text-indigo-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
            <button
              onClick={() => toggleBookmark(problem.id)}
              className="ml-auto p-1.5 text-slate-400 hover:text-amber-400"
              title="Bookmark problem"
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {leftTab === 'description' && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    {problem.topic}
                  </span>
                  {problem.capgeminiRelevant && (
                    <span className="rounded-md bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      Capgemini High-Yield
                    </span>
                  )}
                </div>

                <MarkdownText content={problem.description} />

                <div className="space-y-3 pt-1">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Examples
                  </h4>
                  {problem.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 font-mono text-xs space-y-1"
                    >
                      <p className="text-slate-400">
                        <span className="text-slate-200 font-semibold">Input:</span> {ex.input}
                      </p>
                      <p className="text-slate-400">
                        <span className="text-emerald-400 font-semibold">Output:</span> {ex.output}
                      </p>
                      {ex.explanation && (
                        <p className="font-sans text-[11px] text-slate-400 pt-1">{ex.explanation}</p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Constraints
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-[11px] text-slate-400">
                    {problem.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {leftTab === 'hints' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Reveal hints one step at a time to build real problem-solving intuition.
                </p>
                {problem.hints.map((hint, i) => {
                  const unlocked = i < revealedHints;
                  return (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                          <Lightbulb className="h-3.5 w-3.5" /> Hint {i + 1}
                        </span>
                        {!unlocked && (
                          <button
                            onClick={() => setRevealedHints(i + 1)}
                            className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25"
                          >
                            Reveal
                          </button>
                        )}
                      </div>
                      {unlocked && <p className="mt-2 text-xs leading-relaxed text-slate-300">{hint}</p>}
                    </div>
                  );
                })}
              </div>
            )}

            {leftTab === 'editorial' && (
              <div className="space-y-4 text-xs leading-relaxed text-slate-300">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5">
                    <p className="text-[10px] uppercase text-slate-500">Time Complexity</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-emerald-400">
                      {problem.approach.timeComplexity}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5">
                    <p className="text-[10px] uppercase text-slate-500">Space Complexity</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-cyan-400">
                      {problem.approach.spaceComplexity}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Key Pattern</h4>
                  <p className="text-indigo-300 font-medium">{problem.approach.keyPattern}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Brute Force</h4>
                  <p className="text-slate-400">{problem.approach.bruteForce}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Optimal Solution</h4>
                  <p>{problem.approach.optimal}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h4 className="font-semibold text-white">Reference Code ({lang})</h4>
                    <button
                      onClick={() => saveCodeDraft(problem.id, lang, problem.solutionCode[lang])}
                      className="text-[10px] font-medium text-indigo-400 hover:text-indigo-300"
                    >
                      Load into editor
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-5 text-slate-200">
                    <code>{problem.solutionCode[lang].trim()}</code>
                  </pre>
                </div>
              </div>
            )}

            {leftTab === 'notes' && (
              <div className="flex h-full flex-col gap-2">
                <p className="text-xs text-slate-400">
                  Jot down your pattern notes & edge cases (auto-saved locally):
                </p>
                <textarea
                  value={progress.notes[problem.id] ?? ''}
                  onChange={(e) => saveNote(problem.id, e.target.value)}
                  placeholder="e.g. Watch out for duplicate elements and negative inputs..."
                  className="flex-1 min-h-[220px] resize-none rounded-xl border border-slate-800 bg-slate-900 p-3 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Center Editor + Test Runner */}
        <div className={`${mobilePane === 'code' ? 'flex' : 'hidden'} lg:flex flex-1 min-w-0 flex-col bg-[#282c34]`}>
          <div className="flex-1 min-h-0">
            <CodeEditorPanel
              value={code}
              onChange={(val) => saveCodeDraft(problem.id, lang, val)}
              language={lang}
            />
          </div>

          {/* Bottom Console / Tests */}
          <div className="flex h-56 shrink-0 flex-col border-t border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 px-3">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setBottomTab('tests')}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    bottomTab === 'tests'
                      ? 'border-indigo-400 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Test Cases
                  {runResult && (
                    <span
                      className={`rounded-full px-1.5 text-[10px] font-bold ${
                        runResult.ok
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {runResult.passedCount}/{runResult.totalCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setBottomTab('console')}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    bottomTab === 'console'
                      ? 'border-indigo-400 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Terminal className="h-3 w-3" /> Console
                </button>
                <button
                  onClick={() => setBottomTab('static')}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    bottomTab === 'static'
                      ? 'border-indigo-400 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <AlertTriangle className="h-3 w-3" /> Static Check
                  {staticIssues.length > 0 && (
                    <span className="rounded-full bg-amber-500/20 px-1.5 text-[10px] font-bold text-amber-300">
                      {staticIssues.length}
                    </span>
                  )}
                </button>
              </div>
              {runResult && (
                <span className="text-[10px] font-mono text-slate-500">
                  {runResult.runtimeMs} ms
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 text-xs">
              {bottomTab === 'tests' && (
                <>
                  {!runResult ? (
                    <div className="space-y-2">
                      <p className="text-slate-400">
                        {lang === 'javascript'
                          ? 'Click "Run Tests" to execute your solution inside an isolated Web Worker with a 1.5s timeout guard.'
                          : `Browser execution runs JavaScript natively. For ${lang}, click "AI Review" to verify logic & edge cases with AI Mentor.`}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {problem.testCases
                          .filter((t) => !t.isHidden)
                          .map((tc) => (
                            <div
                              key={tc.id}
                              className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 font-mono text-[11px]"
                            >
                              <p className="text-slate-400">{tc.inputDisplay}</p>
                              <p className="text-emerald-400">→ {tc.expectedDisplay}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  ) : runResult.syntaxError ? (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-300">
                      <p className="font-semibold mb-1">Execution Error</p>
                      <p>{runResult.syntaxError}</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {runResult.ok && (
                        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-300 font-semibold flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" />
                          All {runResult.totalCount} test cases passed! Great work.
                        </div>
                      )}
                      {runResult.results.map((r) => (
                        <div
                          key={r.id}
                          className={`rounded-lg border p-2.5 font-mono text-[11px] ${
                            r.passed
                              ? 'border-emerald-500/25 bg-emerald-500/5'
                              : 'border-rose-500/35 bg-rose-500/10'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="flex items-center gap-1.5 font-sans font-semibold text-slate-200">
                              {r.passed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 text-rose-400" />
                              )}
                              {r.label} {r.isHidden ? '(Hidden)' : ''}
                            </span>
                            <span className="text-[10px] text-slate-500">{r.runtimeMs}ms</span>
                          </div>
                          {!r.isHidden || !r.passed ? (
                            <div className="space-y-0.5 text-slate-400">
                              <p>Input: {r.inputDisplay}</p>
                              <p>Expected: <span className="text-emerald-300">{r.expectedDisplay}</span></p>
                              <p>
                                Got:{' '}
                                <span className={r.passed ? 'text-emerald-300' : 'text-rose-300'}>
                                  {r.actualDisplay}
                                </span>
                                {r.error ? ` (${r.error})` : ''}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {bottomTab === 'console' && (
                <div className="font-mono text-[11px] space-y-1 text-slate-300">
                  {!runResult || runResult.logs.length === 0 ? (
                    <p className="text-slate-500">No console.log() output yet.</p>
                  ) : (
                    runResult.logs.map((line, i) => (
                      <div key={i} className="border-b border-slate-800/50 pb-1">
                        {line}
                      </div>
                    ))
                  )}
                </div>
              )}

              {bottomTab === 'static' && (
                <div className="space-y-2">
                  {staticIssues.length === 0 ? (
                    <p className="text-emerald-400 font-medium">
                      ✓ No common static bug patterns detected.
                    </p>
                  ) : (
                    staticIssues.map((iss, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs"
                      >
                        <p className="font-semibold text-amber-200">
                          Line {iss.line} · {iss.rule}
                        </p>
                        <p className="text-slate-300 mt-0.5">{iss.message}</p>
                        <p className="text-indigo-300 mt-0.5">Fix: {iss.suggestion}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Docked AI Mentor */}
        {showMentor && (
          <div className={`${mobilePane === 'ai' ? 'flex w-full min-w-0' : 'hidden'} xl:flex xl:w-80 2xl:w-96 shrink-0 flex-col border-l border-slate-800 overflow-hidden`}>
            <MentorChatPanel
              compact
              context={{
                problem,
                code,
                language: lang,
                lastRun: runResult,
                mode: 'tutor',
              }}
              pendingPrompt={pendingPrompt}
              welcomeMessage={`Working on **${problem.title}** (${problem.difficulty}). Ask me for a hint, edge cases, complexity analysis, or to debug your code!`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
