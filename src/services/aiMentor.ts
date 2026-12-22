import { GoogleGenAI } from '@google/genai';
import type { DSAProblem, GeminiModel, Language, RunResult } from '../types';
import { analyzeCodeStatically } from './staticAnalyzer';

export interface MentorContext {
  problem?: DSAProblem;
  code?: string;
  language: Language;
  lastRun?: RunResult | null;
  errorInput?: string;
  mode: 'tutor' | 'debug' | 'capgemini' | 'general';
}

export interface MentorStreamResult {
  text: string;
  source: 'gemini' | 'local-mentor';
  interactionId?: string;
  model?: string;
}

const BASE_SYSTEM_INSTRUCTION = `You are AlgoMentor, a senior software engineer, DSA coach, and Capgemini placement exam tutor.
Rules:
- Be concise, structured, and encouraging.
- When guiding on a DSA problem, prefer Socratic progressive hints before giving the full answer unless the user explicitly asks for the complete solution.
- Always state Time and Space Complexity in Big-O notation when discussing solutions.
- When debugging, structure your reply as: **Root Cause**, **Why It Fails (Dry Run)**, **Minimal Fix**, and **Prevention Tip**.
- For Capgemini exam questions, show a crisp line-by-line variable trace table and exam shortcut tip.
- Use clean Markdown with fenced code blocks.`;

function buildContextPrompt(userPrompt: string, ctx: MentorContext): string {
  const parts: string[] = [];
  if (ctx.problem) {
    parts.push(
      `[Active Problem]\nTitle: #${ctx.problem.number} ${ctx.problem.title} (${ctx.problem.difficulty}, ${ctx.problem.topic})\nFunction: ${ctx.problem.functionName}(${ctx.problem.argOrder.join(', ')})`,
    );
  }
  parts.push(`[Language]: ${ctx.language}`);
  if (ctx.code?.trim()) {
    parts.push(`[User Code]\n\`\`\`${ctx.language}\n${ctx.code.slice(0, 4000)}\n\`\`\``);
  }
  if (ctx.errorInput?.trim()) {
    parts.push(`[Error / Failing Case]\n${ctx.errorInput.slice(0, 1200)}`);
  }
  if (ctx.lastRun) {
    if (ctx.lastRun.syntaxError) {
      parts.push(`[Last Test Run Error]\n${ctx.lastRun.syntaxError}`);
    } else {
      const failed = ctx.lastRun.results.find((r) => !r.passed);
      parts.push(
        `[Last Test Run]: ${ctx.lastRun.passedCount}/${ctx.lastRun.totalCount} passed (${ctx.lastRun.runtimeMs}ms)` +
          (failed
            ? `\nFirst failure: ${failed.label} | input=${failed.inputDisplay} | expected=${failed.expectedDisplay} | actual=${failed.actualDisplay}${failed.error ? ` | error=${failed.error}` : ''}`
            : ''),
      );
    }
  }
  parts.push(`[User Question]\n${userPrompt}`);
  return parts.join('\n\n');
}

/**
 * Smart zero-config offline tutor so the platform delivers real, context-aware
 * hints, debugging, complexity, and Capgemini exam coaching even without an API key.
 */
