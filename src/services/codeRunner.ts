import type { RunResult, TestCase, TestCaseResult } from '../types';

export function formatValue(val: unknown): string {
  if (val === undefined) return 'undefined';
  if (typeof val === 'number' && Number.isNaN(val)) return 'NaN';
  if (val === Infinity) return 'Infinity';
  if (val === -Infinity) return '-Infinity';
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function valuesEqual(
  actual: unknown,
  expected: unknown,
  compareMode: 'exact' | 'unordered-array' | 'number-float' = 'exact',
): boolean {
  if (compareMode === 'number-float' && typeof actual === 'number' && typeof expected === 'number') {
    return Math.abs(actual - expected) < 1e-5;
  }
  if (compareMode === 'unordered-array' && Array.isArray(actual) && Array.isArray(expected)) {
    const a = [...actual].sort((x, y) => Number(x) - Number(y));
    const b = [...expected].sort((x, y) => Number(x) - Number(y));
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return JSON.stringify(actual) === JSON.stringify(expected);
}

/**
 * Pure synchronous evaluator (used by unit tests & as Worker body template).
 * Note: For untrusted user code in the browser, always use `runCodeInWorker`.
 */
export function evaluateJavaScriptTests(
  code: string,
  functionName: string,
  argOrder: string[],
  testCases: TestCase[],
  compareMode: 'exact' | 'unordered-array' | 'number-float' = 'exact',
): RunResult {
  const logs: string[] = [];
  const startTotal = performance.now();
  const safeConsole = {
    log: (...args: unknown[]) => logs.push(args.map((a) => formatValue(a)).join(' ')),
    warn: (...args: unknown[]) => logs.push('[warn] ' + args.map((a) => formatValue(a)).join(' ')),
    error: (...args: unknown[]) => logs.push('[error] ' + args.map((a) => formatValue(a)).join(' ')),
  };

  let userFn: (...args: unknown[]) => unknown;
  try {
    const factory = new Function(
      'console',
      `"use strict";\n${code}\nif (typeof ${functionName} !== 'function') {\n  throw new ReferenceError('Function "${functionName}" is not defined. Please keep the starter signature.');\n}\nreturn ${functionName};`,
    );
    userFn = factory(safeConsole);
  } catch (err) {
    const e = err instanceof Error ? err : new Error(String(err));
    return {
      ok: false,
      results: [],
      logs,
      runtimeMs: Math.round((performance.now() - startTotal) * 100) / 100,
      syntaxError: `${e.name}: ${e.message}`,
      stackTrace: e.stack,
      passedCount: 0,
      totalCount: testCases.length,
    };
  }

  const results: TestCaseResult[] = testCases.map((tc) => {
    const t0 = performance.now();
    try {
      const clonedArgs = argOrder.map((key) => structuredClone(tc.input[key]));
      const actual = userFn(...clonedArgs);
      const passed = valuesEqual(actual, tc.expected, compareMode);
      return {
        id: tc.id,
        label: tc.label,
        passed,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: formatValue(actual),
        isHidden: tc.isHidden,
        runtimeMs: Math.round((performance.now() - t0) * 100) / 100,
      };
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      return {
        id: tc.id,
        label: tc.label,
        passed: false,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: 'Runtime Error',
        error: `${e.name}: ${e.message}`,
        isHidden: tc.isHidden,
        runtimeMs: Math.round((performance.now() - t0) * 100) / 100,
      };
    }
  });

  const passedCount = results.filter((r) => r.passed).length;
  return {
    ok: passedCount === testCases.length,
    results,
    logs,
    runtimeMs: Math.round((performance.now() - startTotal) * 100) / 100,
    passedCount,
    totalCount: testCases.length,
  };
}

const WORKER_SOURCE = `
self.onmessage = function(e) {
  const { code, functionName, argOrder, testCases, compareMode } = e.data;
  const logs = [];
  const startTotal = performance.now();

  const fmt = (val) => {
    if (val === undefined) return 'undefined';
    if (typeof val === 'number' && Number.isNaN(val)) return 'NaN';
    if (val === Infinity) return 'Infinity';
    if (val === -Infinity) return '-Infinity';
    try { return JSON.stringify(val); } catch { return String(val); }
  };

  const equal = (actual, expected) => {
    if (compareMode === 'number-float' && typeof actual === 'number' && typeof expected === 'number') {
      return Math.abs(actual - expected) < 1e-5;
    }
    if (compareMode === 'unordered-array' && Array.isArray(actual) && Array.isArray(expected)) {
      const a = [...actual].sort((x, y) => Number(x) - Number(y));
      const b = [...expected].sort((x, y) => Number(x) - Number(y));
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return JSON.stringify(actual) === JSON.stringify(expected);
  };

  const safeConsole = {
    log: (...args) => { if (logs.length < 60) logs.push(args.map(fmt).join(' ')); },
    warn: (...args) => { if (logs.length < 60) logs.push('[warn] ' + args.map(fmt).join(' ')); },
    error: (...args) => { if (logs.length < 60) logs.push('[error] ' + args.map(fmt).join(' ')); },
  };

  let userFn;
  try {
    const factory = new Function(
      'console',
      '"use strict";\\n' + code + '\\nif (typeof ' + functionName + ' !== "function") { throw new ReferenceError("Function \\"" + ' + JSON.stringify(functionName) + ' + "\\" is not defined. Please keep the starter signature."); }\\nreturn ' + functionName + ';'
    );
    userFn = factory(safeConsole);
  } catch (err) {
    self.postMessage({
      ok: false,
      results: [],
      logs,
      runtimeMs: Math.round((performance.now() - startTotal) * 100) / 100,
      syntaxError: (err && err.name ? err.name : 'Error') + ': ' + (err && err.message ? err.message : String(err)),
      stackTrace: err && err.stack ? String(err.stack) : undefined,
      passedCount: 0,
      totalCount: testCases.length,
    });
    return;
  }

  const results = testCases.map((tc) => {
    const t0 = performance.now();
    try {
      const args = argOrder.map((k) => JSON.parse(JSON.stringify(tc.input[k])));
      const actual = userFn(...args);
      const passed = equal(actual, tc.expected);
      return {
        id: tc.id,
        label: tc.label,
        passed,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: fmt(actual),
        isHidden: tc.isHidden,
        runtimeMs: Math.round((performance.now() - t0) * 100) / 100,
      };
    } catch (err) {
      return {
        id: tc.id,
        label: tc.label,
        passed: false,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: 'Runtime Error',
        error: (err && err.name ? err.name : 'Error') + ': ' + (err && err.message ? err.message : String(err)),
        isHidden: tc.isHidden,
        runtimeMs: Math.round((performance.now() - t0) * 100) / 100,
      };
    }
  });

  const passedCount = results.filter((r) => r.passed).length;
  self.postMessage({
    ok: passedCount === testCases.length,
    results,
    logs,
    runtimeMs: Math.round((performance.now() - startTotal) * 100) / 100,
    passedCount,
    totalCount: testCases.length,
  });
};
`;

/**
 * Runs untrusted user JavaScript inside an isolated Web Worker with a hard timeout
 * so infinite loops never freeze the browser tab.
 */
export function runCodeInWorker(
  code: string,
  functionName: string,
  argOrder: string[],
  testCases: TestCase[],
  compareMode: 'exact' | 'unordered-array' | 'number-float' = 'exact',
  timeoutMs = 1500,
): Promise<RunResult> {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
    return Promise.resolve(evaluateJavaScriptTests(code, functionName, argOrder, testCases, compareMode));
  }

  return new Promise((resolve) => {
    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        timedOut: true,
        results: [],
        logs: [],
        runtimeMs: timeoutMs,
        syntaxError: `Time Limit Exceeded (${timeoutMs}ms). Check for an infinite loop (e.g., binary search lo = mid or missing pointer increment).`,
        passedCount: 0,
        totalCount: testCases.length,
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<RunResult>) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(event.data);
    };

    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        ok: false,
        results: [],
        logs: [],
        runtimeMs: 0,
        syntaxError: event.message || 'Execution error in worker.',
        passedCount: 0,
        totalCount: testCases.length,
      });
    };

    worker.postMessage({ code, functionName, argOrder, testCases, compareMode });
  });
}

