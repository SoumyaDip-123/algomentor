import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type {
  ActivityEntry,
  Language,
  ProgressState,
  QuizAttempt,
  RouteId,
  SettingsState,
} from '../types';
import { computeUpdatedStreak, defaultExamDateISO, loadJSON, saveJSON, todayISO } from '../utils/storage';

const PROGRESS_KEY = 'algomentor_progress_v1';
const SETTINGS_KEY = 'algomentor_settings_v1';

const DEFAULT_PROGRESS: ProgressState = {
  solvedProblemIds: [],
  attemptedProblemIds: [],
  bookmarkedProblemIds: ['two-sum', 'valid-parentheses', 'binary-search'],
  solvedDebugIds: [],
  codeDrafts: {},
  notes: {},
  quizAttempts: [],
  streakDays: 0,
  lastActiveDate: '',
  activity: [],
};

const DEFAULT_SETTINGS: SettingsState = {
  geminiApiKey: '',
  geminiModel: 'gemini-4-hydrogen',
  defaultLanguage: 'javascript',
  targetExamDate: defaultExamDateISO(),
  candidateName: 'Developer',
  soundEnabled: false,
};

interface AppContextValue {
  route: RouteId;
  setRoute: (r: RouteId) => void;
  selectedProblemId: string;
  setSelectedProblemId: (id: string) => void;
  openProblem: (id: string) => void;
  progress: ProgressState;
  settings: SettingsState;
  updateSettings: (patch: Partial<SettingsState>) => void;
  markProblemSolved: (id: string, title: string) => void;
  markProblemAttempted: (id: string, title: string) => void;
  toggleBookmark: (id: string) => void;
  markDebugSolved: (id: string, title: string) => void;
  saveCodeDraft: (problemId: string, lang: Language, code: string) => void;
  saveNote: (problemId: string, note: string) => void;
  recordQuizAttempt: (attempt: QuizAttempt) => void;
  resetProgress: () => void;
  exportData: () => string;
  importData: (json: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function pushActivity(list: ActivityEntry[], entry: Omit<ActivityEntry, 'id' | 'timestamp'>): ActivityEntry[] {
  return [
    {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    },
    ...list,
  ].slice(0, 20);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [selectedProblemId, setSelectedProblemId] = useState<string>('two-sum');
  const [progress, setProgress] = useState<ProgressState>(() => loadJSON(PROGRESS_KEY, DEFAULT_PROGRESS));
  const [settings, setSettings] = useState<SettingsState>(() => loadJSON(SETTINGS_KEY, DEFAULT_SETTINGS));

  useEffect(() => {
    saveJSON(PROGRESS_KEY, progress);
  }, [progress]);

  useEffect(() => {
    saveJSON(SETTINGS_KEY, settings);
  }, [settings]);

  const openProblem = (id: string) => {
    setSelectedProblemId(id);
    setRoute('arena');
  };

  const updateSettings = (patch: Partial<SettingsState>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const markProblemSolved = (id: string, title: string) => {
    setProgress((prev) => {
      const today = todayISO();
      const solved = prev.solvedProblemIds.includes(id)
        ? prev.solvedProblemIds
        : [...prev.solvedProblemIds, id];
      const attempted = prev.attemptedProblemIds.includes(id)
        ? prev.attemptedProblemIds
        : [...prev.attemptedProblemIds, id];
      return {
        ...prev,
        solvedProblemIds: solved,
        attemptedProblemIds: attempted,
        lastActiveDate: today,
        streakDays: computeUpdatedStreak(prev.lastActiveDate, prev.streakDays, today),
        activity: pushActivity(prev.activity, {
          type: 'solved',
          title: `Solved ${title}`,
          subtitle: 'All test cases passed',
        }),
      };
    });
  };

  const markProblemAttempted = (id: string, title: string) => {
    setProgress((prev) => {
      if (prev.solvedProblemIds.includes(id)) return prev;
      const today = todayISO();
      const already = prev.attemptedProblemIds.includes(id);
      return {
        ...prev,
        attemptedProblemIds: already ? prev.attemptedProblemIds : [...prev.attemptedProblemIds, id],
        lastActiveDate: today,
        streakDays: computeUpdatedStreak(prev.lastActiveDate, prev.streakDays, today),
        activity: already
          ? prev.activity
          : pushActivity(prev.activity, {
              type: 'attempted',
              title: `Attempted ${title}`,
              subtitle: 'Keep iterating — you got this!',
            }),
      };
    });
  };

  const toggleBookmark = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedProblemIds: prev.bookmarkedProblemIds.includes(id)
        ? prev.bookmarkedProblemIds.filter((x) => x !== id)
        : [...prev.bookmarkedProblemIds, id],
    }));
  };

  const markDebugSolved = (id: string, title: string) => {
    setProgress((prev) => {
      const today = todayISO();
      const already = prev.solvedDebugIds.includes(id);
      return {
        ...prev,
        solvedDebugIds: already ? prev.solvedDebugIds : [...prev.solvedDebugIds, id],
        lastActiveDate: today,
        streakDays: computeUpdatedStreak(prev.lastActiveDate, prev.streakDays, today),
        activity: pushActivity(prev.activity, {
          type: 'debugged',
          title: `Fixed bug: ${title}`,
          subtitle: 'Verified in Debugging Lab',
        }),
      };
    });
  };

  const saveCodeDraft = (problemId: string, lang: Language, code: string) => {
    setProgress((prev) => ({
      ...prev,
      codeDrafts: {
        ...prev.codeDrafts,
        [problemId]: {
          ...prev.codeDrafts[problemId],
          [lang]: code,
        },
      },
    }));
  };

  const saveNote = (problemId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [problemId]: note,
      },
    }));
  };

  const recordQuizAttempt = (attempt: QuizAttempt) => {
    setProgress((prev) => {
      const today = todayISO();
      const pct = Math.round((attempt.correctCount / Math.max(attempt.totalQuestions, 1)) * 100);
      return {
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 30),
        lastActiveDate: today,
        streakDays: computeUpdatedStreak(prev.lastActiveDate, prev.streakDays, today),
        activity: pushActivity(prev.activity, {
          type: 'quiz',
          title: `Completed ${attempt.mode.toUpperCase()} quiz (${pct}%)`,
          subtitle: `${attempt.correctCount}/${attempt.totalQuestions} correct`,
        }),
      };
    });
  };

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  const exportData = () =>
    JSON.stringify({ progress, settings: { ...settings, geminiApiKey: '' } }, null, 2);

  const importData = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as { progress?: Partial<ProgressState>; settings?: Partial<SettingsState> };
      if (parsed.progress) {
        setProgress({ ...DEFAULT_PROGRESS, ...parsed.progress });
      }
      if (parsed.settings) {
        setSettings((prev) => ({ ...prev, ...parsed.settings, geminiApiKey: prev.geminiApiKey }));
      }
      return true;
    } catch {
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        route,
        setRoute,
        selectedProblemId,
        setSelectedProblemId,
        openProblem,
        progress,
        settings,
        updateSettings,
        markProblemSolved,
        markProblemAttempted,
        toggleBookmark,
        markDebugSolved,
        saveCodeDraft,
        saveNote,
        recordQuizAttempt,
        resetProgress,
        exportData,
        importData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