function generateLocalMentorResponse(userPrompt: string, ctx: MentorContext): string {
  const q = userPrompt.toLowerCase();

  // Debug request
  if (ctx.mode === 'debug' || /debug|bug|error|fix|fail|wrong|infinite|loop|why/.test(q)) {
    const code = ctx.code || '';
    const issues = code.trim() ? analyzeCodeStatically(code, ctx.language) : [];
    const lines: string[] = ['### Local Debugger Report'];

    if (ctx.lastRun?.syntaxError) {
      lines.push(`**Root Cause (Runtime/Syntax):** \`${ctx.lastRun.syntaxError}\``);
      lines.push(
        '\n**Checklist to fix:**\n- Keep the starter function name exact.\n- Check matching braces `{}`, parentheses `()`, and return statements.\n- If you hit a Time Limit Exceeded error, verify loop pointers strictly advance (`lo = mid + 1`, `hi = mid - 1`, `i++`).',
      );
    } else if (ctx.lastRun && !ctx.lastRun.ok) {
      const firstFail = ctx.lastRun.results.find((r) => !r.passed);
      if (firstFail) {
        lines.push(
          `**Failing Test:** \`${firstFail.label}\`\n- Input: \`${firstFail.inputDisplay}\`\n- Expected: \`${firstFail.expectedDisplay}\`\n- Got: \`${firstFail.actualDisplay}\`${firstFail.error ? `\n- Error: \`${firstFail.error}\`` : ''}`,
        );
      }
    }

    if (issues.length > 0) {
      lines.push('\n**Static Issues Found:**');
      issues.slice(0, 5).forEach((iss) => {
        const icon = iss.severity === 'error' ? '🔴' : iss.severity === 'warning' ? '🟡' : '🔵';
        lines.push(`- ${icon} **Line ${iss.line}** (\`${iss.rule}\`): ${iss.message}\n  - *Fix:* ${iss.suggestion}`);
      });
    } else if (code.trim()) {
      lines.push(
        '\nNo obvious static syntax/pattern traps detected. Try these high-yield debugging checks:\n- Dry-run the **smallest edge case** (empty input, single element, all negatives, duplicates).\n- Add `console.log()` right inside your main loop to inspect pointer values each iteration.\n- Check whether you mutate state *before* querying it.',
      );
    } else {
      lines.push('\nPaste your code (and optional failing input/error) and click **Analyze**, or ask me about any algorithm!');
    }

    if (ctx.problem) {
      lines.push(`\n**Problem Tip (${ctx.problem.title}):** ${ctx.problem.hints[ctx.problem.hints.length - 1]}`);
    }
    lines.push('\n> 💡 *Add your Gemini API key in **Settings** to unlock live streaming Gemini 4 Hydrogen deep debugging.*');
    return lines.join('\n');
  }

  // Active DSA Problem mentoring
  if (ctx.problem) {
    const p = ctx.problem;
    if (/complex|big.?o|time|space/.test(q)) {
      return `### Complexity Breakdown — ${p.title}\n- **Pattern:** ${p.approach.keyPattern}\n- **Optimal Time Complexity:** \`${p.approach.timeComplexity}\`\n- **Optimal Space Complexity:** \`${p.approach.spaceComplexity}\`\n\n**Brute Force vs Optimal:**\n- Brute Force: ${p.approach.bruteForce}\n- Optimal: ${p.approach.optimal}`;
    }
    if (/edge|corner|trap|test/.test(q)) {
      return `### Edge Cases to Watch — ${p.title}\n- Smallest valid input size from constraints: \`${p.constraints[0]}\`\n- Repeated / duplicate values or all-negative numbers (if numeric)\n- Boundary indices (index \`0\` and index \`n - 1\`)\n- Empty / single-element result check\n\n**Sample Cases:**\n${p.testCases.slice(0, 3).map((t) => `- \`${t.inputDisplay}\` → \`${t.expectedDisplay}\``).join('\n')}`;
    }
    if (/solution|answer|full code|solve|optimal/.test(q)) {
      return `### Optimal Approach — ${p.title}\n**Pattern:** ${p.approach.keyPattern} | Time: \`${p.approach.timeComplexity}\` | Space: \`${p.approach.spaceComplexity}\`\n\n${p.approach.optimal}\n\n\`\`\`${ctx.language}\n${p.solutionCode[ctx.language].trim()}\n\`\`\``;
    }
    if (/hint|stuck|start|approach|help|next/.test(q)) {
      const hintIdx = /2|second|another/.test(q) ? 1 : /3|final|last/.test(q) ? 2 : 0;
      const clampedIdx = Math.min(hintIdx, p.hints.length - 1);
      return `### Hint ${clampedIdx + 1}/${p.hints.length} — ${p.title}\n${p.hints[clampedIdx]}\n\n**Pattern nudge:** *${p.approach.keyPattern}* (Target: \`${p.approach.timeComplexity}\` time, \`${p.approach.spaceComplexity}\` space).\n\nWant the next hint, edge cases, or the full optimal solution? Just ask!`;
    }
    return `### Coach Notes — ${p.title}\n- **Topic:** ${p.topic} (${p.difficulty})\n- **Key Pattern:** ${p.approach.keyPattern}\n- **Starting Hint:** ${p.hints[0]}\n\nTry clicking **Give Hint**, **Debug My Code**, **Edge Cases**, or **Complexity** — or add a Gemini API key in **Settings** for free-form AI conversation.`;
  }

  // Capgemini & general prep
  if (/capgemini|pseudo|exam|placement|interview|round/.test(q)) {
    return `### Capgemini Exam Fast-Track Strategy\n1. **Pseudocode Round (highest ROI):** Practice 4-bit binary conversion for \`^\`, \`&\`, \`|\`, \`<<\`, \`>>\`, short-circuit \`AND/OR\`, and bottom-up recursion tables.\n2. **CS Fundamentals:** Focus on SQL \`GROUP BY / HAVING\`, \`3NF\`, ACID, Coffman deadlock conditions, TCP 3-way handshake, and OOP runtime polymorphism.\n3. **Coding Round:** Master these 6 patterns first:\n   - Hash Map complement lookup (*Two Sum*)\n   - Two Pointers (*Valid Palindrome*, *Move Zeroes*)\n   - Sliding Window (*Best Time to Buy Stock*, *Unique Substring*)\n   - Stack matching (*Valid Parentheses*)\n   - Binary Search (\`lo = mid + 1\`, \`hi = mid - 1\`)\n   - Kadane's & XOR tricks (*Max Subarray*, *Single Number*)\n\nJump into the **Capgemini Hub** tab to launch a timed Mock Test right now!`;
  }

  return `### AlgoMentor (Built-in Tutor Mode)\nI can help you with:\n- **DSA Coaching:** Open any problem in the **DSA Arena** and ask for progressive hints, edge cases, complexity, or full solutions in JS/Python/Java/C++.\n- **Code Debugging:** Paste buggy code in the **Debugging Lab** to get instant static diagnostics and fix suggestions.\n- **Capgemini Prep:** Take timed Pseudocode, CS Fundamentals, and mixed Mock Tests in the **Capgemini Hub**.\n\n> 💡 Want open-ended, streaming AI tutoring? Add your free Gemini API key in **Settings** (stored strictly in your browser's \`localStorage\`) to connect **Gemini 4 Hydrogen**.`;
}

