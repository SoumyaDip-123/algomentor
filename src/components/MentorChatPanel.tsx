import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Trash2, User } from 'lucide-react';
import type { ChatMessage } from '../types';
import { streamMentorResponse, type MentorContext } from '../services/aiMentor';
import { useApp } from '../context/AppContext';
import { MarkdownText } from './MarkdownText';

interface MentorChatPanelProps {
  context: MentorContext;
  quickPrompts?: string[];
  welcomeMessage?: string;
  compact?: boolean;
  pendingPrompt?: { text: string; nonce: number } | null;
}

export function MentorChatPanel({
  context,
  quickPrompts = [
    'Give me a hint',
    'Debug my code',
    'Explain time complexity',
    'Show edge cases',
  ],
  welcomeMessage = 'Ask me for progressive hints, bug analysis, complexity tradeoffs, or Capgemini pseudocode traces.',
  compact = false,
  pendingPrompt = null,
}: MentorChatPanelProps) {
  const { settings, setRoute } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: welcomeMessage,
      timestamp: Date.now(),
      source: settings.geminiApiKey ? 'gemini' : 'local-mentor',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastInteractionId, setLastInteractionId] = useState<string | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledNonceRef = useRef<number | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const sendMessage = async (rawText: string) => {
    const prompt = rawText.trim();
    if (!prompt || busy) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };
    const assistantId = `a-${Date.now()}`;
    const placeholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
      source: settings.geminiApiKey ? 'gemini' : 'local-mentor',
    };

    setMessages((prev) => [...prev, userMsg, placeholder]);
    setInput('');
    setBusy(true);

    try {
      const result = await streamMentorResponse(prompt, context, {
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        previousInteractionId: lastInteractionId,
        onChunk: (partial) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: partial } : m)),
          );
        },
      });
      if (result.interactionId) {
        setLastInteractionId(result.interactionId);
      }
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: result.text,
                isStreaming: false,
                source: result.source,
                model: result.model,
              }
            : m,
        ),
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      setError(msg);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                isStreaming: false,
                content: `**Connection Error:** ${msg}\n\nCheck your Gemini API key in **Settings**, or clear the key to use the built-in offline Mentor mode.`,
              }
            : m,
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.nonce !== handledNonceRef.current) {
      handledNonceRef.current = pendingPrompt.nonce;
      void sendMessage(pendingPrompt.text);
    }
  });

  const handleClear = () => {
    setLastInteractionId(undefined);
    setError(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: welcomeMessage,
        timestamp: Date.now(),
        source: settings.geminiApiKey ? 'gemini' : 'local-mentor',
      },
    ]);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-900/60">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">AI Mentor</p>
            <button
              onClick={() => setRoute('settings')}
              className="truncate text-[10px] font-medium text-slate-400 hover:text-indigo-300 transition-colors"
            >
              {settings.geminiApiKey ? `Live · ${settings.geminiModel}` : 'Offline Mentor · Add API Key'}
            </button>
          </div>
        </div>
        <button
          onClick={handleClear}
          title="Clear conversation"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 text-indigo-400 border border-slate-700">
                <Bot className="h-3.5 w-3.5" />
              </div>
            )}
            <div
              className={`max-w-[88%] rounded-xl px-3 py-2.5 text-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-800 bg-slate-950/90 text-slate-200'
              }`}
            >
              {msg.role === 'user' ? (
                <p className="whitespace-pre-wrap text-[13px] leading-relaxed">{msg.content}</p>
              ) : msg.content ? (
                <MarkdownText content={msg.content} className="text-[13px]" />
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
                  Thinking...
                </span>
              )}
              {msg.role === 'assistant' && !msg.isStreaming && msg.id !== 'welcome' && (
                <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-500">
                  <span>{msg.source === 'gemini' ? `Gemini (${msg.model})` : 'Built-in Mentor'}</span>
                </div>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">
                <User className="h-3.5 w-3.5" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 border-t border-slate-800/80 px-3 pt-2.5">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            disabled={busy}
            onClick={() => void sendMessage(qp)}
            className="rounded-full border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-indigo-500/60 hover:bg-indigo-500/15 hover:text-indigo-200 disabled:opacity-50 transition-colors"
          >
            {qp}
          </button>
        ))}
      </div>

      {error && (
        <p className="px-3 pt-1.5 text-[11px] text-rose-400">{error}</p>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className={`flex items-end gap-2 p-3 ${compact ? 'pt-2' : 'pt-2.5'}`}
      >
        <textarea
          rows={compact ? 1 : 2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendMessage(input);
            }
          }}
          placeholder="Ask for a hint, bug fix, or dry run..."
          className="flex-1 resize-none rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[13px] text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          title="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
