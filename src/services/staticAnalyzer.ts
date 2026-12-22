import type { DebugIssue, Language } from '../types';

/**
 * Lightweight, deterministic static analyzer catching the highest-frequency
 * DSA and Capgemini placement bugs across JS, Python, Java, and C++.
 */
export function analyzeCodeStatically(code: string, language: Language): DebugIssue[] {
  const issues: DebugIssue[] = [];
  const lines = code.split(/\r?\n/);

  let openBraces = 0;
  let openParens = 0;
  let hasReturn = false;

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*')) {
      return;
    }

    if (/\breturn\b/.test(trimmed)) hasReturn = true;

    // 1. Assignment inside conditional
    if (/^\s*if\s*\([^=!<>]*[^=!<>]=[^=][^)]*\)/.test(rawLine) && language !== 'python') {
      issues.push({
        line: lineNum,
        severity: 'error',
        rule: 'assignment-in-condition',
        message: 'Possible accidental assignment (=) inside an if condition.',
        suggestion: 'Use == (or === in JavaScript) for comparison instead of =.',
      });
    }

    // 2. Binary search infinite loop hazard
    if (/\b(lo|low|l|left)\s*=\s*mid\s*(;|$)/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'error',
        rule: 'binary-search-no-progress',
        message: 'Setting low = mid can cause an infinite loop when hi === lo + 1.',
        suggestion: 'When using while (lo <= hi), update lo = mid + 1 so the search window strictly shrinks.',
      });
    }
    if (/\b(hi|high|r|right)\s*=\s*mid\s*(;|$)/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'warning',
        rule: 'binary-search-upper-bound',
        message: 'Setting hi = mid may stall under while (lo <= hi) when lo === hi.',
        suggestion: 'Use hi = mid - 1 for closed-interval binary search.',
      });
    }

    // 3. JavaScript lexicographic sort trap
    if (language === 'javascript' && /\.sort\s*\(\s*\)/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'warning',
        rule: 'js-lex-sort',
        message: 'Array.prototype.sort() without a comparator sorts numbers as strings ("10" < "2").',
        suggestion: 'Pass a comparator: arr.sort((a, b) => a - b) for ascending numbers.',
      });
    }

    // 4. JavaScript loose equality
    if (language === 'javascript' && /[^=!]==[^=]/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'info',
        rule: 'js-loose-equality',
        message: 'Loose equality (==) performs implicit type coercion (e.g., 0 == "" is true).',
        suggestion: 'Prefer strict equality (===) and strict inequality (!==).',
      });
    }

    // 5. Off-by-one loop bound
    if (/for\s*\([^;]*;\s*\w+\s*<=\s*[\w.]+\.(length|size\(\))/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'error',
        rule: 'off-by-one-bound',
        message: 'Loop uses <= length, which accesses index length (out of bounds / undefined).',
        suggestion: 'Use < length instead of <= length for 0-indexed arrays.',
      });
    }
    if (language === 'python' && /range\s*\(\s*len\([^)]+\)\s*\+\s*1\s*\)/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'error',
        rule: 'py-off-by-one',
        message: 'range(len(arr) + 1) causes IndexError when indexing arr[i].',
        suggestion: 'Use range(len(arr)).',
      });
    }

    // 6. C++/Java integer overflow in binary search mid calculation
    if ((language === 'java' || language === 'cpp') && /\(\s*(lo|low|l|left)\s*\+\s*(hi|high|r|right)\s*\)\s*\/\s*2/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'warning',
        rule: 'mid-overflow',
        message: '(lo + hi) / 2 can overflow 32-bit signed int for large indices.',
        suggestion: 'Write lo + (hi - lo) / 2 instead.',
      });
    }

    // 7. Always true/false Kadane init hint
    if (/let\s+(maxSum|best)\s*=\s*0\b/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'info',
        rule: 'zero-init-max',
        message: 'Initializing max tracker to 0 can fail if all input elements are negative.',
        suggestion: 'Consider initializing from nums[0] or -Infinity.',
      });
    }

    // 8. Unconditional return true after stack loop
    if (/if\s*\(\s*seen\.has\([^)]+\)\s*\)\s*\{?/.test(trimmed) && !/>=\s*left/.test(trimmed) && /left\s*=/.test(code)) {
      issues.push({
        line: lineNum,
        severity: 'info',
        rule: 'sliding-window-guard',
        message: 'When jumping `left` using a seen map, ensure the seen index is inside the current window.',
        suggestion: 'Check `seen.get(ch) >= left` or use `left = Math.max(left, seen.get(ch) + 1)`.',
      });
    }

    // 9. Python mutable default argument
    if (language === 'python' && /def\s+\w+\([^)]*=\s*(\[\]|\{\})/.test(trimmed)) {
      issues.push({
        line: lineNum,
        severity: 'warning',
        rule: 'py-mutable-default',
        message: 'Mutable default argument ([] or {}) is shared across function calls.',
        suggestion: 'Default to None and initialize inside the function body.',
      });
    }

    // 10. Console/debug print left inside hot loop check is subtle; skip noisy spam

    // Bracket tracking (skip strings roughly)
    const stripped = trimmed.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`/g, '');
    for (const ch of stripped) {
      if (ch === '{') openBraces++;
      if (ch === '}') openBraces--;
      if (ch === '(') openParens++;
      if (ch === ')') openParens--;
    }
  });

  if (language !== 'python' && openBraces !== 0) {
    issues.push({
      line: lines.length,
      severity: 'error',
      rule: 'unbalanced-braces',
      message: `Unbalanced curly braces detected (balance: ${openBraces > 0 ? `+${openBraces}` : openBraces}).`,
      suggestion: 'Verify every opening `{` has a matching closing `}`.',
    });
  }
  if (openParens !== 0) {
    issues.push({
      line: lines.length,
      severity: 'error',
      rule: 'unbalanced-parens',
      message: `Unbalanced parentheses detected (balance: ${openParens > 0 ? `+${openParens}` : openParens}).`,
      suggestion: 'Check your conditions and function calls for missing `(` or `)`.',
    });
  }
  if (!hasReturn && !/console\.log|print\(|System\.out|cout/.test(code) && code.trim().length > 25) {
    issues.push({
      line: lines.length,
      severity: 'warning',
      rule: 'missing-return',
      message: 'No `return` statement found in this snippet.',
      suggestion: 'Ensure your function returns the computed result instead of implicitly returning undefined/None.',
    });
  }

  return issues;
}
