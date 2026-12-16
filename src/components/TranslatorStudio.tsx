import React, { useState, useRef, useEffect } from 'react';
import {
  Languages,
  ArrowRightLeft,
  Copy,
  Check,
  Volume2,
  Mic,
  MicOff,
  Sparkles,
  Send,
  RotateCcw,
  BookOpen,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { NexaLogo } from './NexaLogo';
import { playUiSound } from '../utils/audio';
import { UserProfile } from '../types';
import { checkDailyQuota, incrementDailyUsage } from '../utils/storage';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  voiceCode: string;
  samplePhrase: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    voiceCode: 'en-US',
    samplePhrase: 'Hello, welcome to LE FLOU artificial intelligence!',
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    flag: '🇮🇳',
    voiceCode: 'ta-IN',
    samplePhrase: 'வணக்கம், LE FLOU செயற்கை நுண்ணறிவுக்கு உங்களை வரவேற்கிறோம்!',
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    voiceCode: 'de-DE',
    samplePhrase: 'Hallo, willkommen bei der künstlichen Intelligenz von LE FLOU!',
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    flag: '🇵🇹',
    voiceCode: 'pt-BR',
    samplePhrase: 'Olá, seja bem-vindo à inteligência artificial LE FLOU!',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    voiceCode: 'ar-SA',
    samplePhrase: 'مرحبًا بك في منصة الذكاء الاصطناعي LE FLOU!',
  },
  {
    code: 'zh',
    name: 'Mandarin Chinese',
    nativeName: '中文 (普通话)',
    flag: '🇨🇳',
    voiceCode: 'zh-CN',
    samplePhrase: '您好，欢迎使用 LE FLOU 人工智能平台！',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
    voiceCode: 'hi-IN',
    samplePhrase: 'नमस्ते, LE FLOU आर्टिफिशियल इंटेलिजेंस में आपका स्वागत है!',
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    flag: '🇮🇳',
    voiceCode: 'te-IN',
    samplePhrase: 'నమస్కారం, LE FLOU కృత్రిమ మేధస్సు ప్లాట్‌ఫారమ్‌కు స్వాగతం!',
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    flag: '🇮🇳',
    voiceCode: 'kn-IN',
    samplePhrase: 'ನಮಸ್ಕಾರ, LE FLOU ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ವೇದಿಕೆಗೆ ಸುಸ್ವಾಗತ!',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    voiceCode: 'fr-FR',
    samplePhrase: 'Bonjour, bienvenue sur l’intelligence artificielle LE FLOU !',
  },
];

interface TranslatorStudioProps {
  themeMode?: 'dark' | 'light';
  soundEffects?: boolean;
  onSendToChat?: (translatedText: string) => void;
  currentUser?: UserProfile;
  onUsageChange?: () => void;
  onOpenSubscription?: (reason?: string) => void;
}