/**
 * Streams a response from the Gemini Interactions API (`@google/genai`) when
 * an API key is configured; otherwise seamlessly falls back to the built-in
 * context-aware Local Mentor.
 */
export async function streamMentorResponse(
  userPrompt: string,
  ctx: MentorContext,
  options: {
    apiKey?: string;
    model?: GeminiModel;
    previousInteractionId?: string;
    onChunk: (partialText: string) => void;
  },
): Promise<MentorStreamResult> {
  const apiKey = options.apiKey?.trim();
  const model: GeminiModel = options.model || 'gemini-4-hydrogen';

  if (!apiKey) {
    const fallback = generateLocalMentorResponse(userPrompt, ctx);
    options.onChunk(fallback);
    return { text: fallback, source: 'local-mentor' };
  }

  const ai = new GoogleGenAI({ apiKey });
  const input = buildContextPrompt(userPrompt, ctx);

  let fullText = '';
  let interactionId: string | undefined;

  const stream = await ai.interactions.create({
    model,
    input,
    system_instruction: BASE_SYSTEM_INSTRUCTION,
    previous_interaction_id: options.previousInteractionId,
    stream: true,
  });

  for await (const event of stream) {
    if (event.event_type === 'interaction.created') {
      interactionId = (event as { interaction?: { id?: string } }).interaction?.id;
    } else if (event.event_type === 'step.delta') {
      if (event.delta?.type === 'text' && event.delta.text) {
        fullText += event.delta.text;
        options.onChunk(fullText);
      }
    }
  }

  if (!fullText.trim()) {
    fullText = 'I received an empty response. Please try rephrasing your question.';
    options.onChunk(fullText);
  }

  return {
    text: fullText,
    source: 'gemini',
    interactionId,
    model,
  };
}
