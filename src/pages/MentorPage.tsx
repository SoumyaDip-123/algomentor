import { useState } from 'react';
import { MentorChatPanel } from '../components/MentorChatPanel';
import { useApp } from '../context/AppContext';

export function MentorPage() {
  const { settings } = useApp();
  const [mode, setMode] = useState<'general' | 'tutor' | 'debug' | 'capgemini'>('capgemini');

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] lg:h-screen max-w-5xl flex-col p-4 sm:p-6 gap-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">AI DSA & Capgemini Mentor</h1>
          <p className="text-xs text-slate-400">
            {settings.geminiApiKey
              ? `Connected live to ${settings.geminiModel} via the Gemini Interactions API.`
              : 'Running in built-in Offline Mentor mode — add a Gemini API key in Settings for live open-ended chat.'}
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          {([
            ['capgemini', 'Capgemini Coach'],
            ['tutor', 'DSA Tutor'],
            ['debug', 'Debug Helper'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden rounded-2xl border border-slate-800">
        <MentorChatPanel
          context={{
            language: settings.defaultLanguage,
            mode,
          }}
          quickPrompts={[
            'Give me a 7-day Capgemini study plan',
            'Explain XOR tricks for pseudocode',
            'When should I use Sliding Window vs DP?',
            'Top 5 SQL questions asked in placements',
          ]}
          welcomeMessage="Hi! I'm **AlgoMentor**. Ask me anything about DSA patterns, debugging errors, time complexity, SQL/OS/CN/OOPs, or Capgemini exam strategy."
        />
      </div>
    </div>
  );
}
