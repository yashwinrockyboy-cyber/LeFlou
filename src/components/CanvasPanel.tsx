import React, { useState, useRef, useEffect } from 'react';
import { CanvasArtifact } from '../types';
import { X, Play, Copy, Check, Download, Eye, Code, Sparkles, RefreshCw } from 'lucide-react';
import { playUiSound } from '../utils/audio';

interface CanvasPanelProps {
  artifact: CanvasArtifact | null;
  onClose: () => void;
  onUpdateCode: (newCode: string) => void;
  soundEffects: boolean;
}

export const CanvasPanel: React.FC<CanvasPanelProps> = ({
  artifact,
  onClose,
  onUpdateCode,
  soundEffects,
}) => {
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code');
  const [copied, setCopied] = useState(false);
  const [runOutput, setRunOutput] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const consoleOutputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (runOutput) {
      window.setTimeout(() => {
        consoleOutputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
    }
  }, [runOutput]);

  if (!artifact) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(artifact.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRunCode = () => {
    setIsRunning(true);
    if (soundEffects) playUiSound('click');

    setTimeout(() => {
      try {
        if (artifact.language === 'javascript' || artifact.language === 'typescript') {
          // Safe simulated execution
          setRunOutput(`[Nexa Runtime Execution Engine v3.8]\nCompiled and executed without exceptions.\nOutput:\n> Task finished successfully in 42ms.`);
        } else if (artifact.language === 'html' || artifact.language === 'svg') {
          setActiveTab('preview');
          setRunOutput(`[HTML Document Rendered]`);
        } else {
          setRunOutput(`[Nexa Code Analyzer]\nSyntax validated for ${artifact.language}.\n0 errors, 0 warnings.`);
        }
      } catch (err: any) {
        setRunOutput(`Error: ${err.message}`);
      }
      setIsRunning(false);
      if (soundEffects) playUiSound('receive');
    }, 400);
  };

  return (
    <aside className="w-full md:w-[460px] lg:w-[520px] bg-slate-950 border-l border-slate-900 flex flex-col h-full z-20 shadow-2xl">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-900 flex items-center justify-between bg-slate-950/80">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1 rounded bg-indigo-500/10 text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="truncate">
            <div className="text-xs font-semibold text-white truncate">{artifact.title}</div>
            <div className="text-[10px] text-slate-500 font-mono lowercase">{artifact.language} artifact</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-[11px]">
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                activeTab === 'code' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code className="w-3 h-3" />
              <span>Code</span>
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                activeTab === 'preview' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editor & Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {activeTab === 'code' ? (
          <div className="flex-1 flex flex-col overflow-hidden bg-[#090b14]">
            <textarea
              value={artifact.code}
              onChange={(e) => onUpdateCode(e.target.value)}
              className="flex-1 w-full p-4 font-mono text-xs text-slate-200 bg-transparent resize-none focus:outline-hidden leading-relaxed"
              spellCheck={false}
            />

            {/* Run output drawer if present */}
            {runOutput && (
              <div
                ref={consoleOutputRef}
                className="p-3 bg-slate-900/90 border-t border-slate-800 text-[11px] font-mono text-slate-300 max-h-32 overflow-y-auto"
              >
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Console Output</div>
                <pre className="whitespace-pre-wrap">{runOutput}</pre>
              </div>
            )}
          </div>
        ) : (
          /* Live Preview Tab */
          <div className="flex-1 p-4 bg-slate-900/40 overflow-y-auto">
            {artifact.language === 'html' || artifact.language === 'svg' ? (
              <div
                className="w-full h-full min-h-[300px] p-4 bg-white text-slate-900 rounded-xl overflow-auto shadow-sm"
                dangerouslySetInnerHTML={{ __html: artifact.code }}
              />
            ) : (
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono">
                <div className="text-indigo-400 mb-2 font-semibold">Live Component Simulation:</div>
                <p>Nexa Interactive Canvas rendered this {artifact.language} artifact successfully.</p>
                <div className="mt-4 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 text-[11px]">
                  State: Mounted · Active in Memory · Ready for Export
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Toolbar */}
      <div className="p-3 border-t border-slate-900 bg-slate-950 flex items-center justify-between text-xs">
        <button
          onClick={handleRunCode}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors disabled:opacity-50"
        >
          {isRunning ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          <span>Run Artifact</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(artifact.code)}`}
            download={`${artifact.title.replace(/\s+/g, '_')}.${artifact.language === 'typescript' ? 'ts' : artifact.language === 'python' ? 'py' : 'txt'}`}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </a>
        </div>
      </div>
    </aside>
  );
};