/**
 * Runs a free-form JavaScript snippet in the Debugging Lab (no test harness required).
 */
export function runFreeformSnippet(code: string, timeoutMs = 1500): Promise<{ logs: string[]; error?: string; runtimeMs: number }> {
  const source = `
    self.onmessage = function(e) {
      const logs = [];
      const start = performance.now();
      const fmt = (v) => {
        if (v === undefined) return 'undefined';
        try { return typeof v === 'string' ? v : JSON.stringify(v); } catch { return String(v); }
      };
      const safeConsole = {
        log: (...args) => { if (logs.length < 100) logs.push(args.map(fmt).join(' ')); },
        warn: (...args) => { if (logs.length < 100) logs.push('[warn] ' + args.map(fmt).join(' ')); },
        error: (...args) => { if (logs.length < 100) logs.push('[error] ' + args.map(fmt).join(' ')); },
      };
      try {
        const fn = new Function('console', '"use strict";\\n' + e.data.code);
        fn(safeConsole);
        self.postMessage({ logs, runtimeMs: Math.round((performance.now() - start) * 100) / 100 });
      } catch (err) {
        self.postMessage({
          logs,
          error: (err && err.name ? err.name : 'Error') + ': ' + (err && err.message ? err.message : String(err)),
          runtimeMs: Math.round((performance.now() - start) * 100) / 100,
        });
      }
    };
  `;

  return new Promise((resolve) => {
    const blob = new Blob([source], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        logs: [],
        error: `Time Limit Exceeded (${timeoutMs}ms) — probable infinite loop.`,
        runtimeMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(event.data);
    };

    worker.postMessage({ code });
  });
}
