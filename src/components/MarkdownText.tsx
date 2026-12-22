import { Fragment, type ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  // Tokenize inline code, bold, italic safely as React nodes (never dangerouslySetInnerHTML)
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-300 border border-slate-700/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="italic text-slate-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function MarkdownText({ content, className = '' }: { content: string; className?: string }) {
  // Split fenced code blocks first
  const segments = content.split(/(```[\w+-]*\n[\s\S]*?```)/g);

  return (
    <div className={`space-y-2.5 text-sm leading-relaxed text-slate-300 ${className}`}>
      {segments.map((seg, segIdx) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const firstNewline = seg.indexOf('\n');
          const lang = seg.slice(3, firstNewline).trim();
          const code = seg.slice(firstNewline + 1, -3).replace(/\n$/, '');
          return (
            <div key={segIdx} className="overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950">
              {lang && (
                <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  <span>{lang}</span>
                </div>
              )}
              <pre className="overflow-x-auto p-3 font-mono text-xs leading-5 text-slate-200">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        const lines = seg.split('\n');
        const blocks: ReactNode[] = [];
        let listBuffer: string[] = [];

        const flushList = (key: string) => {
          if (listBuffer.length === 0) return;
          blocks.push(
            <ul key={key} className="list-disc space-y-1 pl-5 text-slate-300">
              {listBuffer.map((item, li) => (
                <li key={li}>{renderInline(item)}</li>
              ))}
            </ul>,
          );
          listBuffer = [];
        };

        lines.forEach((rawLine, li) => {
          const line = rawLine.trim();
          if (!line) {
            flushList(`ul-${segIdx}-${li}`);
            return;
          }
          if (line.startsWith('### ')) {
            flushList(`ul-${segIdx}-${li}`);
            blocks.push(
              <h4 key={`h-${li}`} className="pt-1 text-sm font-semibold text-white">
                {renderInline(line.slice(4))}
              </h4>,
            );
          } else if (line.startsWith('## ')) {
            flushList(`ul-${segIdx}-${li}`);
            blocks.push(
              <h3 key={`h2-${li}`} className="pt-1 text-base font-semibold text-white">
                {renderInline(line.slice(3))}
              </h3>,
            );
          } else if (line.startsWith('> ')) {
            flushList(`ul-${segIdx}-${li}`);
            blocks.push(
              <blockquote
                key={`bq-${li}`}
                className="rounded-r-md border-l-2 border-indigo-500 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-200"
              >
                {renderInline(line.slice(2))}
              </blockquote>,
            );
          } else if (/^[-*]\s+/.test(line)) {
            listBuffer.push(line.replace(/^[-*]\s+/, ''));
          } else if (/^\d+\.\s+/.test(line)) {
            listBuffer.push(line.replace(/^\d+\.\s+/, ''));
          } else {
            flushList(`ul-${segIdx}-${li}`);
            blocks.push(<p key={`p-${li}`}>{renderInline(line)}</p>);
          }
        });
        flushList(`ul-end-${segIdx}`);

        return <div key={segIdx} className="space-y-2">{blocks}</div>;
      })}
    </div>
  );
}
