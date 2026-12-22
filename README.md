# AlgoMentor — AI-Assisted DSA Studio, Debugging Lab & Capgemini Exam Prep

[![CI](https://github.com/SoumyaDip-123/algomentor/actions/workflows/ci.yml/badge.svg)](https://github.com/SoumyaDip-123/algomentor/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/SoumyaDip-123/algomentor/actions/workflows/deploy.yml/badge.svg)](https://github.com/SoumyaDip-123/algomentor/actions/workflows/deploy.yml)

**Live Demo:** [https://soumyadip-123.github.io/algomentor/](https://soumyadip-123.github.io/algomentor/)

A modern, full-featured placement preparation platform designed for students and engineers preparing for **DSA coding interviews**, **interactive code debugging**, and the **Capgemini recruitment exam**.

---

## Key Features

### 1. DSA Coding Arena
- **16 curated high-yield DSA & Capgemini problems** across Arrays, Strings, Hash Maps, Two Pointers, Sliding Window, Binary Search, Stack, Dynamic Programming, Sorting/Greedy, and Bit Manipulation.
- **Bundled CodeMirror 6 editor** supporting JavaScript, Python, Java, and C++ syntax highlighting (zero external CDN dependency).
- **Isolated Web Worker execution engine** for JavaScript with a **1.5s timeout guard** to safely catch infinite loops without freezing the browser.
- Progressive hints, editorial complexity breakdown, auto-saved personal notes, and bookmarking.

### 2. Interactive Debugging Lab
- **6 Bug-Hunt Challenges**: Diagnose and fix classic bugs (Binary Search infinite loop, Two Sum self-reuse, Kadane's all-negative bug, Sliding Window backtrack, Unclosed brackets, JS lexicographic `.sort()`).
- **Freeform Code Debugger**: Paste buggy code in JS/Python/Java/C++ with an optional error message or failing test case for instant **static diagnostics** + **AI Root-Cause Analysis**.
- Deterministic static analyzer catches off-by-one loop bounds, assignment inside `if`, binary search mid overflow, mutable Python defaults, unbalanced braces, and missing returns.

### 3. Capgemini Exam Prep Hub
- **Pseudocode Tracer Drill (15 questions)**: Bitwise ops (`^`, `&`, `<<`, `>>`), recursion, arrays, nested loops, short-circuit logic — complete with step-by-step variable trace explanations.
- **CS Fundamentals Bank (15 questions)**: DBMS/SQL, OS, Computer Networks, OOPs, and DSA Complexity.
- **Aptitude & Number Logic Drills (6 questions)** + **Full Timed Mock Exam Simulator** with question navigator palette, review flags, live countdown timer, and post-test breakdown.
- **5-Round Capgemini Roadmap** covering technical, communication, game-based aptitude, behavioral (ADEPT), and interview strategy.

### 4. Dual-Mode AI Mentor Chatbot
- **Zero-config Offline Mentor**: Works immediately out of the box with context-aware Socratic hints, static debugging reports, complexity notes, and Capgemini exam strategy.
- **Live Gemini API Mode (Optional)**: Connect your own Gemini API key in **Settings** (stored strictly in your browser's `localStorage` — never sent to a third-party server or committed to Git) to stream responses from **`gemini-4-hydrogen`**, **`gemini-4-neon`**, or **`gemini-3.5-flash-lite`** via the official `@google/genai` Interactions API.

---

## Architecture

```
src/
├── components/      # Sidebar, CodeMirror panel, Safe Markdown renderer, AI Mentor chat
├── context/         # Persistent AppContext (progress, drafts, quiz history, settings)
├── data/            # Curated DSA problems, Debug challenges, Capgemini quiz banks
├── pages/           # Dashboard, DSA Arena, Debugging Lab, Capgemini Hub, Mentor, Settings
├── services/        # Web Worker code runner, static bug analyzer, Gemini streaming tutor
├── types/           # Strict TypeScript domain models
└── utils/           # localStorage helpers, streak & countdown calculators
```

## Local Development

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck    # Strict TypeScript check
npm test             # Vitest suite validating all problem solutions, bugs, analyzer & quizzes
npm run build        # Production Vite bundle
```

## Tech Stack
- **React 19** + **TypeScript (Strict Mode)** + **Vite 6** + **Tailwind CSS v4**
- **CodeMirror 6** (`@uiw/react-codemirror`)
- **Google GenAI SDK** (`@google/genai` Interactions API)
- **Vitest** + **GitHub Actions CI/CD** + **GitHub Pages**

---

Built by [SOUMYADIP GHOSH](https://github.com/SoumyaDip-123).
