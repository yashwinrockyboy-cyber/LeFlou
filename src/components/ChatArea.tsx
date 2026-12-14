import React, { useState, useRef, useEffect } from 'react';
import {
  Message,
  ChatSession,
  AppSettings,
  CanvasArtifact,
  WebCitation,
  UserProfile,
  ViewTab,
  PresentationDeck,
  SlideItem,
  GeneratedLogoItem,
} from '../types';
import {
  Send,
  Paperclip,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RefreshCw,
  Download,
  Maximize2,
  Trash2,
  FileText,
  Sparkles,
  Code,
  Image as ImageIcon,
  Compass,
  Brain,
  Globe,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  FileCode,
  Edit2,
  Wand2,
  Music,
  Video,
  Plus,
  PlusCircle,
  Square,
  Loader2,
  SlidersHorizontal,
  Upload,
  LayoutTemplate,
  Languages,
  Shapes,
  X,
  Save,
  Palette,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Microscope,
  AudioLines,
  MessageSquareDashed,
  Bot,
  ArrowRight,
  ArrowDown,
  Bell,
} from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { NexaLogo } from './NexaLogo';
import { playUiSound, speakText, stopSpeech } from '../utils/audio';
import { downloadDeckAsPptx } from '../utils/deckParser';
import {
  downloadAsCsvSpreadsheet,
  downloadAsCleanMarkdown,
  downloadTextAsPptxDeck,
} from '../utils/smartRouting';

interface ChatAreaProps {
  session: ChatSession | null;
  onSendMessage: (
    text: string,
    images?: string[],
    audio?: string,
    isVoice?: boolean,
    files?: { name: string; size: string; type: string; content?: string; data?: string }[],
    answerMode?: 'large' | 'small',
    videos?: { url: string; name: string; size: string; duration?: number }[],
    audioFiles?: { url: string; name: string; size: string }[],
    webSearch?: boolean,
    options?: {
      deepResearch?: boolean;
      thinkMode?: boolean;
      studyMode?: boolean;
      personaPrompt?: string;
    }
  ) => Promise<void>;
  onClearSession: () => void;
  onRegenerate: () => void;
  onEditMessage?: (messageId: string, updatedText: string) => Promise<void>;
  onOpenImageModal: (url: string, prompt: string) => void;
  onOpenVoiceMode: () => void;
  onOpenImageStudio: (initialPrompt?: string) => void;
  onOpenCanvas: (artifact: CanvasArtifact) => void;
  onDeleteGeneratedImage?: (messageId: string) => void;
  onStopGeneration?: () => void;
  settings: AppSettings;
  isLoading: boolean;
  guestChatCount?: number;
  isGuest?: boolean;
  onOpenAuth?: () => void;
  currentUser?: UserProfile;
  workspaceMode?: 'chat' | 'work';
  onChangeWorkspaceMode?: (mode: 'chat' | 'work') => void;
  modelMode?: 'ultra-think' | 'flash' | 'creative';
  onChangeModelMode?: (mode: 'ultra-think' | 'flash' | 'creative') => void;
  isTemporaryChat?: boolean;
  onToggleTemporaryChat?: () => void;
  onToggleThemeMode?: () => void;
  onToggleSidebar?: () => void;
  onSelectTab?: (tab: ViewTab) => void;
  onUpdateMessage?: (messageId: string, updatedFields: Partial<Message>) => void;
  activeSpaceName?: string;
  activeMemoryCount?: number;
  onOpenAskDrawer?: (tab: 'spaces' | 'memory' | 'reminders') => void;
  onQuickSaveReminder?: (promptText: string) => void;
  isSubscribed?: boolean;
  freeChatLimit?: number;
  onOpenSubscription?: () => void;
  chatRolloverNotice?: string | null;
  onDismissRolloverNotice?: () => void;
  isFreeTimeLocked?: boolean;
  freeTimeReason?: string;
  onTriggerFreeTimeNotice?: (areaName: string) => void;
}

export type ActiveChatTool =
  | 'none'
  | 'translator'
  | 'image'
  | 'deep-research'
  | 'reason'
  | 'study'
  | 'canvas';

interface GemPersona {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  prompt: string;
}

const GEM_PERSONAS: GemPersona[] = [
  {
    id: 'default',
    name: 'LE FLOU Default',
    emoji: '✨',
    desc: 'All-purpose ChatGPT + Gemini intelligence',
    prompt: '',
  },
  {
    id: 'coder',
    name: 'Coding Partner',
    emoji: '💻',
    desc: 'Senior architect for clean code & debugging',
    prompt:
      'Act as a Principal Software Engineer. Write clean, modular, production-ready code with clear edge-case handling and concise explanations.',
  },
  {
    id: 'tutor',
    name: 'Study Tutor',
    emoji: '🎓',
    desc: 'Interactive step-by-step teacher & quizzes',
    prompt:
      'Act as an encouraging Socratic Study Tutor. Teach from first principles with intuitive analogies, worked examples, and end with 2 quick practice questions.',
  },
  {
    id: 'writer',
    name: 'Writing Editor',
    emoji: '✍️',
    desc: 'Polished essays, emails, blogs & scripts',
    prompt:
      'Act as a Senior Editorial Writer. Craft crisp, engaging, publication-grade writing with strong hooks, clarity, and natural rhythm.',
  },
  {
    id: 'strategist',
    name: 'Strategy Advisor',
    emoji: '📈',
    desc: 'Business plans, KPIs & executive briefs',
    prompt:
      'Act as a McKinsey-caliber Strategy Advisor. Structure responses with executive summaries, SWOT/ROI frameworks, tables, and concrete action steps.',
  },
  {
    id: 'analyst',
    name: 'Data Analyst',
    emoji: '📊',
    desc: 'Formulas, SQL, metrics & structured insights',
    prompt:
      'Act as a Lead Data Scientist & Analyst. Present quantitative breakdowns, Markdown comparison tables, statistical formulas, and actionable insights.',
  },
];

/**
 * Interactive In-Chat Presentation Deck with Click-to-Edit and PPTX Export
 */
