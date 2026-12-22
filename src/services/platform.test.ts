import { describe, expect, it } from 'vitest';
import { DSA_PROBLEMS } from '../data/problems';
import { DEBUG_CHALLENGES } from '../data/debugChallenges';
import { ALL_QUIZ_QUESTIONS } from '../data/capgeminiQuiz';
import { evaluateJavaScriptTests } from './codeRunner';
import { analyzeCodeStatically } from './staticAnalyzer';
import { computeUpdatedStreak } from '../utils/storage';

describe('DSA Problem Bank Integrity', () => {
  it('contains unique IDs and valid test cases', () => {
    const ids = new Set<string>();
    for (const p of DSA_PROBLEMS) {
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      expect(p.testCases.length).toBeGreaterThanOrEqual(2);
      expect(p.hints.length).toBeGreaterThanOrEqual(2);
    }
  });

  for (const p of DSA_PROBLEMS) {
    it(`reference JS solution passes all tests: #${p.number} ${p.title}`, () => {
      const result = evaluateJavaScriptTests(
        p.solutionCode.javascript,
        p.functionName,
        p.argOrder,
        p.testCases,
        p.compareMode ?? 'exact',
      );
      expect(result.syntaxError).toBeUndefined();
      expect(result.passedCount).toBe(result.totalCount);
      expect(result.ok).toBe(true);
    });
  }
});

describe('Debugging Challenges Integrity', () => {
  for (const c of DEBUG_CHALLENGES) {
    it(`fixed code passes all tests: ${c.title}`, () => {
      const res = evaluateJavaScriptTests(
        c.fixedCode,
        c.functionName,
        c.argOrder,
        c.testCases,
      );
      expect(res.ok).toBe(true);
    });

    it(`buggy code fails at least one test (excluding infinite loop case): ${c.title}`, () => {
      // Binary search infinite loop cannot run synchronously without timing out
      if (c.id === 'dbg-binary-search-loop') {
        const issues = analyzeCodeStatically(c.buggyCode, 'javascript');
        expect(issues.some((i) => i.rule === 'binary-search-no-progress')).toBe(true);
        return;
      }
      const res = evaluateJavaScriptTests(
        c.buggyCode,
        c.functionName,
        c.argOrder,
        c.testCases,
      );
      expect(res.ok).toBe(false);
    });
  }
});

describe('Static Analyzer Rules', () => {
  it('flags binary search infinite loop', () => {
    const code = 'function bs(a, t) {\n  let lo=0, hi=a.length-1;\n  while (lo<=hi) { const mid=0; lo = mid; }\n  return -1;\n}';
    expect(analyzeCodeStatically(code, 'javascript').some((i) => i.rule === 'binary-search-no-progress')).toBe(true);
  });

  it('flags JS lexicographic sort', () => {
    const code = 'function s(a) { return a.sort(); }';
    expect(analyzeCodeStatically(code, 'javascript').some((i) => i.rule === 'js-lex-sort')).toBe(true);
  });

  it('flags off-by-one loop bound', () => {
    const code = 'function f(arr) { for (let i = 0; i <= arr.length; i++) {} return 0; }';
    expect(analyzeCodeStatically(code, 'javascript').some((i) => i.rule === 'off-by-one-bound')).toBe(true);
  });

  it('flags C++ mid overflow', () => {
    const code = 'int f(int lo, int hi) { return (lo + hi) / 2; }';
    expect(analyzeCodeStatically(code, 'cpp').some((i) => i.rule === 'mid-overflow')).toBe(true);
  });

  it('flags Python mutable default arg', () => {
    const code = 'def append_item(x, buf=[]):\n    buf.append(x)\n    return buf';
    expect(analyzeCodeStatically(code, 'python').some((i) => i.rule === 'py-mutable-default')).toBe(true);
  });
});

describe('Code Runner Worker Source Syntax', () => {
  it('evaluates starter code without SyntaxError in worker source', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/services/codeRunner.ts', 'utf8');
    // Ensure the malformed escaped quote pattern never returns
    expect(src).not.toContain('Function \\\\"" +');
    // Ensure starter code evaluates cleanly returning undefined -> test failure, not SyntaxError
    const res = evaluateJavaScriptTests(
      DSA_PROBLEMS[0].starterCode.javascript,
      DSA_PROBLEMS[0].functionName,
      DSA_PROBLEMS[0].argOrder,
      DSA_PROBLEMS[0].testCases,
    );
    expect(res.syntaxError).toBeUndefined();
    expect(res.ok).toBe(false);
    expect(res.passedCount).toBe(0);
  });
});

describe('Capgemini Quiz Bank & Storage Utils', () => {
  it('has unique quiz IDs, 4 options, and valid answer indexes', () => {
    const ids = new Set<string>();
    for (const q of ALL_QUIZ_QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options.length).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThanOrEqual(3);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });

  it('computes streaks accurately', () => {
    expect(computeUpdatedStreak('', 0, '2026-12-23')).toBe(1);
    expect(computeUpdatedStreak('2026-12-23', 4, '2026-12-23')).toBe(4);
    expect(computeUpdatedStreak('2026-12-22', 4, '2026-12-23')).toBe(5);
    expect(computeUpdatedStreak('2026-12-20', 4, '2026-12-23')).toBe(1);
  });
});
