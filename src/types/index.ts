export type Language = 'javascript' | 'python' | 'java' | 'cpp';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Topic =
  | 'Arrays'
  | 'Strings'
  | 'Hash Map'
  | 'Two Pointers'
  | 'Sliding Window'
  | 'Binary Search'
  | 'Stack'
  | 'Linked List'
  | 'Trees'
  | 'Dynamic Programming'
  | 'Math & Bit Manipulation'
  | 'Sorting & Greedy';

export type RouteId =
  | 'dashboard'
  | 'arena'
  | 'debugger'
  | 'capgemini'
  | 'mentor'
  | 'settings';

export type GeminiModel =
  | 'gemini-4-hydrogen'
  | 'gemini-4-neon'
  | 'gemini-3.5-flash-lite';

export interface TestCase {
  id: string;
  label: string;
  input: Record<string, unknown>;
  inputDisplay: string;
  expected: unknown;
  expectedDisplay: string;
  isHidden?: boolean;
  explanation?: string;
}

export interface DSAProblem {
  id: string;
  slug: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  topic: Topic;
  tags: string[];
  capgeminiRelevant: boolean;
  companies: string[];
  description: string;
  constraints: string[];
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  functionName: string;
  argOrder: string[];
  /** Optional custom comparator mode for unordered or in-place results */
  compareMode?: 'exact' | 'unordered-array' | 'number-float';
  starterCode: Record<Language, string>;
  solutionCode: Record<Language, string>;
  hints: string[];
  approach: {
    bruteForce: string;
    optimal: string;
    timeComplexity: string;
    spaceComplexity: string;
    keyPattern: string;
  };
  testCases: TestCase[];
}

export interface TestCaseResult {
  id: string;
  label: string;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
  isHidden?: boolean;
  runtimeMs: number;
}

export interface RunResult {
  ok: boolean;
  timedOut?: boolean;
  results: TestCaseResult[];
  logs: string[];
  runtimeMs: number;
  syntaxError?: string;
  stackTrace?: string;
  passedCount: number;
  totalCount: number;
}

export interface DebugIssue {
  line: number;
  severity: 'error' | 'warning' | 'info';
  rule: string;
  message: string;
  suggestion: string;
}

export interface DebugChallenge {
  id: string;
  title: string;
  difficulty: Difficulty;
  topic: Topic;
  language: Language;
  symptom: string;
  failingInput: string;
  expectedOutput: string;
  actualOutput: string;
  buggyCode: string;
  fixedCode: string;
  functionName: string;
  argOrder: string[];
  rootCause: string;
  fixExplanation: string;
  preventionTip: string;
  hint: string;
  testCases: TestCase[];
}

export type QuizCategory = 'Pseudocode' | 'DBMS & SQL' | 'OS' | 'CN' | 'OOPs' | 'DSA Complexity' | 'Aptitude Logic';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: Difficulty;
  question: string;
  code?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  traceSteps?: string[];
  shortcutTip?: string;
}

export interface QuizAttempt {
  id: string;
  date: string;
  mode: 'pseudocode' | 'cs' | 'mock' | 'logic';
  totalQuestions: number;
  correctCount: number;
  durationSec: number;
  categoryBreakdown: Record<string, { correct: number; total: number }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  source?: 'gemini' | 'local-mentor';
  model?: string;
  isStreaming?: boolean;
}

export interface SettingsState {
  geminiApiKey: string;
  geminiModel: GeminiModel;
  defaultLanguage: Language;
  targetExamDate: string;
  candidateName: string;
  soundEnabled: boolean;
}

export interface ActivityEntry {
  id: string;
  type: 'solved' | 'debugged' | 'quiz' | 'attempted';
  title: string;
  subtitle: string;
  timestamp: number;
}

export interface ProgressState {
  solvedProblemIds: string[];
  attemptedProblemIds: string[];
  bookmarkedProblemIds: string[];
  solvedDebugIds: string[];
  codeDrafts: Record<string, Partial<Record<Language, string>>>;
  notes: Record<string, string>;
  quizAttempts: QuizAttempt[];
  streakDays: number;
  lastActiveDate: string;
  activity: ActivityEntry[];
}