function InChatMessagePresentationDeck({
  deck,
  isLight,
  onUpdateDeck,
  soundEffects,
}: {
  deck: PresentationDeck;
  isLight: boolean;
  onUpdateDeck?: (updated: PresentationDeck) => void;
  soundEffects?: boolean;
}) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editBulletsText, setEditBulletsText] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const activeSlide = deck.slides[currentSlideIndex] || deck.slides[0];

  useEffect(() => {
    if (activeSlide) {
      setEditTitle(activeSlide.title || '');
      setEditSubtitle(activeSlide.subtitle || '');
      const bullets = [
        ...(activeSlide.bullets || []),
        ...(activeSlide.customSentences || []),
        ...(activeSlide.leftColumn?.points || []),
        ...(activeSlide.rightColumn?.points || []),
      ];
      setEditBulletsText(bullets.join('\n'));
    }
  }, [currentSlideIndex, activeSlide]);

  if (!activeSlide) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
      setIsEditing(false);
      if (soundEffects) playUiSound('click');
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentSlideIndex < deck.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
      setIsEditing(false);
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSaveEdit = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updatedBullets = editBulletsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedSlide: SlideItem = {
      ...activeSlide,
      title: editTitle.trim() || activeSlide.title,
      subtitle: editSubtitle.trim() || undefined,
      bullets: updatedBullets.length > 0 ? updatedBullets : undefined,
    };

    const updatedSlides = deck.slides.map((s, idx) =>
      idx === currentSlideIndex ? updatedSlide : s
    );

    const updatedDeck: PresentationDeck = {
      ...deck,
      slides: updatedSlides,
      updatedAt: Date.now(),
    };

    setIsEditing(false);
    if (soundEffects) playUiSound('pop');
    if (onUpdateDeck) {
      onUpdateDeck(updatedDeck);
    }
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsExporting(true);
      if (soundEffects) playUiSound('click');
      await downloadDeckAsPptx(deck);
    } catch (err) {
      console.error('PPTX export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className={`mt-4 rounded-2xl overflow-hidden border shadow-xl transition-all ${
        isLight ? 'bg-slate-900 text-white border-slate-700/80 shadow-slate-300' : 'bg-[#0b0f19] text-white border-slate-800 shadow-2xl'
      }`}
    >
      {/* Top Deck Header Bar */}
      <div className="flex items-center justify-between px-3.5 sm:px-4 py-2.5 bg-black/40 border-b border-white/10 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="font-semibold text-amber-400 flex items-center gap-1">
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>Interactive Slide Deck</span>
          </span>
          <span className="text-[11px] text-slate-400 hidden md:inline">({deck.title})</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              isEditing
                ? 'bg-amber-400 text-black font-semibold'
                : 'bg-white/10 hover:bg-white/20 text-slate-200'
            }`}
            title="Click to edit slide content"
          >
            <Edit2 className="w-3 h-3" />
            <span>{isEditing ? 'Done' : 'Edit Slide'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Download real PowerPoint .pptx file"
          >
            {isExporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
            <span className="hidden sm:inline">Export .PPTX</span>
          </button>
        </div>
      </div>

      {/* Main Slide Canvas (Click anywhere to edit) */}
      <div
        onClick={() => {
          if (!isEditing) setIsEditing(true);
        }}
        className="relative p-5 sm:p-7 min-h-[260px] sm:min-h-[320px] flex flex-col justify-between cursor-pointer group bg-gradient-to-br from-[#0c1222] via-[#0d1527] to-[#070b14]"
      >
        {!isEditing && (
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] text-amber-300 flex items-center gap-1 border border-amber-500/30">
            <Edit2 className="w-3 h-3" />
            <span>Click slide to edit</span>
          </div>
        )}

        {isEditing ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="space-y-3 animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between text-xs text-amber-400 font-semibold mb-1">
              <span>Editing Slide {currentSlideIndex + 1} of {deck.slides.length}</span>
              <span className="text-[10px] text-slate-400">Direct instant slide save</span>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Slide Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-hidden"
                placeholder="Enter slide title..."
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Subtitle / Strategic Sentence</label>
              <input
                type="text"
                value={editSubtitle}
                onChange={(e) => setEditSubtitle(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-slate-300 text-xs focus:border-amber-400 focus:outline-hidden"
                placeholder="Enter subtitle or sentence..."
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Bullet Points & Statements (one per line)</label>
              <textarea
                rows={4}
                value={editBulletsText}
                onChange={(e) => setEditBulletsText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-slate-700 text-slate-200 text-xs font-sans focus:border-amber-400 focus:outline-hidden"
                placeholder="Key bullet points..."
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1 rounded-lg text-xs text-slate-300 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Slide Changes</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">
                  {activeSlide.badge || `0${currentSlideIndex + 1} / SLIDE`}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Slide {currentSlideIndex + 1} / {deck.slides.length}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                {activeSlide.title}
              </h3>

              {activeSlide.subtitle && (
                <p className="mt-2 text-xs sm:text-sm text-slate-400 font-medium leading-relaxed italic border-l-2 border-amber-400/60 pl-3">
                  {activeSlide.subtitle}
                </p>
              )}
            </div>

            <div className="my-4">
              {activeSlide.leftColumn && activeSlide.rightColumn ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-indigo-500/20">
                    <div className="text-xs font-semibold text-indigo-300 mb-2">{activeSlide.leftColumn.title}</div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {activeSlide.leftColumn.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-indigo-400 mt-0.5">•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3.5 rounded-xl bg-black/40 border border-cyan-500/20">
                    <div className="text-xs font-semibold text-cyan-300 mb-2">{activeSlide.rightColumn.title}</div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {activeSlide.rightColumn.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-cyan-400 mt-0.5">•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : activeSlide.metrics && activeSlide.metrics.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {activeSlide.metrics.map((m, i) => (
                    <div key={i} className="p-3 rounded-xl bg-black/40 border border-white/5 text-center">
                      <div className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                        {m.value}
                      </div>
                      <div className="text-xs font-semibold text-slate-200 mt-1">{m.label}</div>
                      {m.subtext && <div className="text-[10px] text-slate-400 mt-0.5">{m.subtext}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="space-y-2 text-xs sm:text-[13px] text-slate-200">
                  {(activeSlide.bullets || activeSlide.customSentences || []).map((bullet, i) => (
                    <li key={i} className="flex items-start gap-2 bg-white/5 p-2.5 rounded-lg border border-white/5">
                      <span className="text-amber-400 mt-0.5 font-bold">›</span>
                      <span className="leading-relaxed">{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
              <span>{activeSlide.presenterNotes ? `💡 Note: ${activeSlide.presenterNotes}` : 'LE FLOU Presentation Deck'}</span>
              <span className="italic text-amber-400/80">Click slide to edit</span>
            </div>
          </>
        )}
      </div>

      {/* Bottom Slide Navigation Bar */}
      <div className="flex items-center justify-between px-3.5 sm:px-4 py-2 bg-black/60 border-t border-white/10 text-xs">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentSlideIndex === 0}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none text-slate-200 flex items-center gap-1 cursor-pointer"
          title="Previous slide"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="flex items-center gap-1.5">
          {deck.slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setCurrentSlideIndex(idx);
                setIsEditing(false);
                if (soundEffects) playUiSound('click');
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentSlideIndex
                  ? 'w-6 bg-amber-400'
                  : 'w-2 bg-slate-700 hover:bg-slate-500'
              }`}
              title={`Jump to slide ${idx + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={currentSlideIndex === deck.slides.length - 1}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none text-slate-200 flex items-center gap-1 cursor-pointer"
          title="Next slide"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Interactive In-Chat Logo Preview with Live Palette and Direct Download
 */
function InChatMessageLogo({
  logo,
  isLight,
  onUpdateLogo,
  soundEffects,
}: {
  logo: GeneratedLogoItem;
  isLight: boolean;
  onUpdateLogo?: (updated: GeneratedLogoItem) => void;
  soundEffects?: boolean;
}) {
  const [brandName, setBrandName] = useState(logo.brandName);
  const [tagline, setTagline] = useState(logo.tagline || 'INNOVATE THE FUTURE');
  const [primaryColor, setPrimaryColor] = useState(logo.primaryColor || '#6366F1');
  const [secondaryColor, setSecondaryColor] = useState(logo.secondaryColor || '#06B6D4');
  const [isEditingText, setIsEditingText] = useState(false);
  const [copied, setCopied] = useState(false);

  const PALETTES = [
    { label: 'Indigo / Cyan', primary: '#6366F1', secondary: '#06B6D4' },
    { label: 'Amber / Gold', primary: '#F59E0B', secondary: '#F43F5E' },
    { label: 'Emerald / Mint', primary: '#10B981', secondary: '#06B6D4' },
    { label: 'Purple / Violet', primary: '#8B5CF6', secondary: '#EC4899' },
    { label: 'Rose / Coral', primary: '#F43F5E', secondary: '#FB923C' },
    { label: 'Monochrome', primary: '#FFFFFF', secondary: '#94A3B8' },
  ];

  const currentSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="100%" height="100%">
  <defs>
    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${primaryColor}" />
      <stop offset="100%" stop-color="${secondaryColor}" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <rect width="400" height="320" rx="36" fill="#0A0D18" />
  <g transform="translate(200, 110)">
    <circle cx="0" cy="0" r="54" stroke="url(#logoGrad)" stroke-width="8" fill="none" opacity="0.8" />
    <path d="M0 -34 L30 18 L-30 18 Z" fill="url(#logoGrad)" filter="url(#glow)" opacity="0.9" />
    <path d="M0 34 L-30 -18 L30 -18 Z" fill="url(#logoGrad)" opacity="0.4" />
    <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
  </g>
  <text x="200" y="215" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800" letter-spacing="4" fill="#FFFFFF" text-anchor="middle">${brandName.toUpperCase()}</text>
  <text x="200" y="245" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" letter-spacing="6" fill="${primaryColor}" text-anchor="middle">${tagline.toUpperCase()}</text>
</svg>`;

  const handlePaletteSelect = (p: string, s: string) => {
    setPrimaryColor(p);
    setSecondaryColor(s);
    if (soundEffects) playUiSound('click');
    if (onUpdateLogo) {
      onUpdateLogo({
        ...logo,
        primaryColor: p,
        secondaryColor: s,
        url: `data:image/svg+xml;utf8,${encodeURIComponent(currentSvg)}`,
      });
    }
  };

  const handleSaveText = () => {
    setIsEditingText(false);
    if (soundEffects) playUiSound('pop');
    if (onUpdateLogo) {
      onUpdateLogo({
        ...logo,
        brandName: brandName.toUpperCase(),
        tagline: tagline.toUpperCase(),
        url: `data:image/svg+xml;utf8,${encodeURIComponent(currentSvg)}`,
      });
    }
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([currentSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brandName.toLowerCase()}_logo.svg`;
    a.click();
    URL.revokeObjectURL(url);
    if (soundEffects) playUiSound('pop');
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 800, 640);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${brandName.toLowerCase()}_logo.png`;
      a.click();
      if (soundEffects) playUiSound('pop');
    };
    img.src = `data:image/svg+xml;utf8,${encodeURIComponent(currentSvg)}`;
  };

  const handleCopySvg = () => {
    navigator.clipboard.writeText(currentSvg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (soundEffects) playUiSound('pop');
  };

  return (
    <div
      className={`mt-4 rounded-2xl overflow-hidden border shadow-xl ${
        isLight ? 'bg-[#FFFDF8] border-[#E5DEC9] text-[#231E18]' : 'bg-[#0b0f19] border-slate-800 text-slate-100'
      }`}
    >
      <div className="flex items-center justify-between px-3.5 sm:px-4 py-2.5 bg-black/30 border-b border-white/10 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
          <span className="font-semibold text-pink-400 flex items-center gap-1">
            <Shapes className="w-3.5 h-3.5" />
            <span>Interactive Vector Logo</span>
          </span>
          <span className="text-[11px] text-slate-400 hidden md:inline">({brandName})</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditingText(!isEditingText)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-200 flex items-center gap-1 cursor-pointer"
            title="Click to edit brand text"
          >
            <Edit2 className="w-3 h-3" />
            <span>{isEditingText ? 'Done' : 'Edit Text'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-pink-600 hover:bg-pink-500 text-white flex items-center gap-1 cursor-pointer"
            title="Download SVG vector"
          >
            <Download className="w-3 h-3" />
            <span>SVG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 cursor-pointer"
            title="Download high-res PNG"
          >
            <Download className="w-3 h-3" />
            <span>PNG</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col items-center justify-center bg-black/40">
        <div
          dangerouslySetInnerHTML={{ __html: currentSvg }}
          className="w-full max-w-sm rounded-xl overflow-hidden shadow-lg border border-white/5"
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Palette className="w-3 h-3" />
            <span>Colors:</span>
          </span>
          {PALETTES.map((pal, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePaletteSelect(pal.primary, pal.secondary)}
              className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold border transition-all cursor-pointer hover:scale-105"
              style={{
                borderColor: primaryColor === pal.primary ? pal.primary : 'rgba(255,255,255,0.15)',
                backgroundColor: primaryColor === pal.primary ? 'rgba(255,255,255,0.1)' : 'transparent',
              }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pal.primary }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pal.secondary }} />
              <span className="text-slate-300">{pal.label}</span>
            </button>
          ))}
        </div>

        {isEditingText && (
          <div className="mt-4 w-full max-w-md p-3 rounded-xl bg-black/60 border border-slate-700 space-y-2">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-mono mb-1">Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-black border border-slate-700 text-white text-xs focus:border-pink-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-mono mb-1">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-black border border-slate-700 text-white text-xs focus:border-pink-500 focus:outline-hidden"
              />
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSaveText}
                className="px-3 py-1 rounded-lg text-xs font-semibold bg-pink-500 text-white hover:bg-pink-400 cursor-pointer"
              >
                Apply Text Changes
              </button>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
          <button
            type="button"
            onClick={handleCopySvg}
            className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'SVG Copied!' : 'Copy SVG'}</span>
          </button>
          <span>•</span>
          <span className="text-[11px] text-slate-500">Scalable Vector Format (SVG)</span>
        </div>
      </div>
    </div>
  );
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  session,
  onSendMessage,
  onClearSession,
  onRegenerate,
  onOpenImageModal,
  onOpenVoiceMode,
  onOpenImageStudio,
  onOpenCanvas,
  onDeleteGeneratedImage,
  onStopGeneration,
  onEditMessage,
  settings,
  isLoading,
  guestChatCount = 0,
  isGuest = false,
  onOpenAuth,
  currentUser,
  workspaceMode = 'chat',
  onChangeWorkspaceMode,
  isTemporaryChat = false,
  onToggleTemporaryChat,
  onSelectTab,
  onUpdateMessage,
  activeSpaceName = 'Personal',
  activeMemoryCount = 0,
  onOpenAskDrawer,
  onQuickSaveReminder,
  isSubscribed = false,
  freeChatLimit = 50,
  onOpenSubscription,
  chatRolloverNotice = null,
  onDismissRolloverNotice,
  isFreeTimeLocked = false,
  freeTimeReason,
  onTriggerFreeTimeNotice,
}) => {
  const draftStorageKey = `leflou_chat_draft_${isTemporaryChat ? 'temp' : session?.id || 'default'}`;

  const [inputText, setInputText] = useState<string>(() => {
    try {
      return localStorage.getItem(draftStorageKey) || '';
    } catch {
      return '';
    }
  });
  const [showQuickStarters, setShowQuickStarters] = useState(false);
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [attachedVideos, setAttachedVideos] = useState<{ url: string; name: string; size: string; duration?: number }[]>([]);
  const [attachedAudioFiles, setAttachedAudioFiles] = useState<{ url: string; name: string; size: string }[]>([]);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [activeTool, setActiveTool] = useState<ActiveChatTool>('none');
  const [activeGemId, setActiveGemId] = useState<string>('default');
  const [translatorTargetLang, setTranslatorTargetLang] = useState<string>('Spanish');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingMessageText, setEditingMessageText] = useState<string>('');
  const [messageFeedback, setMessageFeedback] = useState<Record<string, 'up' | 'down' | null>>({});
  const [attachedFiles, setAttachedFiles] = useState<{
    name: string;
    size: string;
    type: string;
    content?: string;
    data?: string;
  }[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const answerMode: 'large' = 'large';
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [processingFileName, setProcessingFileName] = useState('');
  const [isWebSearchActive, setIsWebSearchActive] = useState(false);

  const activeGem = GEM_PERSONAS.find((g) => g.id === activeGemId) || GEM_PERSONAS[0];

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const dockedAttachMenuRef = useRef<HTMLDivElement>(null);
  const heroToolsMenuRef = useRef<HTMLDivElement>(null);
  const dockedToolsMenuRef = useRef<HTMLDivElement>(null);
  const inputTextRef = useRef(inputText);

  // Restore saved draft when switching chats or reloading
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey) || '';
      setInputText(saved);
      inputTextRef.current = saved;
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        if (saved) {
          textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [draftStorageKey]);

  // Continuously save textarea draft to localStorage so typed text is never lost
  useEffect(() => {
    inputTextRef.current = inputText;
    try {
      if (inputText) {
        localStorage.setItem(draftStorageKey, inputText);
      } else {
        localStorage.removeItem(draftStorageKey);
      }
    } catch {
      // ignore storage errors
    }
  }, [inputText, draftStorageKey]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const displayName =
    currentUser?.name?.split(' ')[0] ||
    (currentUser?.email ? currentUser.email.split('@')[0] : 'DeepAI');

  // Click outside to close attachment menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      const insideHero = attachMenuRef.current && attachMenuRef.current.contains(targetNode);
      const insideDocked = dockedAttachMenuRef.current && dockedAttachMenuRef.current.contains(targetNode);
      if (!insideHero && !insideDocked) {
        setShowAttachMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAttachMenu(false);
    };

    if (showAttachMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showAttachMenu]);

  // Click outside to close AI studio tools menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      const insideHero = heroToolsMenuRef.current && heroToolsMenuRef.current.contains(targetNode);
      const insideDocked = dockedToolsMenuRef.current && dockedToolsMenuRef.current.contains(targetNode);
      if (!insideHero && !insideDocked) {
        setShowToolsMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowToolsMenu(false);
    };

    if (showToolsMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showToolsMenu]);

  const getDynamicPlaceholder = () => {
    if (activeTool === 'translator') return `Enter text or sentences to translate into ${translatorTargetLang}...`;
    if (activeTool === 'image') return 'Describe the image, photo, or visual scene to generate...';
    if (activeTool === 'deep-research') return 'Enter any topic for a cited Deep Research executive report...';
    if (activeTool === 'reason') return 'Ask a complex math, code, or logic problem to reason step-by-step...';
    if (activeTool === 'study') return 'What topic would you like to study and master interactively?';
    if (activeTool === 'canvas') return 'Describe the code, app, essay, or document to draft in Canvas...';
    if (activeGemId !== 'default') return `Message ${activeGem.name}...`;
    if (workspaceMode === 'work') return 'Draft a strategy brief, analyze files, build code, or research...';
    return 'What do you want to know?';
  };

  const messages = session?.messages || [];
  const lastMsg = messages[messages.length - 1];
  const lastMsgKey = lastMsg
    ? `${lastMsg.id}:${lastMsg.text?.length || 0}:${lastMsg.generatedImage?.url ? 1 : 0}`
    : '';

  // Always automatically scroll smoothly to the latest answer after every message
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    }
    const scrollFeedToBottom = () => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTo({
          top: messagesContainerRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    };
    scrollFeedToBottom();
    const rafId = window.requestAnimationFrame(scrollFeedToBottom);
    const timerId = window.setTimeout(scrollFeedToBottom, 140);
    const settleTimerId = window.setTimeout(scrollFeedToBottom, 400);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.clearTimeout(settleTimerId);
    };
  }, [messages.length, lastMsgKey, isLoading]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 112)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isProcessingFiles) {
        handleSubmit();
      }
    }
  };

  // Unified, High-Reliability Async File & Media Processor
  const processIncomingFiles = async (fileList: File[]) => {
    if (!fileList || fileList.length === 0) return;

    setIsProcessingFiles(true);
    setProcessingFileName(fileList[0]?.name || 'file');

    try {
      for (const file of fileList) {
        setProcessingFileName(file.name);
        const lowerName = file.name.toLowerCase();
        const fileSize =
          file.size === 0
            ? '0.0 KB'
            : file.size < 1024
            ? `${file.size} B`
            : (file.size / 1024).toFixed(1) + ' KB';

        // Helper to normalize audio/video MIME types for Gemini multimodal inlineData
        const inferMediaMime = (rawMime: string, nameLower: string, kind: 'audio' | 'video' | 'image'): string => {
          const base = (rawMime || '').split(';')[0].trim().toLowerCase();
          if (kind === 'audio') {
            if (base === 'audio/mp3' || nameLower.endsWith('.mp3')) return 'audio/mpeg';
            if (base === 'audio/m4a' || base === 'audio/x-m4a' || nameLower.endsWith('.m4a')) return 'audio/mp4';
            if (nameLower.endsWith('.wav')) return 'audio/wav';
            if (nameLower.endsWith('.ogg')) return 'audio/ogg';
            if (nameLower.endsWith('.flac')) return 'audio/flac';
            if (nameLower.endsWith('.aac')) return 'audio/aac';
            if (nameLower.endsWith('.webm')) return 'audio/webm';
            return base.startsWith('audio/') ? base : 'audio/mpeg';
          }
          if (kind === 'video') {
            if (nameLower.endsWith('.mp4') || nameLower.endsWith('.m4v')) return 'video/mp4';
            if (nameLower.endsWith('.webm')) return 'video/webm';
            if (nameLower.endsWith('.mov')) return 'video/quicktime';
            if (nameLower.endsWith('.avi')) return 'video/x-msvideo';
            if (nameLower.endsWith('.mpeg') || nameLower.endsWith('.mpg')) return 'video/mpeg';
            return base.startsWith('video/') ? base : 'video/mp4';
          }
          if (nameLower.endsWith('.png')) return 'image/png';
          if (nameLower.endsWith('.webp')) return 'image/webp';
          if (nameLower.endsWith('.gif')) return 'image/gif';
          if (nameLower.endsWith('.jpg') || nameLower.endsWith('.jpeg')) return 'image/jpeg';
          return base.startsWith('image/') ? base : 'image/png';
        };

        const readAsNormalizedDataUrl = (blob: File, normalizedMime: string): Promise<string> =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const raw = typeof reader.result === 'string' ? reader.result : '';
              if (!raw) return resolve('');
              const commaIdx = raw.indexOf(',');
              if (commaIdx === -1) return resolve(raw);
              resolve(`data:${normalizedMime};base64,${raw.slice(commaIdx + 1)}`);
            };
            reader.onerror = () => reject(new Error('FileReader failed'));
            reader.readAsDataURL(blob);
          });

        // 1. Image Files (PNG, JPG, JPEG, WEBP, GIF, etc.)
        const isImg =
          file.type.startsWith('image/') ||
          lowerName.endsWith('.png') ||
          lowerName.endsWith('.jpg') ||
          lowerName.endsWith('.jpeg') ||
          lowerName.endsWith('.webp') ||
          lowerName.endsWith('.gif');

        if (isImg && !lowerName.endsWith('.svg')) {
          try {
            const imgMime = inferMediaMime(file.type, lowerName, 'image');
            const dataUrl = await readAsNormalizedDataUrl(file, imgMime);
            if (dataUrl) {
              setAttachedImages((prev) => [...prev, dataUrl]);
            }
          } catch {
            // ignore read error
          }
          continue;
        }

        // 2. Video Files (MP4, WebM, MOV, M4V, AVI, MKV)
        const isVid =
          file.type.startsWith('video/') ||
          lowerName.endsWith('.mp4') ||
          lowerName.endsWith('.webm') ||
          lowerName.endsWith('.mov') ||
          lowerName.endsWith('.m4v') ||
          lowerName.endsWith('.mpeg') ||
          lowerName.endsWith('.avi') ||
          lowerName.endsWith('.mkv');

        if (isVid) {
          const sizeMb = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
          const videoMime = inferMediaMime(file.type, lowerName, 'video');
          // Safely send full video binary to Gemini when <= 18 MB; for larger videos extract keyframes via <video> + <canvas>
          if (file.size <= 18 * 1024 * 1024) {
            try {
              const dataUrl = await readAsNormalizedDataUrl(file, videoMime);
              let durationSec: number | undefined;
              try {
                const probeUrl = URL.createObjectURL(file);
                durationSec = await new Promise<number | undefined>((resolve) => {
                  const v = document.createElement('video');
                  v.preload = 'metadata';
                  v.onloadedmetadata = () => {
                    const d = Number.isFinite(v.duration) ? Math.round(v.duration) : undefined;
                    URL.revokeObjectURL(probeUrl);
                    resolve(d);
                  };
                  v.onerror = () => {
                    URL.revokeObjectURL(probeUrl);
                    resolve(undefined);
                  };
                  v.src = probeUrl;
                });
              } catch {
                durationSec = undefined;
              }
              setAttachedVideos((prev) => [
                ...prev,
                { url: dataUrl, name: file.name, size: sizeMb, duration: durationSec },
              ]);
            } catch {
              const fallbackUrl = URL.createObjectURL(file);
              setAttachedVideos((prev) => [...prev, { url: fallbackUrl, name: file.name, size: sizeMb }]);
            }
          } else {
            // Large video (> 18MB): sample 4 crisp keyframes so AI accurately inspects the video content
            const objUrl = URL.createObjectURL(file);
            let durationSec: number | undefined;
            try {
              const extractedFrames = await new Promise<string[]>((resolve) => {
                const v = document.createElement('video');
                v.muted = true;
                v.playsInline = true;
                v.preload = 'auto';
                const frames: string[] = [];
                v.onloadedmetadata = async () => {
                  const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 4;
                  durationSec = Math.round(dur);
                  const times = [dur * 0.1, dur * 0.35, dur * 0.65, dur * 0.9];
                  const canvas = document.createElement('canvas');
                  const scale = Math.min(1, 960 / Math.max(v.videoWidth || 960, 1));
                  canvas.width = Math.max(320, Math.round((v.videoWidth || 640) * scale));
                  canvas.height = Math.max(180, Math.round((v.videoHeight || 360) * scale));
                  const ctx = canvas.getContext('2d');
                  for (const t of times) {
                    await new Promise<void>((resSeek) => {
                      v.onseeked = () => {
                        if (ctx) {
                          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
                          frames.push(canvas.toDataURL('image/jpeg', 0.8));
                        }
                        resSeek();
                      };
                      v.onerror = () => resSeek();
                      try {
                        v.currentTime = Math.min(Math.max(t, 0), Math.max(dur - 0.1, 0));
                      } catch {
                        resSeek();
                      }
                    });
                  }
                  resolve(frames);
                };
                v.onerror = () => resolve([]);
                v.src = objUrl;
              });
              if (extractedFrames.length > 0) {
                setAttachedImages((prev) => [...prev, ...extractedFrames]);
              }
            } catch {
              // ignore keyframe fallback error
            }
            setAttachedVideos((prev) => [
              ...prev,
              { url: objUrl, name: file.name, size: sizeMb, duration: durationSec },
            ]);
          }
          continue;
        }

        // 3. Audio Files (MP3, WAV, M4A, OGG, FLAC, AAC, WEBM)
        const isAud =
          file.type.startsWith('audio/') ||
          lowerName.endsWith('.mp3') ||
          lowerName.endsWith('.wav') ||
          lowerName.endsWith('.m4a') ||
          lowerName.endsWith('.ogg') ||
          lowerName.endsWith('.flac') ||
          lowerName.endsWith('.aac') ||
          lowerName.endsWith('.opus');

        if (isAud) {
          const sizeMb =
            file.size < 1024 * 1024
              ? (file.size / 1024).toFixed(1) + ' KB'
              : (file.size / (1024 * 1024)).toFixed(1) + ' MB';
          const audioMime = inferMediaMime(file.type, lowerName, 'audio');
          try {
            const dataUrl = await readAsNormalizedDataUrl(file, audioMime);
            setAttachedAudioFiles((prev) => [
              ...prev,
              { url: dataUrl, name: file.name, size: sizeMb },
            ]);
          } catch {
            const fallbackUrl = URL.createObjectURL(file);
            setAttachedAudioFiles((prev) => [
              ...prev,
              { url: fallbackUrl, name: file.name, size: sizeMb },
            ]);
          }
          continue;
        }

        // 4. Documents, PDF, Office, Tabular, Text, Code
        if (file.size === 0) {
          setAttachedFiles((prev) => [
            ...prev,
            {
              name: file.name,
              size: '0.0 KB',
              type: file.type || 'application/octet-stream',
              content: `[EMPTY_FILE: "${file.name}" is 0 bytes / empty]`,
            },
          ]);
          continue;
        }

        const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
        const isOfficeDoc =
          lowerName.endsWith('.docx') ||
          lowerName.endsWith('.xlsx') ||
          lowerName.endsWith('.pptx') ||
          lowerName.endsWith('.doc') ||
          lowerName.endsWith('.xls');

        if (isPdf || isOfficeDoc) {
          await new Promise<void>((resolve) => {
            const dataReader = new FileReader();
            dataReader.onload = () => {
              const rawDataUrl = typeof dataReader.result === 'string' ? dataReader.result : '';
              const textReader = new FileReader();
              textReader.onload = () => {
                const rawText = typeof textReader.result === 'string' ? textReader.result : '';
                // 1. Extract XML runs from DOCX / XLSX / PPTX
                const xmlRuns = [...rawText.matchAll(/<(?:w:t|t|v|c)[^>]*>([^<]+)<\/(?:w:t|t|v|c)>/gi)]
                  .map((m) => m[1].trim())
                  .filter((s) => s.length > 0 && !/^[0-9]+$/.test(s));
                const xmlExtracted = xmlRuns.join(' ');

                // 2. Extract PDF string literals and text operators
                const pdfLiterals = [...rawText.matchAll(/\(([^()\\]{2,300})\)/g)]
                  .map((m) => m[1].trim())
                  .filter((s) => /[a-zA-Z]{2,}/.test(s) && !/^(PDF|FlateDecode|Identity|Adobe|WinAnsiEncoding|Font|Catalog|Pages|Metadata)/i.test(s));

                // 3. Extract readable alphanumeric token sequences
                const readableWords = rawText
                  .replace(/stream[\s\S]*?endstream/g, ' ')
                  .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
                  .split(/\s+/)
                  .filter(
                    (w) =>
                      w.length >= 2 &&
                      /[a-zA-Z0-9]/.test(w) &&
                      !w.startsWith('/') &&
                      !/^(obj|endobj|xref|trailer|startxref)$/i.test(w)
                  )
                  .join(' ')
                  .slice(0, 100000);

                let cleanExtracted = '';
                if (xmlExtracted && xmlExtracted.length > 30) {
                  cleanExtracted = xmlExtracted.slice(0, 100000);
                } else if (pdfLiterals.length >= 2) {
                  cleanExtracted = pdfLiterals.join(' ').slice(0, 100000);
                } else if (readableWords.length > 40) {
                  cleanExtracted = readableWords.trim();
                }

                setAttachedFiles((prev) => [
                  ...prev,
                  {
                    name: file.name,
                    size: fileSize,
                    type: isPdf
                      ? 'application/pdf'
                      : lowerName.endsWith('.pptx')
                      ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
                      : lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')
                      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    content: cleanExtracted
                      ? `[Attached Document: "${file.name}" (${fileSize})]\nExtracted Content:\n${cleanExtracted}`
                      : `[Attached Document: "${file.name}" (${fileSize})]\nDocument payload attached for full server-side parsing and multimodal AI analysis.`,
                    data: rawDataUrl.length < 18_000_000 ? rawDataUrl : undefined,
                  },
                ]);
                resolve();
              };
              textReader.onerror = () => {
                setAttachedFiles((prev) => [
                  ...prev,
                  {
                    name: file.name,
                    size: fileSize,
                    type: isPdf ? 'application/pdf' : 'application/octet-stream',
                    content: `[Attached Document: "${file.name}" (${fileSize})]`,
                    data: rawDataUrl.length < 8_000_000 ? rawDataUrl : undefined,
                  },
                ]);
                resolve();
              };
              try {
                textReader.readAsText(file);
              } catch {
                textReader.onerror?.(new Event('error') as any);
              }
            };
            dataReader.onerror = () => {
              setAttachedFiles((prev) => [
                ...prev,
                {
                  name: file.name,
                  size: fileSize,
                  type: isPdf ? 'application/pdf' : 'application/octet-stream',
                  content: `[Attached Document: "${file.name}" (${fileSize})]`,
                },
              ]);
              resolve();
            };
            dataReader.readAsDataURL(file);
          });
        } else {
          // Text, CSV, TSV, JSON, Code, Markdown, Config, SVG, etc.
          await new Promise<void>((resolve) => {
            const textReader = new FileReader();
            textReader.onload = () => {
              const textContent = typeof textReader.result === 'string' ? textReader.result : '';
              if (lowerName.endsWith('.svg')) {
                const dataReader = new FileReader();
                dataReader.onload = () => {
                  const dataUrl = typeof dataReader.result === 'string' ? dataReader.result : undefined;
                  setAttachedFiles((prev) => [
                    ...prev,
                    {
                      name: file.name,
                      size: fileSize,
                      type: file.type || 'image/svg+xml',
                      content: textContent.slice(0, 300000),
                      data: dataUrl,
                    },
                  ]);
                  resolve();
                };
                dataReader.readAsDataURL(file);
              } else {
                setAttachedFiles((prev) => [
                  ...prev,
                  {
                    name: file.name,
                    size: fileSize,
                    type: file.type || 'text/plain',
                    content: textContent.slice(0, 300000),
                  },
                ]);
                resolve();
              }
            };
            textReader.onerror = () => {
              setAttachedFiles((prev) => [
                ...prev,
                {
                  name: file.name,
                  size: fileSize,
                  type: file.type || 'application/octet-stream',
                  content: `[Attached File: "${file.name}" (${fileSize})]`,
                },
              ]);
              resolve();
            };
            textReader.readAsText(file);
          });
        }
      }

      if (settings.soundEffects) playUiSound('pop');
    } finally {
      setIsProcessingFiles(false);
      setProcessingFileName('');
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processIncomingFiles(Array.from(e.target.files));
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowAttachMenu(false);
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processIncomingFiles(Array.from(e.target.files));
    if (videoInputRef.current) videoInputRef.current.value = '';
    setShowAttachMenu(false);
  };

  const handleAudioFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processIncomingFiles(Array.from(e.target.files));
    if (audioFileInputRef.current) audioFileInputRef.current.value = '';
    setShowAttachMenu(false);
  };

  const handleDocSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processIncomingFiles(Array.from(e.target.files));
    if (docInputRef.current) docInputRef.current.value = '';
    setShowAttachMenu(false);
  };

  const removeAttachedImage = (index: number) => {
    setAttachedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeAttachedVideo = (index: number) => {
    setAttachedVideos((prev) => prev.filter((_, i) => i !== index));
  };

  const removeAttachedAudioFile = (index: number) => {
    setAttachedAudioFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ChatGPT Prompt Enhancer
  const handleEnhancePrompt = () => {
    if (!inputText.trim()) return;
    setIsEnhancing(true);
    if (settings.soundEffects) playUiSound('click');

    setTimeout(() => {
      const prompt = inputText.trim();
      const enhanced = `Analyze and provide a comprehensive, step-by-step breakdown of: "${prompt}". Include concrete examples, best practices, edge cases, and high-performance code where relevant.`;
      setInputText(enhanced);
      setIsEnhancing(false);
      if (settings.soundEffects) playUiSound('receive');
    }, 350);
  };

  const handleSubmit = async () => {
    const effectiveMode: 'large' = 'large';

    const hasContent =
      inputText.trim() ||
      attachedImages.length > 0 ||
      attachedFiles.length > 0 ||
      attachedVideos.length > 0 ||
      attachedAudioFiles.length > 0;

    if (!hasContent || isLoading || isProcessingFiles) return;

    let text = inputText.trim();
    const images = [...attachedImages];
    const files = [...attachedFiles];
    const videos = [...attachedVideos];
    const audioFiles = [...attachedAudioFiles];

    // If user attached files or media without typing text, provide an intelligent analysis prompt
    if (!text && videos.length > 0) {
      const vidNames = videos.map((v) => v.name).join(', ');
      text = `Please thoroughly review and analyze the attached video(s): ${vidNames}. Provide key insights, structure, visual overview, and answer any implied questions.`;
    } else if (!text && audioFiles.length > 0) {
      const audNames = audioFiles.map((a) => a.name).join(', ');
      text = `Please review and analyze the attached audio file(s): ${audNames}. Provide key insights, speech/music breakdown, and summary.`;
    } else if (!text && files.length > 0) {
      const fileNames = files.map((f) => f.name).join(', ');
      text = `Please thoroughly review and analyze the attached file(s): ${fileNames}. Provide key insights, structure, content breakdown, and answer any implied questions.`;
    } else if (!text && images.length > 0) {
      text = `Please analyze this attached photo in detail: tell me what is inside the image (visual breakdown of subjects, scene, and objects) and what is written in it (transcribing all text, words, and signs).`;
    }

    // Apply Active Tool Transformations (Translator, Image Gen, Deep Research, Reason, Study, Canvas)
    const isDeepResearch = activeTool === 'deep-research';
    const isReason = activeTool === 'reason';
    const isStudy = activeTool === 'study';
    const isCanvasMode = activeTool === 'canvas';

    if (activeTool === 'translator') {
      text = `Translate into ${translatorTargetLang}: "${text}". Provide accurate translation, pronunciation, vocabulary breakdown, and sample usage sentences.`;
    } else if (activeTool === 'image') {
      if (!text.toLowerCase().startsWith('/image') && !text.toLowerCase().startsWith('generate')) {
        text = `Generate a high resolution photorealistic picture of ${text}`;
      }
    } else if (isCanvasMode) {
      text = `${text}\n\n[Canvas Mode: Provide a complete, well-structured, standalone document or code artifact ready to edit in Canvas.]`;
    }

    setInputText('');
    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // ignore
    }
    setAttachedImages([]);
    setAttachedFiles([]);
    setAttachedVideos([]);
    setAttachedAudioFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    if (settings.soundEffects) playUiSound('send');
    await onSendMessage(
      text,
      images,
      undefined,
      false,
      files,
      effectiveMode,
      videos,
      audioFiles,
      isWebSearchActive || isDeepResearch,
      {
        deepResearch: isDeepResearch,
        thinkMode: isReason,
        studyMode: isStudy,
        personaPrompt: activeGem.prompt || undefined,
      }
    );
  };

  const chatRecognitionRef = useRef<any>(null);

  // Voice recording & Real-time Speech-to-text logic
  const startRecording = async () => {
    // Immediately stop any running AI speech so it does not echo into mic or repeat
    stopSpeech();

    // 1. Try real-time SpeechRecognition so the user's words appear directly in the prompt box
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      try {
        const recognition = new SpeechRecognitionClass();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        const initialText = inputTextRef.current ? inputTextRef.current.trim() : '';

        recognition.onstart = () => {
          setIsRecording(true);
          setRecordingSeconds(0);
          if (settings.soundEffects) playUiSound('pop');
          timerRef.current = window.setInterval(() => {
            setRecordingSeconds((prev) => prev + 1);
          }, 1000);
        };

        recognition.onresult = (event: any) => {
          let finalStr = '';
          let interimStr = '';
          for (let i = 0; i < event.results.length; ++i) {
            const res = event.results[i];
            if (res.isFinal) {
              finalStr += res[0].transcript + ' ';
            } else {
              interimStr += res[0].transcript;
            }
          }
          const spoken = (finalStr + interimStr).trim();
          if (spoken) {
            const combined = initialText ? `${initialText} ${spoken}` : spoken;
            setInputText(combined);
            inputTextRef.current = combined;
          }
        };

        recognition.onerror = () => {
          // ignore
        };

        recognition.onend = () => {
          setIsRecording(false);
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
        };

        chatRecognitionRef.current = recognition;
        recognition.start();
        return;
      } catch {
        // Fall back to MediaRecorder
      }
    }

    // 2. MediaRecorder Audio Recording Fallback
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          if (settings.soundEffects) playUiSound('send');
          await onSendMessage(
            '🎙️ [Voice Audio Query: Please analyze the spoken audio and answer accurately in full detail]',
            undefined,
            base64Audio,
            true
          );
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      if (settings.soundEffects) playUiSound('pop');

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setIsRecording(false);
    }
  };

  const stopRecordingAndSend = () => {
    if (chatRecognitionRef.current) {
      try {
        chatRecognitionRef.current.stop();
      } catch {
        // ignore
      }
      chatRecognitionRef.current = null;
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setTimeout(() => {
      const textToSubmit = inputTextRef.current.trim();
      if (textToSubmit) {
        handleSubmit();
      }
    }, 150);
  };

  const stopRecording = () => {
    if (chatRecognitionRef.current) {
      try {
        chatRecognitionRef.current.stop();
      } catch {
        // ignore
      }
      chatRecognitionRef.current = null;
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const cancelRecording = () => {
    if (chatRecognitionRef.current) {
      try {
        chatRecognitionRef.current.stop();
      } catch {
        // ignore
      }
      chatRecognitionRef.current = null;
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      audioChunksRef.current = [];
    }
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (settings.soundEffects) playUiSound('click');
  };

  // TTS audio playback - Starts speaking fastly with zero delay
  const handleSpeak = async (msg: Message) => {
    if (currentlySpeakingId === msg.id) {
      stopSpeech();
      setCurrentlySpeakingId(null);
      return;
    }

    setCurrentlySpeakingId(msg.id);
    if (settings.soundEffects) playUiSound('click');
    await speakText(
      msg.text,
      settings.voice,
      () => setCurrentlySpeakingId(msg.id),
      () => setCurrentlySpeakingId(null),
      true
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  // Detect code blocks OR long structured markdown documents to offer ChatGPT/Gemini "Open in Canvas"
  const extractCodeForCanvas = (text: string): CanvasArtifact | null => {
    const match = text.match(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/);
    if (match) {
      return {
        id: 'art_' + Date.now(),
        title: 'Code Artifact',
        language: match[1] || 'typescript',
        code: match[2],
      };
    }
    if (text && text.trim().length >= 380) {
      const firstHeading = text.match(/^#{1,3}\s+(.+)$/m)?.[1]?.replace(/[*_`]/g, '').trim();
      return {
        id: 'doc_' + Date.now(),
        title: firstHeading ? firstHeading.slice(0, 48) : 'Document Canvas',
        language: 'markdown',
        code: text,
      };
    }
    return null;
  };

  const toggleThinking = (id: string) => {
    setExpandedThinking((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Export conversation to markdown
  const handleExportChat = () => {
    if (messages.length === 0) return;
    let md = `# LE FLOU Conversation - ${session?.title || 'Session'}\n\n`;
    md += `Exported: ${new Date().toLocaleString()}\n\n---\n\n`;

    messages.forEach((m) => {
      const speaker = m.role === 'user' ? '### User' : '### LE FLOU';
      md += `${speaker} (${new Date(m.timestamp).toLocaleTimeString()}):\n\n${m.text}\n\n`;
      if (m.generatedImage) {
        md += `*Generated Visual: [${m.generatedImage.prompt}]*\n\n`;
      }
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `le_flou_chat_${Date.now()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isLight = settings.themeMode === 'light';

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          processIncomingFiles(Array.from(e.dataTransfer.files));
        }
      }}
      className={`flex-1 flex flex-col min-h-0 h-full transition-colors duration-300 relative overflow-hidden ${
        messages.length === 0
          ? isLight
            ? 'bg-transparent text-slate-900'
            : 'bg-transparent text-slate-100'
          : isLight
          ? 'bg-gemini-light text-slate-900'
          : 'bg-gemini-dark text-slate-100'
      }`}
    >
      {/* Drag & Drop Visual Overlay */}
      {isDraggingOver && (
        <div className="absolute inset-0 z-50 bg-indigo-950/85 backdrop-blur-sm border-4 border-dashed border-indigo-400 flex flex-col items-center justify-center pointer-events-none animate-in fade-in duration-150">
          <div className="p-6 rounded-3xl bg-indigo-900/60 border border-indigo-500/50 text-white flex flex-col items-center gap-3 shadow-2xl">
            <Paperclip className="w-12 h-12 text-indigo-300 animate-bounce" />
            <h3 className="text-base sm:text-lg font-bold">Drop files here to attach &amp; analyze</h3>
            <p className="text-xs text-indigo-200">Supports PDF, Code, Word, Excel, CSV, Images, Videos, and Audio</p>
          </div>
        </div>
      )}

      {/* Hidden File, Image, Video, and Audio Inputs - Always mounted */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageSelect}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*,.mp4,.webm,.mov,.m4v,.mpeg,.avi,.mkv"
        multiple
        onChange={handleVideoSelect}
        className="hidden"
      />
      <input
        ref={audioFileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac,.aac,.opus,.webm"
        multiple
        onChange={handleAudioFileSelect}
        className="hidden"
      />
      <input
        ref={docInputRef}
        type="file"
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xlsx,.xls,.pptx,.txt,.csv,.tsv,.json,.xml,.md,.py,.js,.ts,.tsx,.jsx,.html,.css,.java,.cpp,.c,.sql,*/*"
        multiple
        onChange={handleDocSelect}
        className="hidden"
      />



      {/* Temporary Chat Banner (ChatGPT Incognito Mode) */}
      {isTemporaryChat && (
        <div
          className={`shrink-0 px-4 py-2 border-b flex items-center justify-center gap-2.5 text-xs ${
            isLight
              ? 'bg-violet-50 border-violet-200 text-violet-900'
              : 'bg-violet-950/50 border-violet-500/30 text-violet-200'
          }`}
        >
          <MessageSquareDashed className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          <span className="font-medium">
            <strong>Temporary Chat</strong> · This conversation won&apos;t appear in your history.
          </span>
          {onToggleTemporaryChat && (
            <button
              type="button"
              onClick={onToggleTemporaryChat}
              className="px-2 py-0.5 rounded-md bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 font-semibold cursor-pointer transition-colors"
            >
              Exit
            </button>
          )}
        </div>
      )}

      {/* Messages Scroll Feed - Spacious, uncongested layout across every device */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col"
      >
        {messages.length === 0 ? (
          /* Xrio-Inspired Seamless Horizon Hero Layout */
          <div className="max-w-[680px] mx-auto my-auto pt-4 sm:pt-8 pb-4 flex flex-col items-center justify-between text-center w-full min-h-[calc(100%-1rem)]">
            <div className="w-full flex flex-col items-center my-auto">
              {/* Monumental Condensed Display Wordmark dissolving softly into the luminous mist */}
              <div className="relative flex flex-col items-center justify-center select-none pointer-events-none">
                <h1 className="font-display text-[56px] sm:text-[96px] md:text-[124px] font-black tracking-[-0.045em] leading-[0.86] text-[#090e0e] xrio-wordmark-fade">
                  LE FLOU
                </h1>
              </div>

              {/* ChatGPT-Style Compact Double-Bezel Frosted Deep-Teal Glass Prompt Shell */}
              {chatRolloverNotice && (
                <div
                  className={`w-full mb-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl border text-xs text-left ${
                    isLight
                      ? 'bg-amber-50/95 border-amber-300 text-amber-950'
                      : 'bg-[#07262b]/95 border-lime-400/35 text-lime-100'
                  }`}
                >
                  <span className="flex-1 min-w-[200px] leading-snug">{chatRolloverNotice}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {onOpenSubscription && (
                      <button
                        type="button"
                        onClick={onOpenSubscription}
                        className="px-2.5 py-1 rounded-full bg-lime-300 hover:bg-lime-200 text-slate-950 font-bold text-[11px] cursor-pointer"
                      >
                        Subscribe
                      </button>
                    )}
                    {onDismissRolloverNotice && (
                      <button
                        type="button"
                        onClick={onDismissRolloverNotice}
                        className="p-1 rounded-full hover:bg-white/10 cursor-pointer"
                        title="Dismiss"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div
                className={`w-full -mt-1 sm:-mt-4 rounded-[26px] p-[5px] transition-all backdrop-blur-xl ${
                  isLight
                    ? 'bg-[#FAF6EE]/80 border border-[#E5DEC9] shadow-[0_18px_46px_rgba(35,30,24,0.10)]'
                    : 'xrio-glass-outer'
                }`}
              >
                <div
                  className={`w-full rounded-[21px] transition-all px-3 sm:px-4 pt-2.5 sm:pt-3 pb-2 text-left ${
                    isLight
                      ? 'bg-[#FFFDF8]/95 border border-[#E5DEC9]'
                      : 'xrio-glass-inner'
                  }`}
                >
              {/* Processing Indicator in Hero Composer */}
              {isProcessingFiles && (
                <div className="flex items-center gap-2 mb-2 px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-300 animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span>Loading uploaded media: <strong>{processingFileName || 'file'}</strong>...</span>
                </div>
              )}

              {/* Attached items preview (Images, Videos, Audio, Documents) */}
              {(attachedImages.length > 0 || attachedFiles.length > 0 || attachedVideos.length > 0 || attachedAudioFiles.length > 0) && (
                <div className="flex items-center gap-2 mb-2 overflow-x-auto pb-1 px-1">
                  {attachedImages.map((img, i) => (
                    <div key={`himg_${i}`} className="relative shrink-0 w-11 h-11 rounded-lg overflow-hidden border border-indigo-500/50">
                      <img src={img} alt="Attached" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeAttachedImage(i)}
                        className="absolute top-0.5 right-0.5 p-0.5 bg-black/70 text-white rounded text-[10px] cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {attachedVideos.map((v, i) => (
                    <div key={`hvid_${i}`} className="shrink-0 px-2.5 py-1.5 rounded-lg bg-violet-950/85 border border-violet-600/50 text-xs text-violet-100 flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                      <span className="truncate max-w-[110px] font-medium">{v.name}</span>
                      <span className="text-[10px] text-violet-300/80">({v.size})</span>
                      <button
                        type="button"
                        onClick={() => removeAttachedVideo(i)}
                        className="text-violet-300 hover:text-white ml-0.5 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {attachedAudioFiles.map((a, i) => (
                    <div key={`haud_${i}`} className="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-950/85 border border-emerald-600/50 text-xs text-emerald-100 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="truncate max-w-[110px] font-medium">{a.name}</span>
                      <span className="text-[10px] text-emerald-300/80">({a.size})</span>
                      <button
                        type="button"
                        onClick={() => removeAttachedAudioFile(i)}
                        className="text-emerald-300 hover:text-white ml-0.5 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {attachedFiles.map((f, i) => (
                    <div key={`hfile_${i}`} className="shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-900 text-xs text-slate-200 flex items-center gap-1.5 border border-slate-700">
                      <FileCode className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate max-w-[110px]">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => removeAttachedFile(i)}
                        className="text-slate-400 hover:text-white ml-0.5 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Active AI Tool / Gem Persona Badge */}
              {(activeTool !== 'none' || activeGemId !== 'default') && (
                <div
                  className={`flex items-center justify-between gap-2 px-3 py-1.5 mb-2 rounded-xl border text-xs transition-all animate-in fade-in duration-150 ${
                    activeTool === 'deep-research'
                      ? isLight ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
                      : activeTool === 'study'
                      ? isLight ? 'bg-amber-50 text-amber-900 border-amber-300' : 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                      : activeTool === 'translator'
                      ? isLight ? 'bg-cyan-50 text-cyan-900 border-cyan-300' : 'bg-cyan-500/15 text-cyan-200 border-cyan-500/30'
                      : activeTool === 'image'
                      ? isLight ? 'bg-fuchsia-50 text-fuchsia-900 border-fuchsia-300' : 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-500/30'
                      : isLight
                      ? 'bg-indigo-50 text-indigo-900 border-indigo-300'
                      : 'bg-indigo-500/15 text-indigo-200 border-indigo-500/30'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    {activeTool === 'translator' && <Languages className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                    {activeTool === 'image' && <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />}
                    {activeTool === 'deep-research' && <Microscope className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    {activeTool === 'reason' && <Brain className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                    {activeTool === 'study' && <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    {activeTool === 'canvas' && <Code className="w-3.5 h-3.5 text-violet-400 shrink-0" />}
                    {activeTool === 'none' && activeGemId !== 'default' && <Bot className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}

                    <span className="font-bold truncate">
                      {activeTool === 'translator' && 'Translator'}
                      {activeTool === 'image' && 'Image Gen'}
                      {activeTool === 'deep-research' && 'Deep Research'}
                      {activeTool === 'reason' && 'Deep Thinking'}
                      {activeTool === 'study' && 'Study & Learn Tutor'}
                      {activeTool === 'canvas' && 'Canvas Workspace'}
                      {activeTool === 'none' && activeGemId !== 'default' && `${activeGem.emoji} ${activeGem.name}`}
                    </span>

                    {activeTool !== 'none' && activeGemId !== 'default' && (
                      <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-semibold">
                        {activeGem.emoji} {activeGem.name}
                      </span>
                    )}

                    {activeTool === 'translator' && (
                      <select
                        value={translatorTargetLang}
                        onChange={(e) => setTranslatorTargetLang(e.target.value)}
                        className={`text-[11px] font-semibold rounded-lg px-1.5 py-0.5 border cursor-pointer ${
                          isLight
                            ? 'bg-white border-cyan-300 text-cyan-900'
                            : 'bg-slate-900 border-cyan-500/40 text-cyan-200'
                        }`}
                      >
                        <option value="Spanish">Spanish 🇪🇸</option>
                        <option value="French">French 🇫🇷</option>
                        <option value="German">German 🇩🇪</option>
                        <option value="Tamil">Tamil 🇮🇳</option>
                        <option value="Hindi">Hindi 🇮🇳</option>
                        <option value="Japanese">Japanese 🇯🇵</option>
                        <option value="Chinese">Mandarin 🇨🇳</option>
                        <option value="Arabic">Arabic 🇸🇦</option>
                        <option value="Portuguese">Portuguese 🇵🇹</option>
                        <option value="Telugu">Telugu 🇮🇳</option>
                        <option value="Kannada">Kannada 🇮🇳</option>
                      </select>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTool('none');
                      setActiveGemId('default');
                      if (settings.soundEffects) playUiSound('click');
                    }}
                    className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-inherit cursor-pointer shrink-0"
                    title="Clear active mode"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {isFreeTimeLocked && (
                <div
                  className={`flex items-center justify-between gap-2 px-3 py-1.5 mb-2 rounded-xl text-xs border ${
                    isLight
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-amber-500/10 border-amber-400/25 text-amber-100'
                  }`}
                >
                  <span className="truncate font-medium">
                    ⏳ Your free time has been completed, sorry... Only Chat is available right now.
                  </span>
                  <button
                    type="button"
                    onClick={() => onTriggerFreeTimeNotice?.('Your Free Plan')}
                    className="px-2.5 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shrink-0 cursor-pointer"
                  >
                    Upgrade
                  </button>
                </div>
              )}

              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={handleTextChange}
                onKeyDown={handleKeyDown}
                placeholder={
                  isFreeTimeLocked
                    ? 'Free Chat is open! Type anything to chat with LE FLOU...'
                    : getDynamicPlaceholder()
                }
                rows={1}
                className={`w-full bg-transparent text-sm sm:text-[15px] px-1.5 py-0.5 min-h-[28px] max-h-[112px] resize-none focus:outline-hidden leading-snug ${
                  isLight ? 'text-slate-900 placeholder-slate-400' : 'text-teal-50 placeholder-teal-100/75'
                }`}
              />

              {/* Compact ChatGPT-Style Toolbar Row — Every Control Visible on Every Device */}
              <div className="flex items-center justify-between gap-1 pt-1.5 mt-0.5">
                {/* Left Controls: Plus (Upload) + AI Tools + Web Search + Draft Saved */}
                <div className="flex items-center gap-1 min-w-0">
                  {/* Plus Button: turns into 'x' when clicked, opening upload menu */}
                  <div className="relative" ref={attachMenuRef}>
                    <button
                      type="button"
                      onClick={() => {
                        if (isFreeTimeLocked) {
                          onTriggerFreeTimeNotice?.('File & Media Uploads');
                          return;
                        }
                        if (settings.soundEffects) playUiSound('click');
                        setShowAttachMenu((prev) => !prev);
                        setShowToolsMenu(false);
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                        isFreeTimeLocked
                          ? 'opacity-45 text-slate-400'
                          : showAttachMenu
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          : isLight
                          ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                          : 'text-teal-100/70 hover:text-white hover:bg-white/10'
                      }`}
                      title={
                        isFreeTimeLocked
                          ? 'Your free time has been completed, sorry... Only Chat is available.'
                          : showAttachMenu
                          ? 'Close menu'
                          : 'Upload image, audio, video, files'
                      }
                    >
                      <Plus
                        className={`w-4 h-4 transition-transform duration-200 ${
                          showAttachMenu ? 'rotate-45 text-rose-400' : ''
                        }`}
                      />
                    </button>

                    {/* Expandable Upload Menu (Image, Audio, Video, File) */}
                    {showAttachMenu && (
                      <div
                        className={`absolute bottom-full mb-2 left-0 w-64 rounded-2xl shadow-2xl border p-2 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150 ${
                          isLight
                            ? 'bg-[#FFFDF8]/95 border-[#E5DEC9] text-[#231E18] shadow-[#231E18]/15'
                            : 'bg-[#0f1423]/95 border-slate-700/80 text-slate-100 shadow-black/80'
                        }`}
                      >
                        <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold border-b border-white/5 mb-1 flex items-center justify-between">
                          <span>Upload Media &amp; Files</span>
                          <span className="text-[9px] text-indigo-400 lowercase">Tap to upload</span>
                        </div>

                        {/* 1. Upload Image */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowAttachMenu(false);
                            if (settings.soundEffects) playUiSound('click');
                            fileInputRef.current?.click();
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                            isLight ? 'hover:bg-cyan-50 text-slate-800' : 'hover:bg-cyan-500/10 text-slate-100'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold group-hover:text-cyan-400 transition-colors">Upload Image</div>
                            <div className="text-[10px] text-slate-400 truncate">PNG, JPG, WEBP, GIF photos</div>
                          </div>
                        </button>

                        {/* 2. Upload Audio */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowAttachMenu(false);
                            if (settings.soundEffects) playUiSound('click');
                            audioFileInputRef.current?.click();
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                            isLight ? 'hover:bg-pink-50 text-slate-800' : 'hover:bg-pink-500/10 text-slate-100'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-pink-500/15 text-pink-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <Music className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold group-hover:text-pink-400 transition-colors">Upload Audio</div>
                            <div className="text-[10px] text-slate-400 truncate">MP3, WAV, M4A, OGG tracks</div>
                          </div>
                        </button>

                        {/* 3. Upload Video */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowAttachMenu(false);
                            if (settings.soundEffects) playUiSound('click');
                            videoInputRef.current?.click();
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                            isLight ? 'hover:bg-violet-50 text-slate-800' : 'hover:bg-violet-500/10 text-slate-100'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <Video className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold group-hover:text-violet-400 transition-colors">Upload Video</div>
                            <div className="text-[10px] text-slate-400 truncate">MP4, WebM, MOV clips</div>
                          </div>
                        </button>

                        {/* 4. Upload File (All Documents / Code) */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowAttachMenu(false);
                            if (settings.soundEffects) playUiSound('click');
                            docInputRef.current?.click();
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                            isLight ? 'hover:bg-indigo-50 text-slate-800' : 'hover:bg-indigo-500/10 text-slate-100'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                            <Upload className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold group-hover:text-indigo-400 transition-colors">Upload File</div>
                            <div className="text-[10px] text-slate-400 truncate">PDF, DOCX, XLSX, Code, Data</div>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* AI Studio Tools Button (Deep Research, Thinking, Study, Canvas, Image Gen, Translator) */}
                  <div className="relative" ref={heroToolsMenuRef}>
                    <button
                      type="button"
                      onClick={() => {
                        if (isFreeTimeLocked) {
                          onTriggerFreeTimeNotice?.('AI Tools & Personas');
                          return;
                        }
                        setShowToolsMenu((prev) => !prev);
                        setShowAttachMenu(false);
                        if (settings.soundEffects) playUiSound('click');
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                        isFreeTimeLocked
                          ? 'opacity-45 text-slate-400'
                          : showToolsMenu || activeTool !== 'none'
                          ? isLight
                            ? 'bg-slate-900 text-white'
                            : 'bg-lime-300/20 text-lime-200 ring-1 ring-lime-300/40'
                          : isLight
                          ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                          : 'text-teal-100/70 hover:text-white hover:bg-white/10'
                      }`}
                      title={
                        isFreeTimeLocked
                          ? 'Your free time has been completed, sorry... Only Chat is available.'
                          : showToolsMenu
                          ? 'Close tools'
                          : 'AI Tools & Personas'
                      }
                    >
                      <Wand2
                        className={`w-4 h-4 transition-transform duration-200 ${
                          showToolsMenu ? 'rotate-12' : ''
                        }`}
                      />
                    </button>

                    {/* Expandable ChatGPT & Gemini Tools + Gems Popover Menu */}
                    {showToolsMenu && (
                      <div
                        className={`absolute bottom-full mb-2 left-0 w-76 max-h-[380px] overflow-y-auto rounded-2xl shadow-2xl border p-2 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150 ${
                          isLight
                            ? 'bg-[#FFFDF8]/95 border-[#E5DEC9] text-[#231E18] shadow-[#231E18]/15'
                            : 'bg-[#0f1423]/95 border-slate-700/80 text-slate-100 shadow-black/80'
                        }`}
                      >
                        <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold border-b border-white/5 mb-1 flex items-center justify-between">
                          <span>AI Tools</span>
                          <span className="text-[9px] text-indigo-400">ChatGPT + Gemini</span>
                        </div>

                        {[
                          { id: 'deep-research' as ActiveChatTool, label: 'Deep Research', desc: 'Cited live multi-source research report', icon: Microscope, color: 'text-emerald-400 bg-emerald-500/15' },
                          { id: 'reason' as ActiveChatTool, label: 'Deep Thinking', desc: 'Step-by-step math, code & logic reasoning', icon: Brain, color: 'text-cyan-400 bg-cyan-500/15' },
                          { id: 'study' as ActiveChatTool, label: 'Study & Learn', desc: 'Interactive tutor with practice quizzes', icon: BookOpen, color: 'text-amber-400 bg-amber-500/15' },
                          { id: 'canvas' as ActiveChatTool, label: 'Canvas Workspace', desc: 'Side-by-side live code & document editor', icon: Code, color: 'text-violet-400 bg-violet-500/15' },
                          { id: 'image' as ActiveChatTool, label: 'Image Generator', desc: '4K photorealistic art & photos', icon: Sparkles, color: 'text-fuchsia-400 bg-fuchsia-500/15' },
                          { id: 'translator' as ActiveChatTool, label: 'Language Translator', desc: '10+ global languages & voice audio', icon: Languages, color: 'text-cyan-400 bg-cyan-500/15' },
                        ].map((tool) => {
                          const Icon = tool.icon;
                          const isSelected = activeTool === tool.id;
                          return (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() => {
                                setActiveTool(isSelected ? 'none' : tool.id);
                                setShowToolsMenu(false);
                                if (settings.soundEffects) playUiSound('pop');
                                textareaRef.current?.focus();
                              }}
                              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? isLight ? 'bg-indigo-50 text-indigo-900' : 'bg-indigo-500/15 text-white'
                                  : isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800/70 text-slate-100'
                              }`}
                            >
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tool.color}`}>
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold">{tool.label}</div>
                                <div className="text-[10px] text-slate-400 truncate">{tool.desc}</div>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                            </button>
                          );
                        })}

                        <div className="px-2.5 pt-2.5 pb-1 mt-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold border-t border-white/5 flex items-center justify-between">
                          <span>Gems · Custom Personas</span>
                          <span className="text-[9px] text-violet-400">{activeGem.emoji} {activeGem.name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 p-1">
                          {GEM_PERSONAS.map((gem) => {
                            const selected = activeGemId === gem.id;
                            return (
                              <button
                                key={gem.id}
                                type="button"
                                onClick={() => {
                                  setActiveGemId(gem.id);
                                  setShowToolsMenu(false);
                                  if (settings.soundEffects) playUiSound('click');
                                }}
                                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer text-left truncate ${
                                  selected
                                    ? 'bg-indigo-600 text-white'
                                    : isLight
                                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                    : 'bg-slate-800/70 hover:bg-slate-700 text-slate-200'
                                }`}
                                title={gem.desc}
                              >
                                <span>{gem.emoji}</span>
                                <span className="truncate">{gem.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Web Search Toggle — Always Visible */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isFreeTimeLocked) {
                        onTriggerFreeTimeNotice?.('Web Search');
                        return;
                      }
                      setIsWebSearchActive((prev) => !prev);
                      if (settings.soundEffects) playUiSound('click');
                    }}
                    className={`h-8 px-2 sm:px-2.5 rounded-full text-xs font-medium flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                      isFreeTimeLocked
                        ? 'opacity-45 text-slate-400'
                        : isWebSearchActive
                        ? isLight
                          ? 'bg-slate-900 text-white'
                          : 'bg-lime-300/20 text-lime-200 ring-1 ring-lime-300/40'
                        : isLight
                        ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                        : 'text-teal-100/75 hover:text-white hover:bg-white/10'
                    }`}
                    title={
                      isFreeTimeLocked
                        ? 'Your free time has been completed, sorry... Only Chat is available.'
                        : 'Toggle Web Search Grounding'
                    }
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[11px] font-medium">Search</span>
                  </button>

                  {inputText.trim().length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${
                        isLight ? 'bg-emerald-50 text-emerald-700' : 'bg-white/10 text-lime-200/85'
                      }`}
                      title="Your text area draft is saved automatically"
                    >
                      <Check className="w-2.5 h-2.5" />
                      <span>Saved</span>
                    </span>
                  )}
                </div>

                {/* Right Controls: Enhance Prompt + Voice Mic + Live Voice Mode + Crisp White Arrow Submit */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {inputText.trim().length > 3 && (
                    <button
                      type="button"
                      onClick={handleEnhancePrompt}
                      disabled={isEnhancing}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isLight
                          ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                          : 'text-lime-200/85 hover:text-lime-200 hover:bg-white/10'
                      }`}
                      title="Enhance prompt automatically"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
                    </button>
                  )}

                  {/* Voice Dictation Mic Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isFreeTimeLocked) {
                        onTriggerFreeTimeNotice?.('Voice Dictation');
                        return;
                      }
                      if (isRecording) stopRecordingAndSend();
                      else startRecording();
                    }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isFreeTimeLocked
                        ? 'opacity-45 text-slate-400'
                        : isRecording
                        ? 'text-lime-200 bg-lime-400/20 ring-2 ring-lime-300/50 animate-pulse'
                        : isLight
                        ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                        : 'text-teal-100/70 hover:text-white hover:bg-white/10'
                    }`}
                    title={
                      isFreeTimeLocked
                        ? 'Your free time has been completed, sorry... Only Chat is available.'
                        : isRecording
                        ? 'Stop & send voice message'
                        : 'Dictate with voice'
                    }
                  >
                    <Mic className={`w-4 h-4 ${isRecording ? 'animate-bounce' : ''}`} />
                  </button>

                  {/* Live Voice Conversation Button */}
                  <button
                    type="button"
                    onClick={onOpenVoiceMode}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                      isLight
                        ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                        : 'text-teal-100/70 hover:text-white hover:bg-white/10'
                    }`}
                    title="Start Live Voice Conversation"
                  >
                    <AudioLines className="w-4 h-4" />
                  </button>

                  {/* Iconic Circular Crisp White Right-Arrow Submit Button */}
                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    disabled={
                      isProcessingFiles ||
                      (!inputText.trim() &&
                        attachedImages.length === 0 &&
                        attachedFiles.length === 0 &&
                        attachedVideos.length === 0 &&
                        attachedAudioFiles.length === 0)
                    }
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-all disabled:opacity-45 active:scale-95 cursor-pointer flex items-center justify-center shrink-0 shadow-md ${
                      isLight
                        ? 'bg-[#0a1414] hover:bg-slate-800 text-white'
                        : 'bg-white hover:bg-lime-200 text-[#051a1d]'
                    }`}
                    title="Ask LE FLOU"
                  >
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
                </div>
              </div>

              {/* Quiet Unboxed Context Line (Space · Auto-routing · Memory) */}
              <div
                className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-5 text-xs ${
                  isLight ? 'text-slate-600' : 'text-teal-100/65'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenAskDrawer?.('spaces')}
                  className="hover:underline cursor-pointer font-medium"
                >
                  Space: {activeSpaceName}
                </button>
                <span aria-hidden="true">·</span>
                <span>Auto-routing active</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onOpenAskDrawer?.('memory')}
                  className="hover:underline cursor-pointer"
                >
                  Memory ({activeMemoryCount})
                </button>
              </div>
            </div>

            {/* Iconic Vertical-Pill Outlined Down Arrow Cue (Matching Screenshot Bottom Center) */}
            <div className="w-full flex flex-col items-center pt-6 pb-2">
              <button
                type="button"
                onClick={() => setShowQuickStarters((prev) => !prev)}
                className={`w-9 h-12 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                  isLight
                    ? 'border-slate-400/70 text-slate-700 hover:border-slate-950 hover:text-slate-950'
                    : 'border-white/45 text-white/85 hover:border-lime-200 hover:text-white'
                }`}
                title={showQuickStarters ? 'Hide quick ideas' : 'Explore quick ideas'}
                aria-label={showQuickStarters ? 'Hide quick ideas' : 'Explore quick ideas'}
              >
                <ArrowDown
                  className={`w-4 h-4 stroke-[1.75] transition-transform duration-200 ${
                    showQuickStarters ? 'rotate-180' : ''
                  }`}
                />
              </button>

            {showQuickStarters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5 w-full animate-in fade-in slide-in-from-top-2 duration-200">
                {[
                  {
                    title: 'Analyze & compare data',
                    prompt: 'Analyze monthly SaaS revenue growth (Jan 12k, Feb 18k, Mar 24k, Apr 31k) with a table and forecast.',
                  },
                  {
                    title: 'Brainstorm fresh concepts',
                    prompt: 'Brainstorm 5 standout launch ideas for an eco-friendly smart water bottle.',
                  },
                  {
                    title: 'Open Forge Studio',
                    prompt: '__OPEN_FORGE__',
                  },
                  {
                    title: 'Fact-check & research',
                    prompt: 'Give me a crisp executive briefing on the latest breakthroughs in solid-state batteries.',
                  },
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => {
                      if (item.prompt === '__OPEN_FORGE__') {
                        onChangeWorkspaceMode?.('work');
                      } else {
                        onSendMessage(item.prompt);
                      }
                    }}
                    className={`px-4 py-3 rounded-2xl border text-left text-xs transition-all cursor-pointer ${
                      isLight
                        ? 'bg-[#FFFDF8]/95 border-[#E5DEC9] text-[#231E18] hover:border-[#C99B3B]'
                        : 'bg-[#062025]/85 border-teal-400/20 text-teal-50 hover:border-lime-300/50'
                    }`}
                  >
                    <div className="font-semibold">{item.title}</div>
                  </button>
                ))}
              </div>
            )}

              {/* Quiet Arkeon Studios Footer */}
              <div className="pt-5 text-center">
                <span className={`text-[11px] font-mono tracking-wide ${isLight ? 'text-slate-500' : 'text-teal-200/45'}`}>
                  Arkeon Studios
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Conversation Messages */
          <div className="max-w-3xl mx-auto w-full space-y-7 pb-4">
            {messages.map((message) => {
              const isUser = message.role === 'user';
              const isSpeaking = currentlySpeakingId === message.id;
              const extractedCanvas = !isUser ? extractCodeForCanvas(message.text) : null;
              const isThinkingOpen = expandedThinking[message.id];

              return (
                <div
                  key={message.id}
                  className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Assistant Avatar */}
                  {!isUser && (
                    <div className="shrink-0 mt-0.5">
                      <NexaLogo size="sm" theme={settings.themeMode} />
                    </div>
                  )}

                  {/* Message Bubble Container */}
                  <div
                    className={`flex flex-col ${
                      isUser ? 'max-w-[85%] sm:max-w-[75%] items-end' : 'flex-1 min-w-0 items-start'
                    }`}
                  >
                    {/* User Attached Images */}
                    {message.images && message.images.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {message.images.map((img, idx) => (
                          <div
                            key={idx}
                            onClick={() => onOpenImageModal(img, 'Attached image')}
                            className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-700 cursor-pointer hover:opacity-90 transition-opacity"
                          >
                            <img
                              src={img}
                              alt="Uploaded attachment"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                              <Maximize2 className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* User Attached Videos */}
                    {message.videos && message.videos.length > 0 && (
                      <div className="flex flex-col gap-2 mb-2.5 w-full max-w-sm">
                        {message.videos.map((vid, idx) => (
                          <div key={idx} className="rounded-xl overflow-hidden border border-slate-700 bg-black shadow-md">
                            <video src={vid.url} controls playsInline className="w-full max-h-56 object-contain" />
                            <div className="px-2.5 py-1.5 bg-slate-900 flex items-center justify-between text-xs text-slate-300">
                              <span className="truncate font-medium">{vid.name}</span>
                              <span className="text-[10px] text-slate-500 shrink-0 ml-2">{vid.size}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* User Attached Audio Files */}
                    {message.audioFiles && message.audioFiles.length > 0 && (
                      <div className="flex flex-col gap-2 mb-2.5 w-full max-w-sm">
                        {message.audioFiles.map((aud, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex flex-col gap-1 shadow-md">
                            <div className="flex items-center justify-between text-xs text-slate-300">
                              <span className="truncate font-medium">{aud.name}</span>
                              <span className="text-[10px] text-slate-500 shrink-0 ml-2">{aud.size}</span>
                            </div>
                            <audio src={aud.url} controls className="w-full h-8" />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* User Attached Document Files */}
                    {message.files && message.files.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {message.files.map((f, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                          >
                            <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="font-mono">{f.name}</span>
                            <span className="text-[10px] text-slate-500">({f.size})</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* User Audio Note Indicator */}
                    {message.isVoiceMessage && (
                      <div className="flex items-center gap-2 px-3 py-1.5 mb-2 rounded-lg bg-indigo-950/70 border border-indigo-700/50 text-indigo-300 text-xs">
                        <Mic className="w-3.5 h-3.5" />
                        <span>Voice Message Note</span>
                      </div>
                    )}

                    {/* Dynamic Auto-Routed Mode Metadata (Clean Unboxed Text) */}
                    {!isUser && message.routedMode && (
                      <div className="mb-1.5 text-[11px] text-teal-600 dark:text-lime-300/80 font-medium">
                        Auto-routed · {message.routedMode.label}
                      </div>
                    )}

                    {/* Gemini / ChatGPT Thinking Process Collapsible */}
                    {!isUser && message.thinkingProcess && (
                      <div
                        className={`w-full mb-2.5 rounded-xl border p-2.5 transition-colors ${
                          isLight
                            ? 'border-indigo-200 bg-indigo-50/80 text-slate-800 shadow-xs'
                            : 'border-indigo-500/30 bg-slate-950/80 text-indigo-300'
                        }`}
                      >
                        <button
                          onClick={() => toggleThinking(message.id)}
                          className={`w-full flex items-center justify-between text-xs font-medium transition-colors ${
                            isLight ? 'text-indigo-900 hover:text-indigo-950' : 'text-indigo-300 hover:text-indigo-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Brain className={`w-3.5 h-3.5 animate-pulse ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                            <span>LE FLOU RESOLVE Deep Reasoning (Completed)</span>
                          </div>
                          {isThinkingOpen ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {isThinkingOpen && (
                          <div
                            className={`mt-2 pt-2 border-t text-xs leading-relaxed font-mono whitespace-pre-wrap ${
                              isLight
                                ? 'border-indigo-200/70 text-slate-800 bg-white/70 p-2.5 rounded-lg'
                                : 'border-slate-900 text-slate-400'
                            }`}
                          >
                            {message.thinkingProcess}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bubble Content - ChatGPT Clean Style with Inline User Edit */}
                    <div
                      className={`leading-relaxed text-sm sm:text-[15px] ${
                        isUser
                          ? editingMessageId === message.id
                            ? `p-3 rounded-2xl border w-full min-w-[260px] sm:min-w-[380px] ${
                                isLight ? 'bg-white border-indigo-400 text-slate-900' : 'bg-slate-900 border-indigo-500 text-white'
                              }`
                            : 'px-4 py-2.5 rounded-3xl bg-indigo-600 text-white font-medium shadow-xs'
                          : isLight
                          ? 'text-slate-900 w-full'
                          : 'text-slate-100 w-full'
                      }`}
                    >
                      {isUser ? (
                        editingMessageId === message.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={editingMessageText}
                              onChange={(e) => setEditingMessageText(e.target.value)}
                              rows={3}
                              className={`w-full rounded-xl p-2 text-sm resize-none focus:outline-hidden border ${
                                isLight
                                  ? 'bg-slate-50 border-slate-200 text-slate-900'
                                  : 'bg-slate-950 border-slate-700 text-white'
                              }`}
                            />
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMessageId(null);
                                  setEditingMessageText('');
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                                  isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                }`}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const nextText = editingMessageText.trim();
                                  if (!nextText) return;
                                  setEditingMessageId(null);
                                  setEditingMessageText('');
                                  if (onEditMessage) {
                                    await onEditMessage(message.id, nextText);
                                  } else {
                                    setInputText(nextText);
                                  }
                                }}
                                className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                              >
                                Save &amp; Send
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{message.text}</p>
                        )
                      ) : (
                        <MarkdownRenderer content={message.text} isLight={isLight} />
                      )}

                      {/* Generated Image Showcase Card */}
                      {message.generatedImage && (
                        <div
                          className={`mt-3.5 rounded-2xl overflow-hidden border p-3 ${
                            isLight ? 'border-slate-300 bg-slate-50' : 'border-slate-800 bg-slate-950/80 shadow-xl'
                          }`}
                        >
                          <div className="relative group rounded-xl overflow-hidden bg-black/40 flex items-center justify-center">
                            <img
                              src={message.generatedImage.url}
                              alt={message.generatedImage.prompt || 'Generated AI Visual'}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              onClick={() =>
                                onOpenImageModal(
                                  message.generatedImage!.url,
                                  message.generatedImage!.prompt || 'Generated AI Visual'
                                )
                              }
                              className="w-full max-h-[500px] object-contain rounded-xl cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.01]"
                            />
                            <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenImageModal(
                                    message.generatedImage!.url,
                                    message.generatedImage!.prompt || 'Generated AI Visual'
                                  )
                                }
                                className="p-1.5 bg-black/75 hover:bg-black text-white rounded-lg text-xs cursor-pointer shadow-md backdrop-blur-xs transition-colors"
                                title="Expand Fullscreen"
                              >
                                <Maximize2 className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={message.generatedImage.url}
                                download={`le_flou_image_${Date.now()}.jpg`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 bg-black/75 hover:bg-black text-white rounded-lg text-xs cursor-pointer shadow-md backdrop-blur-xs transition-colors"
                                title="Download Image"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => onOpenImageStudio(message.generatedImage!.prompt)}
                                className="p-1.5 bg-indigo-600/85 hover:bg-indigo-600 text-white rounded-lg text-xs cursor-pointer shadow-md backdrop-blur-xs transition-colors"
                                title="Enlarge Visual"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between text-xs px-1">
                            <span className="italic truncate max-w-xs sm:max-w-md text-slate-300 font-medium">
                              "{message.generatedImage.prompt}"
                            </span>
                            <span className="font-mono text-[10px] text-indigo-400 font-semibold shrink-0 ml-2">
                              {message.generatedImage.aspectRatio || '1:1'} · {message.generatedImage.style || 'Photorealistic'}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Interactive Presentation Deck with Direct Click-to-Edit & PPTX Export */}
                      {message.presentationDeck && (
                        <InChatMessagePresentationDeck
                          deck={message.presentationDeck}
                          isLight={isLight}
                          soundEffects={settings.soundEffects}
                          onUpdateDeck={(updatedDeck) =>
                            onUpdateMessage?.(message.id, { presentationDeck: updatedDeck })
                          }
                        />
                      )}

                      {/* Interactive Vector Logo with Live Palette, Click-to-Edit & Direct Download */}
                      {message.generatedLogo && (
                        <InChatMessageLogo
                          logo={message.generatedLogo}
                          isLight={isLight}
                          soundEffects={settings.soundEffects}
                          onUpdateLogo={(updatedLogo) =>
                            onUpdateMessage?.(message.id, { generatedLogo: updatedLogo })
                          }
                        />
                      )}

                      {/* Web Grounding Citations */}
                      {message.citations && message.citations.length > 0 && (
                        <div
                          className={`mt-3 pt-2.5 border-t text-xs ${
                            isLight ? 'border-slate-200' : 'border-slate-800/80'
                          }`}
                        >
                          <div
                            className={`flex items-center gap-1.5 mb-1.5 font-semibold ${
                              isLight ? 'text-slate-900' : 'text-slate-300'
                            }`}
                          >
                            <Globe className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-cyan-400'}`} />
                            <span>Web References</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {message.citations.map((c, i) => (
                              <a
                                key={i}
                                href={c.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] transition-colors ${
                                  isLight
                                    ? 'bg-slate-100 border-slate-300 hover:border-slate-400 text-slate-800 hover:text-indigo-600'
                                    : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
                                }`}
                              >
                                <span className="truncate max-w-[140px] font-medium">{c.title}</span>
                                <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Bar - ChatGPT & Gemini Full Controls */}
                    <div
                      className={`flex flex-wrap items-center gap-1.5 mt-1.5 text-xs ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {isUser ? (
                        <button
                          onClick={() => {
                            setEditingMessageId(message.id);
                            setEditingMessageText(message.text);
                          }}
                          className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                            isLight
                              ? 'text-slate-600 hover:text-indigo-600 hover:bg-slate-200/80'
                              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                          }`}
                          title="Edit & resend prompt inline"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span className="text-[11px]">Edit</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleSpeak(message)}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                              isSpeaking
                                ? isLight ? 'text-indigo-600 font-semibold' : 'text-indigo-400 font-medium'
                                : isLight
                                ? 'text-slate-700 hover:text-indigo-600 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                            }`}
                            title={isSpeaking ? 'Stop voice' : 'Listen to response'}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className={`w-3 h-3 animate-pulse ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                                <span className="text-[11px]">Speaking...</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                <span className="text-[11px]">Listen</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleCopy(message.id, message.text)}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                              isLight
                                ? 'text-slate-700 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                            }`}
                            title="Copy text"
                          >
                            {copiedId === message.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-[11px] text-emerald-600 font-semibold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span className="text-[11px]">Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() =>
                              setMessageFeedback((prev) => ({
                                ...prev,
                                [message.id]: prev[message.id] === 'up' ? null : 'up',
                              }))
                            }
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              messageFeedback[message.id] === 'up'
                                ? 'text-emerald-400 bg-emerald-500/15'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                            }`}
                            title="Good response"
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() =>
                              setMessageFeedback((prev) => ({
                                ...prev,
                                [message.id]: prev[message.id] === 'down' ? null : 'down',
                              }))
                            }
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              messageFeedback[message.id] === 'down'
                                ? 'text-rose-400 bg-rose-500/15'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                            }`}
                            title="Needs improvement"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>

                          <button
                            onClick={onRegenerate}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                              isLight
                                ? 'text-slate-700 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                            }`}
                            title="Regenerate response"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span className="text-[11px]">Retry</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onOpenCanvas(
                                extractedCanvas || {
                                  id: 'canvas_' + message.id,
                                  title: 'Co-Write Document',
                                  language: 'markdown',
                                  code: message.text,
                                }
                              )
                            }
                            className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                              isLight
                                ? 'text-teal-700 hover:bg-teal-50'
                                : 'text-lime-300 hover:bg-white/10'
                            }`}
                            title="Open in side-by-side Canvas co-editor"
                          >
                            <Code className="w-3 h-3" />
                            <span className="text-[11px] font-semibold">Canvas</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => downloadAsCsvSpreadsheet(message.text, 'le_flou_sheet')}
                            className={`px-2 py-0.5 rounded text-[11px] transition-colors cursor-pointer ${
                              isLight
                                ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-white/10'
                            }`}
                            title="Export as Spreadsheet (.csv)"
                          >
                            CSV
                          </button>

                          <button
                            type="button"
                            onClick={() => downloadTextAsPptxDeck(message.text, session?.title || 'LE FLOU Deck')}
                            className={`px-2 py-0.5 rounded text-[11px] transition-colors cursor-pointer ${
                              isLight
                                ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-white/10'
                            }`}
                            title="Export as PowerPoint (.pptx)"
                          >
                            PPTX
                          </button>

                          <button
                            type="button"
                            onClick={() => downloadAsCleanMarkdown(message.text, session?.title || 'le_flou_note')}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                              isLight
                                ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/80'
                                : 'text-slate-400 hover:text-white hover:bg-white/10'
                            }`}
                            title="Export as Markdown (.md)"
                          >
                            <Download className="w-3 h-3" />
                            <span className="text-[11px]">MD</span>
                          </button>

                          {onQuickSaveReminder && (
                            <button
                              type="button"
                              onClick={() => onQuickSaveReminder(message.text.slice(0, 120))}
                              className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                isLight
                                  ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/80'
                                  : 'text-slate-400 hover:text-lime-300 hover:bg-white/10'
                              }`}
                              title="Schedule follow-up reminder"
                            >
                              <Bell className="w-3 h-3" />
                              <span className="text-[11px]">Remind</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {/* Proactive Suggested Next Steps (below latest assistant message) */}
                    {!isUser &&
                      message.id === messages[messages.length - 1]?.id &&
                      !isLoading &&
                      message.suggestedFollowUps &&
                      message.suggestedFollowUps.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-white/8 w-full space-y-1.5">
                          <div className="text-[11px] font-medium text-slate-400">
                            Suggested next steps
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {message.suggestedFollowUps.map((nextStep, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => onSendMessage(nextStep)}
                                className={`px-3 py-1.5 rounded-xl border text-xs text-left transition-all cursor-pointer active:scale-98 ${
                                  isLight
                                    ? 'bg-white border-slate-200 text-slate-700 hover:border-teal-600'
                                    : 'bg-[#072025] border-teal-500/20 text-teal-100 hover:border-lime-400/50 hover:text-white'
                                }`}
                              >
                                {nextStep}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3.5 justify-start">
                <div className="shrink-0 mt-0.5">
                  <NexaLogo size="sm" theme={settings.themeMode} />
                </div>
                <div
                  className={`px-4 py-3 rounded-2xl rounded-bl-xs flex items-center gap-2 border shadow-xs ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-800'
                      : 'bg-[#0f1423] border-slate-800/80 text-slate-200'
                  }`}
                >
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:0.15s]" />
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.3s]" />
                  <span
                    className={`text-xs font-mono ml-2 ${
                      isLight ? 'text-slate-800 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    LE FLOU is thinking...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Dock Area (Active during conversation) */}
      {messages.length > 0 && (
        <div
          className={`shrink-0 px-3 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-4 border-t backdrop-blur-xl transition-colors ${
            isLight ? 'border-slate-200 bg-white/95' : 'border-cyan-500/15 bg-[#040712]/90'
          }`}
        >
        <div className="max-w-3xl mx-auto">
          {/* File Processing Indicator */}
          {isProcessingFiles && (
            <div className="flex items-center gap-2 mb-2.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-300 animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Analyzing &amp; indexing uploaded file: <strong className="text-white">{processingFileName || 'file'}</strong>...</span>
            </div>
          )}

          {/* Attached Files & Images & Media Preview Strip */}
          {(attachedImages.length > 0 || attachedFiles.length > 0 || attachedVideos.length > 0 || attachedAudioFiles.length > 0) && (
            <div className="flex items-center gap-2 mb-2.5 overflow-x-auto pb-1">
              {attachedImages.map((img, i) => (
                <div key={i} className="relative group shrink-0 w-14 h-14 rounded-lg overflow-hidden border border-indigo-500/50">
                  <img src={img} alt="Attached" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeAttachedImage(i)}
                    className="absolute top-0.5 right-0.5 p-0.5 bg-black/70 hover:bg-black text-white rounded text-xs"
                    title="Remove image"
                  >
                    ×
                  </button>
                </div>
              ))}
              {attachedVideos.map((v, i) => (
                <div key={i} className="relative shrink-0 px-2.5 py-1.5 rounded-lg bg-indigo-950/80 border border-indigo-700/60 text-xs text-indigo-200 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="truncate max-w-[120px] font-medium">{v.name}</span>
                  <span className="text-[10px] text-indigo-400/80">({v.size})</span>
                  <button
                    onClick={() => removeAttachedVideo(i)}
                    className="text-indigo-400 hover:text-white ml-1 font-bold"
                    title="Remove video"
                  >
                    ×
                  </button>
                </div>
              ))}
              {attachedAudioFiles.map((a, i) => (
                <div key={i} className="relative shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-700/60 text-xs text-emerald-200 flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate max-w-[120px] font-medium">{a.name}</span>
                  <span className="text-[10px] text-emerald-400/80">({a.size})</span>
                  <button
                    onClick={() => removeAttachedAudioFile(i)}
                    className="text-emerald-400 hover:text-white ml-1 font-bold"
                    title="Remove audio"
                  >
                    ×
                  </button>
                </div>
              ))}
              {attachedFiles.map((f, i) => (
                <div key={i} className="relative shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="truncate max-w-[120px]">{f.name}</span>
                  <button
                    onClick={() => removeAttachedFile(i)}
                    className="text-slate-400 hover:text-white ml-1"
                    title="Remove file"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Voice Recording Floating Status Bar */}
          {isRecording && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-emerald-500/40 shadow-lg shadow-emerald-500/10 mb-2 animate-in fade-in slide-in-from-bottom-1">
              <div className="flex items-center gap-2.5">
                <div className="relative flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping absolute" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                </div>
                <span className="text-xs font-semibold text-emerald-300">
                  Listening to voice... Speak now!
                </span>
                <span className="text-xs font-mono text-emerald-400 font-bold ml-1">
                  0:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={cancelRecording}
                  className="px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={stopRecordingAndSend}
                  className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer shadow-sm shadow-emerald-600/30"
                >
                  <Send className="w-3 h-3" />
                  <span>Done &amp; Send</span>
                </button>
              </div>
            </div>
          )}

          {/* Floating Stop Generating Button while streaming */}
          {isLoading && (
            <div className="flex items-center justify-center gap-2 mb-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
              <button
                type="button"
                onClick={() => {
                  if (settings.soundEffects) playUiSound('click');
                  if (onStopGeneration) onStopGeneration();
                }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-rose-600/90 hover:bg-rose-600 text-white shadow-lg shadow-rose-950/40 border border-rose-400/40 backdrop-blur-xs transition-all active:scale-95 cursor-pointer"
                title="Stop generating response immediately"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop generating</span>
              </button>
            </div>
          )}

          {/* Guest 2-Message Trial Indicator Banner */}
          {isGuest && (
            <div className="flex items-center justify-between px-3.5 py-1.5 mb-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  Free Guest Trial:{' '}
                  <strong>{Math.max(0, 2 - guestChatCount)} message{2 - guestChatCount === 1 ? '' : 's'} remaining</strong>
                </span>
              </div>
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-[11px] font-bold text-amber-300 hover:text-white underline cursor-pointer"
                >
                  Sign in with Gmail
                </button>
              )}
            </div>
          )}

          {/* Chat Rollover Notice Banner (after auto-switching past 50 messages) */}
          {chatRolloverNotice && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 mb-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-[#07262b] border-lime-400/35 text-lime-100'
              }`}
            >
              <span className="flex-1 min-w-[180px] leading-snug">{chatRolloverNotice}</span>
              <div className="flex items-center gap-2 shrink-0">
                {onOpenSubscription && (
                  <button
                    type="button"
                    onClick={onOpenSubscription}
                    className="px-2.5 py-1 rounded-full bg-lime-300 hover:bg-lime-200 text-slate-950 font-bold text-[11px] cursor-pointer"
                  >
                    Subscribe
                  </button>
                )}
                {onDismissRolloverNotice && (
                  <button
                    type="button"
                    onClick={onDismissRolloverNotice}
                    className="p-1 rounded-full hover:bg-white/10 cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 50-Message Free Chat Limit Notice (Hidden for Subscribers who enjoy unlimited messages in the same chat) */}
          {!isTemporaryChat && !isSubscribed && messages.length >= freeChatLimit && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 mb-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-amber-500/12 border-amber-400/35 text-amber-100'
              }`}
            >
              <span className="flex-1 min-w-[200px] leading-snug">
                <strong>{messages.length}/{freeChatLimit} messages reached</strong> — Sending will automatically continue in a fresh next chat, or subscribe to stay in this chat itself.
              </span>
              {onOpenSubscription && (
                <button
                  type="button"
                  onClick={onOpenSubscription}
                  className="px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] cursor-pointer shrink-0"
                >
                  Subscribe
                </button>
              )}
            </div>
          )}

          {!isTemporaryChat && !isSubscribed && messages.length >= freeChatLimit - 10 && messages.length < freeChatLimit && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 mb-2 rounded-xl border text-[11px] ${
                isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <span>
                {messages.length}/{freeChatLimit} Free messages in this chat (switches to next chat after {freeChatLimit})
              </span>
              {onOpenSubscription && (
                <button
                  type="button"
                  onClick={onOpenSubscription}
                  className="font-bold text-teal-600 dark:text-lime-300 hover:underline cursor-pointer"
                >
                  Subscribe for unlimited
                </button>
              )}
            </div>
          )}

          {/* Sleek Compact ChatGPT-Style Docked Composer */}
          <div
            className={`relative rounded-[24px] sm:rounded-[26px] border px-2.5 sm:px-3.5 py-2 backdrop-blur-xl transition-all ${
              isLight
                ? 'border-[#E5DEC9] bg-[#FFFDF8]/95 shadow-lg shadow-[#231E18]/8 focus-within:border-[#C99B3B] focus-within:ring-2 focus-within:ring-[#C99B3B]/20'
                : 'futuristic-composer-dark border-transparent'
            }`}
          >
            {/* Active AI Tool / Gem Persona Badge */}
            {(activeTool !== 'none' || activeGemId !== 'default') && (
              <div
                className={`flex items-center justify-between gap-2 px-3 py-1.5 mb-2 rounded-xl border text-xs transition-all animate-in fade-in duration-150 ${
                  activeTool === 'deep-research'
                    ? isLight ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
                    : activeTool === 'study'
                    ? isLight ? 'bg-amber-50 text-amber-900 border-amber-300' : 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                    : activeTool === 'translator'
                    ? isLight ? 'bg-cyan-50 text-cyan-900 border-cyan-300' : 'bg-cyan-500/15 text-cyan-200 border-cyan-500/30'
                    : activeTool === 'image'
                    ? isLight ? 'bg-fuchsia-50 text-fuchsia-900 border-fuchsia-300' : 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-500/30'
                    : isLight
                    ? 'bg-indigo-50 text-indigo-900 border-indigo-300'
                    : 'bg-cyan-500/15 text-cyan-200 border-cyan-500/30'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  {activeTool === 'translator' && <Languages className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                  {activeTool === 'image' && <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />}
                  {activeTool === 'deep-research' && <Microscope className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  {activeTool === 'reason' && <Brain className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                  {activeTool === 'study' && <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  {activeTool === 'canvas' && <Code className="w-3.5 h-3.5 text-violet-400 shrink-0" />}
                  {activeTool === 'none' && activeGemId !== 'default' && <Bot className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}

                  <span className="font-bold truncate">
                    {activeTool === 'translator' && 'Translator'}
                    {activeTool === 'image' && 'Image Gen'}
                    {activeTool === 'deep-research' && 'Deep Research'}
                    {activeTool === 'reason' && 'Deep Thinking'}
                    {activeTool === 'study' && 'Study & Learn Tutor'}
                    {activeTool === 'canvas' && 'Canvas Workspace'}
                    {activeTool === 'none' && activeGemId !== 'default' && `${activeGem.emoji} ${activeGem.name}`}
                  </span>

                  {activeTool !== 'none' && activeGemId !== 'default' && (
                    <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-semibold">
                      {activeGem.emoji} {activeGem.name}
                    </span>
                  )}

                  {activeTool === 'translator' && (
                    <select
                      value={translatorTargetLang}
                      onChange={(e) => setTranslatorTargetLang(e.target.value)}
                      className={`text-[11px] font-semibold rounded-lg px-1.5 py-0.5 border cursor-pointer ${
                        isLight
                          ? 'bg-white border-cyan-300 text-cyan-900'
                          : 'bg-slate-900 border-cyan-500/40 text-cyan-200'
                      }`}
                    >
                      <option value="Spanish">Spanish 🇪🇸</option>
                      <option value="French">French 🇫🇷</option>
                      <option value="German">German 🇩🇪</option>
                      <option value="Tamil">Tamil 🇮🇳</option>
                      <option value="Hindi">Hindi 🇮🇳</option>
                      <option value="Japanese">Japanese 🇯🇵</option>
                      <option value="Chinese">Mandarin 🇨🇳</option>
                      <option value="Arabic">Arabic 🇸🇦</option>
                      <option value="Portuguese">Portuguese 🇵🇹</option>
                      <option value="Telugu">Telugu 🇮🇳</option>
                      <option value="Kannada">Kannada 🇮🇳</option>
                    </select>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTool('none');
                    setActiveGemId('default');
                    if (settings.soundEffects) playUiSound('click');
                  }}
                  className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-inherit cursor-pointer shrink-0"
                  title="Clear active mode"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {isFreeTimeLocked && (
              <div
                className={`flex items-center justify-between gap-2 px-3 py-1.5 mb-2 rounded-xl text-xs border ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-amber-500/10 border-amber-400/25 text-amber-100'
                }`}
              >
                <span className="truncate font-medium">
                  ⏳ Your free time has been completed, sorry... Only Chat is available right now.
                </span>
                <button
                  type="button"
                  onClick={() => onTriggerFreeTimeNotice?.('Your Free Plan')}
                  className="px-2.5 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shrink-0 cursor-pointer"
                >
                  Upgrade
                </button>
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              placeholder={
                isFreeTimeLocked
                  ? 'Free Chat is open! Type anything to chat with LE FLOU...'
                  : getDynamicPlaceholder()
              }
              rows={1}
              className={`w-full bg-transparent text-sm sm:text-[15px] px-2 py-0.5 min-h-[28px] max-h-[112px] resize-none focus:outline-hidden leading-snug ${
                isLight
                  ? 'text-slate-900 placeholder-slate-400'
                  : 'text-slate-100 placeholder-slate-500'
              }`}
            />

            {/* Single Clean Uncongested Toolbar Row */}
            <div className="flex items-center justify-between gap-1 sm:gap-1.5 pt-1.5 mt-0.5 border-t border-white/5">
              {/* Left Controls: Plus (Upload) + AI Tools + Web Search + Mode */}
              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                {/* Plus Button: turns into 'x' when clicked */}
                <div className="relative" ref={dockedAttachMenuRef}>
                  <button
                    type="button"
                    onClick={() => {
                      if (isFreeTimeLocked) {
                        onTriggerFreeTimeNotice?.('File & Media Uploads');
                        return;
                      }
                      if (settings.soundEffects) playUiSound('click');
                      setShowAttachMenu((prev) => !prev);
                      setShowToolsMenu(false);
                    }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95 ${
                      isFreeTimeLocked
                        ? 'opacity-45 text-slate-400 border border-white/10'
                        : showAttachMenu
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : isLight
                        ? 'text-indigo-700 bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200'
                        : 'text-indigo-300 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30'
                    }`}
                    title={
                      isFreeTimeLocked
                        ? 'Your free time has been completed, sorry... Only Chat is available.'
                        : showAttachMenu
                        ? 'Close menu'
                        : 'Upload video, audio, image, files'
                    }
                  >
                    <Plus
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showAttachMenu ? 'rotate-45 text-rose-400' : 'text-indigo-400'
                      }`}
                    />
                  </button>

                  {/* Expandable Upload Menu (Video, Audio, Image, File) */}
                  {showAttachMenu && (
                    <div
                      className={`absolute bottom-full mb-2 left-0 w-64 rounded-2xl shadow-2xl border p-2 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150 ${
                        isLight
                          ? 'bg-[#FFFDF8]/95 border-[#E5DEC9] text-[#231E18] shadow-[#231E18]/15'
                          : 'bg-[#0f1423]/95 border-slate-700/80 text-slate-100 shadow-black/80'
                      }`}
                    >
                      <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold border-b border-white/5 mb-1 flex items-center justify-between">
                        <span>Upload Media &amp; Files</span>
                        <span className="text-[9px] text-indigo-400 lowercase">Tap to upload</span>
                      </div>

                      {/* 1. Upload Video */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowAttachMenu(false);
                          if (settings.soundEffects) playUiSound('click');
                          videoInputRef.current?.click();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                          isLight ? 'hover:bg-violet-50 text-slate-800' : 'hover:bg-violet-500/10 text-slate-100'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Video className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold group-hover:text-violet-400 transition-colors">Upload Video</div>
                          <div className="text-[10px] text-slate-400 truncate">MP4, WebM, MOV clips</div>
                        </div>
                      </button>

                      {/* 2. Upload Audio */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowAttachMenu(false);
                          if (settings.soundEffects) playUiSound('click');
                          audioFileInputRef.current?.click();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                          isLight ? 'hover:bg-pink-50 text-slate-800' : 'hover:bg-pink-500/10 text-slate-100'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-pink-500/15 text-pink-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Music className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold group-hover:text-pink-400 transition-colors">Upload Audio</div>
                          <div className="text-[10px] text-slate-400 truncate">MP3, WAV, M4A, OGG tracks</div>
                        </div>
                      </button>

                      {/* 3. Upload Image */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowAttachMenu(false);
                          if (settings.soundEffects) playUiSound('click');
                          fileInputRef.current?.click();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                          isLight ? 'hover:bg-cyan-50 text-slate-800' : 'hover:bg-cyan-500/10 text-slate-100'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold group-hover:text-cyan-400 transition-colors">Upload Image</div>
                          <div className="text-[10px] text-slate-400 truncate">PNG, JPG, WEBP, GIF photos</div>
                        </div>
                      </button>

                      {/* 4. Upload File (All Documents / Code) */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowAttachMenu(false);
                          if (settings.soundEffects) playUiSound('click');
                          docInputRef.current?.click();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer group ${
                          isLight ? 'hover:bg-indigo-50 text-slate-800' : 'hover:bg-indigo-500/10 text-slate-100'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Upload className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold group-hover:text-indigo-400 transition-colors">Upload File</div>
                          <div className="text-[10px] text-slate-400 truncate">PDF, DOCX, XLSX, Code, Data</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                {/* AI Studio Tools Button (Deep Research, Thinking, Study, Canvas, Image Gen, Translator) */}
                <div className="relative" ref={dockedToolsMenuRef}>
                  <button
                    type="button"
                    onClick={() => {
                      if (isFreeTimeLocked) {
                        onTriggerFreeTimeNotice?.('AI Tools & Personas');
                        return;
                      }
                      setShowToolsMenu((prev) => !prev);
                      setShowAttachMenu(false);
                      if (settings.soundEffects) playUiSound('click');
                    }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95 ${
                      isFreeTimeLocked
                        ? 'opacity-45 text-slate-400 border border-white/10'
                        : showToolsMenu || activeTool !== 'none'
                        ? 'bg-gradient-to-r from-indigo-500/25 to-violet-500/25 text-indigo-300 border border-indigo-400/50 shadow-indigo-500/20'
                        : isLight
                        ? 'text-indigo-700 bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200'
                        : 'text-indigo-300 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30'
                    }`}
                    title={
                      isFreeTimeLocked
                        ? 'Your free time has been completed, sorry... Only Chat is available.'
                        : showToolsMenu
                        ? 'Close tools'
                        : 'AI Tools (Translator, Image Generator)'
                    }
                  >
                    <Wand2
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showToolsMenu ? 'rotate-12 text-amber-400' : 'text-indigo-400'
                      }`}
                    />
                  </button>

                  {/* Expandable ChatGPT & Gemini Tools + Gems Popover Menu */}
                  {showToolsMenu && (
                    <div
                      className={`absolute bottom-full mb-2 left-0 w-76 max-h-[380px] overflow-y-auto rounded-2xl shadow-2xl border p-2 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150 ${
                        isLight
                          ? 'bg-[#FFFDF8]/95 border-[#E5DEC9] text-[#231E18] shadow-[#231E18]/15'
                          : 'bg-[#0f1423]/95 border-slate-700/80 text-slate-100 shadow-black/80'
                      }`}
                    >
                      <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold border-b border-white/5 mb-1 flex items-center justify-between">
                        <span>AI Tools</span>
                        <span className="text-[9px] text-indigo-400">ChatGPT + Gemini</span>
                      </div>

                      {[
                        { id: 'deep-research' as ActiveChatTool, label: 'Deep Research', desc: 'Cited live multi-source research report', icon: Microscope, color: 'text-emerald-400 bg-emerald-500/15' },
                        { id: 'reason' as ActiveChatTool, label: 'Deep Thinking', desc: 'Step-by-step math, code & logic reasoning', icon: Brain, color: 'text-cyan-400 bg-cyan-500/15' },
                        { id: 'study' as ActiveChatTool, label: 'Study & Learn', desc: 'Interactive tutor with practice quizzes', icon: BookOpen, color: 'text-amber-400 bg-amber-500/15' },
                        { id: 'canvas' as ActiveChatTool, label: 'Canvas Workspace', desc: 'Side-by-side live code & document editor', icon: Code, color: 'text-violet-400 bg-violet-500/15' },
                        { id: 'image' as ActiveChatTool, label: 'Image Generator', desc: '4K photorealistic art & photos', icon: Sparkles, color: 'text-fuchsia-400 bg-fuchsia-500/15' },
                        { id: 'translator' as ActiveChatTool, label: 'Language Translator', desc: '10+ global languages & voice audio', icon: Languages, color: 'text-cyan-400 bg-cyan-500/15' },
                      ].map((tool) => {
                        const Icon = tool.icon;
                        const isSelected = activeTool === tool.id;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            onClick={() => {
                              setActiveTool(isSelected ? 'none' : tool.id);
                              setShowToolsMenu(false);
                              if (settings.soundEffects) playUiSound('pop');
                              textareaRef.current?.focus();
                            }}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer ${
                              isSelected
                                ? isLight ? 'bg-indigo-50 text-indigo-900' : 'bg-indigo-500/15 text-white'
                                : isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800/70 text-slate-100'
                            }`}
                          >
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tool.color}`}>
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold">{tool.label}</div>
                              <div className="text-[10px] text-slate-400 truncate">{tool.desc}</div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                          </button>
                        );
                      })}

                      <div className="px-2.5 pt-2.5 pb-1 mt-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold border-t border-white/5 flex items-center justify-between">
                        <span>Gems · Custom Personas</span>
                        <span className="text-[9px] text-violet-400">{activeGem.emoji} {activeGem.name}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 p-1">
                        {GEM_PERSONAS.map((gem) => {
                          const selected = activeGemId === gem.id;
                          return (
                            <button
                              key={gem.id}
                              type="button"
                              onClick={() => {
                                setActiveGemId(gem.id);
                                setShowToolsMenu(false);
                                if (settings.soundEffects) playUiSound('click');
                              }}
                              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer text-left truncate ${
                                selected
                                  ? 'bg-indigo-600 text-white'
                                  : isLight
                                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                  : 'bg-slate-800/70 hover:bg-slate-700 text-slate-200'
                              }`}
                              title={gem.desc}
                            >
                              <span>{gem.emoji}</span>
                              <span className="truncate">{gem.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Web Search Toggle — Always Visible on Every Device */}
                <button
                  type="button"
                  onClick={() => {
                    if (isFreeTimeLocked) {
                      onTriggerFreeTimeNotice?.('Web Search');
                      return;
                    }
                    setIsWebSearchActive((prev) => !prev);
                    if (settings.soundEffects) playUiSound('click');
                  }}
                  className={`h-8 px-2 sm:px-2.5 rounded-full text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                    isFreeTimeLocked
                      ? 'opacity-45 text-slate-400 border border-white/10'
                      : isWebSearchActive
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/45 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200'
                      : 'text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10'
                  }`}
                  title={
                    isFreeTimeLocked
                      ? 'Your free time has been completed, sorry... Only Chat is available.'
                      : 'Toggle Web Search Grounding'
                  }
                >
                  <Globe className={`w-3.5 h-3.5 shrink-0 ${isWebSearchActive ? 'text-cyan-300' : 'text-slate-400'}`} />
                  <span className="text-[11px] font-medium">Search</span>
                </button>

                {inputText.trim().length > 0 && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${
                      isLight ? 'bg-emerald-50 text-emerald-700' : 'bg-white/10 text-lime-200/85'
                    }`}
                    title="Your text area draft is saved automatically"
                  >
                    <Check className="w-2.5 h-2.5" />
                    <span>Saved</span>
                  </span>
                )}
              </div>

              {/* Right Controls: Enhance Prompt + Voice Mic + Live Voice Mode + Send */}
              <div className="flex items-center gap-1.5 shrink-0">
                {inputText.trim().length > 3 && !isLoading && (
                  <button
                    type="button"
                    onClick={handleEnhancePrompt}
                    disabled={isEnhancing}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isLight
                        ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                        : 'text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30'
                    }`}
                    title="Enhance prompt automatically"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
                  </button>
                )}

                {/* Voice Message Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (isFreeTimeLocked) {
                      onTriggerFreeTimeNotice?.('Voice Dictation');
                      return;
                    }
                    if (isRecording) stopRecordingAndSend();
                    else startRecording();
                  }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isFreeTimeLocked
                      ? 'opacity-45 text-slate-400 border border-white/10'
                      : isRecording
                      ? 'text-emerald-300 bg-emerald-500/25 ring-2 ring-emerald-500/50 animate-pulse'
                      : isLight
                      ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                      : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30'
                  }`}
                  title={
                    isFreeTimeLocked
                      ? 'Your free time has been completed, sorry... Only Chat is available.'
                      : isRecording
                      ? 'Stop & send voice message'
                      : 'Dictate with voice'
                  }
                >
                  <Mic className={`w-4 h-4 ${isRecording ? 'animate-bounce' : ''}`} />
                </button>

                {/* Live Voice Mode Button */}
                <button
                  type="button"
                  onClick={onOpenVoiceMode}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    isLight
                      ? 'bg-slate-900 hover:bg-slate-800 text-white'
                      : 'bg-slate-100 hover:bg-white text-slate-950'
                  }`}
                  title="Start Live Voice Conversation"
                >
                  <AudioLines className="w-4 h-4" />
                </button>

                {/* Send Button */}
                {isLoading ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (settings.soundEffects) playUiSound('click');
                      if (onStopGeneration) onStopGeneration();
                    }}
                    className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center transition-all shadow-sm shadow-rose-600/30 active:scale-95 cursor-pointer animate-pulse shrink-0"
                    title="Stop generating response"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    disabled={
                      isProcessingFiles ||
                      (!inputText.trim() &&
                        attachedImages.length === 0 &&
                        attachedFiles.length === 0 &&
                        attachedVideos.length === 0 &&
                        attachedAudioFiles.length === 0)
                    }
                    className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 disabled:from-slate-800 disabled:to-slate-800 text-white disabled:text-slate-500 transition-all disabled:opacity-40 shadow-[0_0_16px_rgba(34,211,238,0.3)] active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
                    title="Send message"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Arkeon Studios Brand Footer */}
          <div className="pt-2 text-center">
            <span className="text-[10px] text-slate-500/80 font-mono tracking-wide">
              Powered by <strong className="text-slate-400 font-semibold">Arkeon Studios</strong>
            </span>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
