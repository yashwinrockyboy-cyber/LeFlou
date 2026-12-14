import React, { useState } from 'react';
import { marked } from 'marked';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  isLight?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isLight = false }) => {
  return (
    <div className={`markdown-body ${isLight ? 'light' : 'dark'} text-sm leading-relaxed overflow-hidden`}>
      <ContentBlock content={content} isLight={isLight} />
    </div>
  );
};

const ContentBlock: React.FC<{ content: string; isLight?: boolean }> = ({ content, isLight = false }) => {
  // Split content by code blocks ```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore.trim()) {
      const html = marked.parse(textBefore, { async: false, breaks: true }) as string;
      parts.push(
        <div
          key={`text-${lastIndex}`}
          dangerouslySetInnerHTML={{ __html: html }}
          className="prose-container"
        />
      );
    }

    const language = match[1] || 'code';
    const code = match[2];
    parts.push(
      <CodeSnippet key={`code-${match.index}`} language={language} code={code} isLight={isLight} />
    );

    lastIndex = match.index + match[0].length;
  }

  const remainingText = content.substring(lastIndex);
  if (remainingText.trim() || parts.length === 0) {
    const html = marked.parse(remainingText || '', { async: false, breaks: true }) as string;
    parts.push(
      <div
        key={`text-${lastIndex}`}
        dangerouslySetInnerHTML={{ __html: html }}
        className="prose-container"
      />
    );
  }

  return <>{parts}</>;
};

const CodeSnippet: React.FC<{ language: string; code: string; isLight?: boolean }> = ({ language, code, isLight = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className={`my-3 rounded-xl overflow-hidden border shadow-md ${
      isLight ? 'border-slate-300 bg-slate-950 text-white' : 'border-slate-800 bg-slate-950/80 text-slate-200'
    }`}>
      <div className={`flex items-center justify-between px-3.5 py-1.5 border-b text-xs ${
        isLight ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-900/90 border-slate-800 text-slate-400'
      }`}>
        <span className="font-mono text-slate-300 lowercase">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors px-2 py-0.5 rounded hover:bg-slate-800 cursor-pointer"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 text-[11px] font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span className="text-[11px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed scrollbar-thin">
        <code>{code}</code>
      </pre>
    </div>
  );
};