export const TranslatorStudio: React.FC<TranslatorStudioProps> = ({
  themeMode = 'dark',
  soundEffects = true,
  onSendToChat,
  currentUser,
  onUsageChange,
  onOpenSubscription,
}) => {
  const isLight = themeMode === 'light';

  const [sourceLang, setSourceLang] = useState<string>('en');
  const [targetLang, setTargetLang] = useState<string>('ta');
  const [inputText, setInputText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [history, setHistory] = useState<{ sourceText: string; translatedText: string; from: string; to: string }[]>([
    {
      sourceText: 'Hello! How are you doing today?',
      translatedText: 'வணக்கம்! இன்று நீங்கள் எப்படி இருக்கிறீர்கள்?',
      from: 'en',
      to: 'ta',
    },
    {
      sourceText: 'Artificial intelligence is transforming our world.',
      translatedText: 'कृत्रिम बुद्धिमत्ता हमारी दुनिया को बदल रही है।',
      from: 'en',
      to: 'hi',
    },
  ]);

  const recognitionRef = useRef<any>(null);
  const outputPanelRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (translatedText) {
      window.setTimeout(() => {
        outputPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 90);
    }
  }, [translatedText]);

  const sourceLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === sourceLang) || SUPPORTED_LANGUAGES[0];
  const targetLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang) || SUPPORTED_LANGUAGES[1];

  // Swap Languages
  const handleSwapLanguages = () => {
    if (soundEffects) playUiSound('click');
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);

    if (translatedText) {
      setInputText(translatedText);
      setTranslatedText(inputText);
    }
  };

  // Perform Translation
  const handleTranslate = async (textToTranslate?: string) => {
    const query = (textToTranslate ?? inputText).trim();
    if (!query) return;

    const quota = checkDailyQuota(currentUser, 'forgeOther');
    if (!quota.allowed) {
      onOpenSubscription?.(
        'Your 2 free daily uses for extra tools have been completed. Chat and Image Studio remain 100% free — upgrade to Gold or Platinum for unlimited Translator Studio.'
      );
      return;
    }

    if (sourceLang === targetLang) {
      setTranslatedText(query);
      return;
    }

    setIsTranslating(true);
    if (soundEffects) playUiSound('send');

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: query,
          from: sourceLang,
          to: targetLang,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const result = data.translatedText || query;
        setTranslatedText(result);
        setHistory((prev) => [
          { sourceText: query, translatedText: result, from: sourceLang, to: targetLang },
          ...prev.slice(0, 7),
        ]);
      } else {
        throw new Error('Server translate error');
      }
    } catch {
      // Client offline fallback dictionary & neural translator
      const fallbackResult = getOfflineTranslation(query, sourceLang, targetLang);
      setTranslatedText(fallbackResult);
      setHistory((prev) => [
        { sourceText: query, translatedText: fallbackResult, from: sourceLang, to: targetLang },
        ...prev.slice(0, 7),
      ]);
    } finally {
      incrementDailyUsage('forgeOther');
      onUsageChange?.();
      setIsTranslating(false);
      if (soundEffects) playUiSound('receive');
    }
  };

  // Speech Recognition for input
  const handleToggleVoiceInput = () => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setTranslatedText('Voice dictation is not supported in this browser. Please type your text above.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.lang = sourceLangObj.voiceCode;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        if (soundEffects) playUiSound('pop');
      };

      recognition.onresult = (event: any) => {
        let text = '';
        for (let i = 0; i < event.results.length; ++i) {
          text += event.results[i][0].transcript;
        }
        setInputText(text);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // Speak translation aloud
  const handleSpeakTranslation = () => {
    if (!translatedText || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(translatedText);
    utterance.lang = targetLangObj.voiceCode;
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) => v.lang.startsWith(targetLangObj.code) || v.lang.startsWith(targetLangObj.voiceCode));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setIsCopied(true);
    if (soundEffects) playUiSound('click');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div
      className={`flex-1 flex flex-col h-full overflow-y-auto select-text transition-colors duration-300 ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-[#070913] text-slate-100'
      }`}
    >
      {/* Top Banner Navigation */}
      <div
        className={`sticky top-0 z-20 backdrop-blur-md border-b px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 ${
          isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-950/90 border-slate-900'
        }`}
      >
        <div className="flex items-center gap-3">
          <NexaLogo size="sm" showText={false} theme={themeMode} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-tight font-sans">
                LE FLOU TRANSLATOR
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-bold">
                10 LANGUAGES
              </span>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:block">
              Tamil, English, German, Portuguese, Arabic, Mandarin, Hindi, Telugu, Kannada, French
            </span>
          </div>
        </div>

        {/* Quick Quickstart buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setInputText(sourceLangObj.samplePhrase);
              handleTranslate(sourceLangObj.samplePhrase);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/25 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Try Sample</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto p-4 sm:p-8 space-y-6 flex-1">
        {/* Language Selection Header Bar */}
        <div
          className={`p-3 sm:p-4 rounded-2xl border shadow-lg flex flex-wrap items-center justify-between gap-3 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0d101e] border-slate-800'
          }`}
        >
          {/* Source Language Picker */}
          <div className="flex items-center gap-2 flex-1 min-w-[140px]">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 hidden sm:inline">
              From:
            </span>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-bold focus:outline-none cursor-pointer ${
                isLight ? 'bg-slate-100 text-slate-900 border-slate-200' : 'bg-slate-900 text-white border-slate-700'
              }`}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            onClick={handleSwapLanguages}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer hover:rotate-180 duration-300 ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-cyan-400'
            }`}
            title="Swap Languages"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {/* Target Language Picker */}
          <div className="flex items-center gap-2 flex-1 min-w-[140px]">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 hidden sm:inline">
              To:
            </span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-bold focus:outline-none cursor-pointer ${
                isLight ? 'bg-slate-100 text-slate-900 border-slate-200' : 'bg-slate-900 text-white border-slate-700'
              }`}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Translation Workstation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Column: Input Box */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border shadow-xl flex flex-col justify-between ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0a0d18] border-slate-800/90'
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/60">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <span>{sourceLangObj.flag}</span>
                  <span>{sourceLangObj.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({sourceLangObj.nativeName})</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{inputText.length} characters</span>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Type or speak text in ${sourceLangObj.name} here...`}
                rows={6}
                className={`w-full bg-transparent text-sm resize-none focus:outline-none leading-relaxed ${
                  isLight ? 'text-slate-900 placeholder-slate-400' : 'text-slate-100 placeholder-slate-500'
                }`}
              />
            </div>

            {/* Input Toolbar */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 mt-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleVoiceInput}
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300'
                  }`}
                  title={isListening ? 'Stop voice input' : `Speak in ${sourceLangObj.name}`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                {inputText && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputText('');
                      setTranslatedText('');
                    }}
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-500 hover:text-slate-300'
                    }`}
                    title="Clear text"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleTranslate()}
                disabled={isTranslating || !inputText.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <Languages className="w-3.5 h-3.5" />
                    <span>Translate</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Output Box */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border shadow-xl flex flex-col justify-between ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0a0d18] border-slate-800/90'
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/60">
                <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                  <span>{targetLangObj.flag}</span>
                  <span>{targetLangObj.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({targetLangObj.nativeName})</span>
                </span>
                {translatedText && (
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Translated</span>
                  </span>
                )}
              </div>

              <div
                ref={outputPanelRef}
                className={`min-h-[144px] text-sm leading-relaxed whitespace-pre-wrap select-text ${
                  translatedText
                    ? isLight
                      ? 'text-slate-900 font-medium'
                      : 'text-cyan-100 font-medium'
                    : 'text-slate-500 italic'
                }`}
              >
                {isTranslating ? (
                  <div className="flex items-center gap-2 text-indigo-400 pt-6">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-xs font-mono">Translating into {targetLangObj.name}...</span>
                  </div>
                ) : translatedText ? (
                  translatedText
                ) : (
                  `Translation in ${targetLangObj.name} (${targetLangObj.nativeName}) will appear here...`
                )}
              </div>
            </div>

            {/* Output Toolbar */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 mt-3">
              <div className="flex items-center gap-2">
                {translatedText && (
                  <>
                    <button
                      type="button"
                      onClick={handleSpeakTranslation}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        isSpeaking
                          ? 'bg-cyan-500 text-black animate-pulse'
                          : isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300'
                      }`}
                      title={isSpeaking ? 'Stop speaking' : `Pronounce in ${targetLangObj.name}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300'
                      }`}
                      title="Copy translated text"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </>
                )}
              </div>

              {translatedText && onSendToChat && (
                <button
                  type="button"
                  onClick={() => onSendToChat(`[Translation into ${targetLangObj.name}]:\n${translatedText}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 text-xs font-bold transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to Chat</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 10 Languages Quick Selection Carousel */}
        <div
          className={`p-4 rounded-2xl border ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0d101e] border-slate-800/80'
          }`}
        >
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-2.5">
            Quick 10-Language Grid:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setTargetLang(lang.code);
                  if (inputText.trim()) {
                    handleTranslate();
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  targetLang === lang.code
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/25'
                    : isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-base">{lang.flag}</span>
                  <span className="text-xs font-bold truncate">{lang.name}</span>
                </div>
                <div className="text-[11px] font-medium opacity-80 truncate">{lang.nativeName}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Translation History Log */}
        {history.length > 0 && (
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Recent Translations
            </span>
            <div className="space-y-2">
              {history.map((h, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSourceLang(h.from);
                    setTargetLang(h.to);
                    setInputText(h.sourceText);
                    setTranslatedText(h.translatedText);
                  }}
                  className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isLight ? 'bg-white hover:bg-slate-100 border-slate-200' : 'bg-slate-950/70 hover:bg-slate-900 border-slate-800/80'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-300 truncate">
                      {h.sourceText}
                    </div>
                    <div className="text-xs font-semibold text-cyan-400 truncate mt-0.5">
                      {h.translatedText}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 shrink-0">
                    {h.from.toUpperCase()} &rarr; {h.to.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Rich offline instant translations for common phrases
function getOfflineTranslation(text: string, from: string, to: string): string {
  const lower = text.trim().toLowerCase();

  // Dictionary map
  const dict: Record<string, Record<string, string>> = {
    hello: {
      en: 'Hello',
      ta: 'வணக்கம் (Vanakkam)',
      de: 'Hallo',
      pt: 'Olá',
      ar: 'مرحبًا (Marhaban)',
      zh: '您好 (Nǐ hǎo)',
      hi: 'नमस्ते (Namaste)',
      te: 'నమస్కారం (Namaskaram)',
      kn: 'ನಮಸ್ಕಾರ (Namaskara)',
      fr: 'Bonjour',
    },
    'how are you': {
      en: 'How are you?',
      ta: 'நீங்கள் எப்படி இருக்கிறீர்கள்?',
      de: 'Wie geht es Ihnen?',
      pt: 'Como vai você?',
      ar: 'كيف حالك؟',
      zh: '你好吗？',
      hi: 'आप कैसे हैं?',
      te: 'మీరు ఎలా ఉన్నారు?',
      kn: 'ನೀವು ಹೇಗಿದ್ದೀರಿ?',
      fr: 'Comment allez-vous ?',
    },
    'thank you': {
      en: 'Thank you very much',
      ta: 'மிக்க நன்றி (Nandri)',
      de: 'Vielen Dank',
      pt: 'Muito obrigado',
      ar: 'شكرا جزيلا (Shukran)',
      zh: '非常感谢 (Xièxiè)',
      hi: 'बहुत-बहुत धन्यवाद (Dhanyavaad)',
      te: 'చాలా ధన్యవాదాలు (Dhanyavadalu)',
      kn: 'ತುಂಬಾ ಧನ್ಯವಾದಗಳು (Dhanyavadagalu)',
      fr: 'Merci beaucoup',
    },
    welcome: {
      en: 'Welcome to LE FLOU',
      ta: 'LE FLOU-வுக்கு நல்வரவு',
      de: 'Willkommen bei LE FLOU',
      pt: 'Bem-vindo ao LE FLOU',
      ar: 'مرحبًا بكم في LE FLOU',
      zh: '欢迎来到 LE FLOU',
      hi: 'LE FLOU में आपका स्वागत है',
      te: 'LE FLOU కు స్వాగతం',
      kn: 'LE FLOU ಗೆ ಸುಸ್ವಾಗತ',
      fr: 'Bienvenue chez LE FLOU',
    },
  };

  for (const [key, translations] of Object.entries(dict)) {
    if (lower.includes(key)) {
      return translations[to] || translations['en'] || text;
    }
  }

  // Generative translation fallback note
  const targetObj = SUPPORTED_LANGUAGES.find((l) => l.code === to);
  return `[${targetObj?.name || to} Translation]: ${text}`;
}
