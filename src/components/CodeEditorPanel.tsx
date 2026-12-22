import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { useMemo } from 'react';
import type { Language } from '../types';

interface CodeEditorPanelProps {
  value: string;
  onChange: (value: string) => void;
  language: Language;
  readOnly?: boolean;
  minHeight?: string;
}

export function CodeEditorPanel({
  value,
  onChange,
  language,
  readOnly = false,
  minHeight = '280px',
}: CodeEditorPanelProps) {
  const extensions = useMemo(() => {
    switch (language) {
      case 'python':
        return [python()];
      case 'java':
        return [java()];
      case 'cpp':
        return [cpp()];
      case 'javascript':
      default:
        return [javascript({ jsx: false })];
    }
  }, [language]);

  return (
    <div
      className="h-full w-full overflow-hidden bg-[#282c34]"
      style={{ minHeight }}
    >
      <CodeMirror
        value={value}
        height="100%"
        theme={oneDark}
        extensions={extensions}
        onChange={onChange}
        readOnly={readOnly}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          indentOnInput: true,
          tabSize: language === 'python' ? 4 : 2,
        }}
        className="h-full"
      />
    </div>
  );
}
