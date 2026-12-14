import React from 'react';
import { AppSettings, UserProfile } from '../types';
import { X, Volume2, Sparkles, Check, Globe, Brain, User, ShieldCheck } from 'lucide-react';
import { NexaLogo } from './NexaLogo';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
}

const VOICES = [
  { id: 'Kore', label: 'Kore (Balanced)', tone: 'Clear, modern, and articulate' },
  { id: 'Zephyr', label: 'Zephyr (Soft)', tone: 'Calm, gentle, and reflective' },
  { id: 'Fenrir', label: 'Fenrir (Deep)', tone: 'Resonant, authoritative, and steady' },
  { id: 'Puck', label: 'Puck (Dynamic)', tone: 'Energetic, expressive, and bright' },
  { id: 'Charon', label: 'Charon (Formal)', tone: 'Measured, serious, and precise' },
];

const SPEEDS = [0.75, 1.0, 1.25, 1.5, 2.0];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  currentUser,
  onOpenAuth,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <NexaLogo size="sm" />
            <h3 className="text-sm font-bold text-white tracking-tight">LE FLOU Settings</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 overflow-y-auto space-y-6 text-xs">
          {/* Active Account Strip */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2.5">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full border border-indigo-500/50 bg-slate-950 object-cover"
              />
              <div>
                <div className="font-semibold text-white">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400">{currentUser.email}</div>
              </div>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium text-indigo-400 hover:text-white bg-indigo-600/20 hover:bg-indigo-600/30 transition-colors"
            >
              Manage
            </button>
          </div>

          {/* Custom Domain leflouai.com Card */}
          <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-800/40 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold text-cyan-200">Custom Domain: leflouai.com</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Active &amp; Connected</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Official custom domain: <strong className="text-white font-mono">leflouai.com</strong> (Canonical: <span className="text-cyan-300 font-mono">https://leflouai.com</span>). Secure TLS 1.3 active.
            </p>
          </div>

          {/* 2026 Knowledge & Founders Verification */}
          <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-800/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-indigo-200">Arkeon Studios Leadership &amp; 2026 Facts</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                2026 Grounded
              </span>
            </div>
            <div className="text-[11px] text-slate-300 space-y-1">
              <div className="flex items-start gap-1.5">
                <span className="text-indigo-400 shrink-0">•</span>
                <span><strong>Founder</strong>: Faaris Hamdan · <strong>CEO</strong>: Yashwin Muthukrishnan · <strong>MD</strong>: Mithran Prabakaran</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="text-indigo-400 shrink-0">•</span>
                <span><strong>CM of Tamil Nadu (2026)</strong>: Vijay (Thalapathy Vijay — TVK)</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="text-indigo-400 shrink-0">•</span>
                <span><strong>2026 FIFA World Cup</strong>: Spain crowned champions</span>
              </div>
            </div>
          </div>

          {/* ChatGPT / Gemini Flagship Toggles */}
          <div className="space-y-3">
            <label className="font-semibold text-slate-200 block">Intelligence Engines</label>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/80">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-indigo-400" />
                <div>
                  <div className="font-medium text-slate-200">Extended Deep Thinking</div>
                  <div className="text-[10px] text-slate-400">Show step-by-step reasoning tree</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.deepThinkingEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, deepThinkingEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/80">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <div>
                  <div className="font-medium text-slate-200">Live Web Grounding Citations</div>
                  <div className="text-[10px] text-slate-400">Attach source references to answers</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.webGroundingEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, webGroundingEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* TTS Voice Persona */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-200 block">Voice Persona</label>
            <div className="space-y-1.5 pt-1">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => onUpdateSettings({ ...settings, voice: v.id as any })}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all text-left ${
                    settings.voice === v.id
                      ? 'bg-indigo-600/15 border-indigo-500 text-white font-medium'
                      : 'bg-slate-900/50 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{v.label}</div>
                    <div className="text-[10px] text-slate-500">{v.tone}</div>
                  </div>
                  {settings.voice === v.id && (
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Speech Speed */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-200 block">Speech Playback Speed</label>
            <div className="flex items-center gap-1.5">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  onClick={() => onUpdateSettings({ ...settings, speechSpeed: sp })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono transition-colors border ${
                    settings.speechSpeed === sp
                      ? 'bg-indigo-600 text-white border-indigo-500 font-semibold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>

          {/* Reasoning Temperature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-200">Creativity & Temperature</label>
              <span className="font-mono text-indigo-400">{settings.temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={settings.temperature}
              onChange={(e) =>
                onUpdateSettings({ ...settings, temperature: parseFloat(e.target.value) })
              }
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>Precise (0.1)</span>
              <span>Balanced (0.7)</span>
              <span>Creative (1.0)</span>
            </div>
          </div>

          {/* Audio Sounds Toggle */}
          <div className="space-y-3 pt-2 border-t border-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">UI Audio Feedback</div>
                <div className="text-[11px] text-slate-400">Subtle sound effects on actions</div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEffects}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, soundEffects: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">Auto-Speak Incoming Answers</div>
                <div className="text-[11px] text-slate-400">Read aloud text responses automatically</div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSpeakResponse}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, autoSpeakResponse: e.target.checked })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
