import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  X,
  RefreshCw,
  Play,
  Square,
  Sparkles,
  MessageSquare,
  Sliders,
  Download,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { NexaLogo } from './NexaLogo';
import {
  speakText,
  stopSpeech,
  playUiSound,
  VOICE_PERSONAS,
  getLastGeneratedVoiceAudioUrl,
  setUserPreferredVoice,
} from '../utils/audio';

export interface SavedVoiceNote {
  id: string;
  title: string;
  audioUrl: string;
  duration?: number;
  size?: string;
  transcript?: string;
  createdAt: number;
}

interface VoiceModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendVoiceQuery: (transcript: string, interviewTopic?: string) => Promise<string>;
  onSendAudioToChat?: (audioUrl: string, transcriptText?: string, title?: string) => void;
  voiceName: string;
  soundEffects: boolean;
}

const SAMPLE_SENTENCES = [
  'Hello! Welcome to LE FLOU by Arkeon Studios, led by Founder Faaris Hamdan, CEO Yashwin Muthukrishnan, and Managing Director Mithran Prabakaran.',
  'In 2026, Thalapathy Vijay is the Chief Minister of Tamil Nadu, V. D. Satheesan is the Chief Minister of Kerala, and Spain won the 2026 FIFA World Cup.',
  'Artificial intelligence is transforming the future of creativity, voice synthesis, and visual imagination.',
  'Breaking news: Quantum neural networks have achieved real-time multimodal reasoning across the globe!',
];

export const VoiceModeModal: React.FC<VoiceModeModalProps> = ({
  isOpen,
  onClose,
  onSendVoiceQuery,
  voiceName,
  soundEffects,
}) => {
  // 2 Clean Modes: Live Voice Chat & 8 Voice Personas (Voice recorder fully removed)
  const [activeMode, setActiveMode] = useState<'live-mic' | 'sentence-reader'>('live-mic');
  const [customSentence, setCustomSentence] = useState(
    'Hello! Welcome to LE FLOU RESOLVE. Type any sentence here and tap Generate Voice or pick any voice below to hear me read it aloud!'
  );
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(voiceName || 'Kore');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingPersonaId, setSpeakingPersonaId] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [mobileVoiceInput, setMobileVoiceInput] = useState('');
  const [lastResponse, setLastResponse] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [audioDownloadUrl, setAudioDownloadUrl] = useState<string | null>(null);
  const [statusNotification, setStatusNotification] = useState<string>('');

  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<string>('');

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopSpeech();
      setIsSpeaking(false);
      setSpeakingPersonaId(null);
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    return () => {
      stopListening();
      stopSpeech();
    };
  }, [isOpen]);

  const voiceResponseRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (lastResponse) {
      window.setTimeout(() => {
        voiceResponseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    }
  }, [lastResponse]);

  const showStatus = (msg: string) => {
    setStatusNotification(msg);
    setTimeout(() => setStatusNotification(''), 3000);
  };

  const handleReadSentenceInVoice = async (personaId: string) => {
    if (!customSentence.trim()) return;
    stopSpeech();
    setSelectedVoiceId(personaId);
    setUserPreferredVoice(personaId);
    setSpeakingPersonaId(personaId);
    setIsSpeaking(true);
    if (soundEffects) playUiSound('pop');

    await speakText(
      customSentence,
      personaId,
      () => {
        setIsSpeaking(true);
        setSpeakingPersonaId(personaId);
        const latestUrl = getLastGeneratedVoiceAudioUrl();
        if (latestUrl) setAudioDownloadUrl(latestUrl);
      },
      () => {
        setIsSpeaking(false);
        setSpeakingPersonaId(null);
        const latestUrl = getLastGeneratedVoiceAudioUrl();
        if (latestUrl) setAudioDownloadUrl(latestUrl);
      },
      true
    );
  };

  const handleStopSpeaking = () => {
    stopSpeech();
    setIsSpeaking(false);
    setSpeakingPersonaId(null);
    if (soundEffects) playUiSound('click');
  };

  // -------------------------------------------------------------
  // Live Microphone Listening & Speech-to-Text
  // -------------------------------------------------------------
  const startListening = () => {
    // 1. Immediately stop any active speech so voice never repeats or echoes into mic
    stopSpeech();
    setIsSpeaking(false);
    setSpeakingPersonaId(null);

    setErrorMsg('');
    setTranscript('');
    transcriptRef.current = '';

    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setErrorMsg('Microphone speech recognition is not supported in this browser. Please use the text input below to speak with LE FLOU.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        if (soundEffects) playUiSound('click');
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
        const currentTranscript = (finalStr + interimStr).trim();
        transcriptRef.current = currentTranscript;
        setTranscript(currentTranscript);
      };

      recognition.onerror = (e: any) => {
        setIsListening(false);
        if (e.error === 'not-allowed') {
          setErrorMsg('Microphone access was denied. Please allow microphone permissions or use the text box below.');
        }
      };

      recognition.onend = async () => {
        setIsListening(false);
        const textToProcess = transcriptRef.current.trim();
        // Clear immediately so it cannot repeat or re-trigger
        transcriptRef.current = '';
        if (textToProcess && !isProcessing) {
          handleProcessVoiceInput(textToProcess);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setErrorMsg('Could not initialize microphone. Please type your message below.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleProcessVoiceInput = async (spokenText: string) => {
    const cleanSpoken = spokenText.trim();
    if (!cleanSpoken || isProcessing) return;
    setIsProcessing(true);
    setTranscript(cleanSpoken);
    setErrorMsg('');

    // Ensure any running audio stops before processing response
    stopSpeech();

    try {
      const responseText = await onSendVoiceQuery(cleanSpoken, 'general');
      setLastResponse(responseText);
      setIsProcessing(false);

      setIsSpeaking(true);
      setSpeakingPersonaId(selectedVoiceId);
      await speakText(
        responseText,
        selectedVoiceId,
        () => {
          setIsSpeaking(true);
          const latestUrl = getLastGeneratedVoiceAudioUrl();
          if (latestUrl) setAudioDownloadUrl(latestUrl);
        },
        () => {
          setIsSpeaking(false);
          setSpeakingPersonaId(null);
          const latestUrl = getLastGeneratedVoiceAudioUrl();
          if (latestUrl) setAudioDownloadUrl(latestUrl);
        },
        true
      );
    } catch {
      setIsProcessing(false);
      setErrorMsg('');
      const fallback = 'I am LE FLOU RESOLVE. I am ready to answer your questions.';
      setLastResponse(fallback);
      speakText(fallback, selectedVoiceId);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 max-w-4xl mx-auto w-full shrink-0">
        <div className="flex items-center gap-3">
          <NexaLogo size="sm" showText={false} />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>Voice Studio</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                ACTIVE
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Real-time interactive voice conversation &amp; multi-voice neural synthesis
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopListening();
            stopSpeech();
            onClose();
          }}
          className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          title="Close Voice Studio"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Clean 2-Mode Switcher Tabs (Voice recorder fully removed) */}
      <div className="grid grid-cols-2 gap-2 max-w-md w-full mx-auto my-3 shrink-0">
        {/* 1st Option: Live Voice Chat */}
        <button
          type="button"
          onClick={() => {
            stopListening();
            setActiveMode('live-mic');
          }}
          className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
            activeMode === 'live-mic'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/25 ring-2 ring-emerald-400/40'
              : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Mic className="w-4 h-4 shrink-0 text-emerald-300" />
          <span>Live Voice Chat</span>
        </button>

        {/* 2nd Option: 8 Voice Personas */}
        <button
          type="button"
          onClick={() => {
            stopListening();
            setActiveMode('sentence-reader');
          }}
          className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
            activeMode === 'sentence-reader'
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25 ring-2 ring-indigo-400/40'
              : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Sliders className="w-4 h-4 shrink-0 text-indigo-300" />
          <span>8 Voice Personas</span>
        </button>
      </div>

      {/* Global Status Notification Toast */}
      {statusNotification && (
        <div className="max-w-md mx-auto mb-2 px-3 py-1.5 rounded-xl bg-indigo-600/90 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{statusNotification}</span>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto my-1">
        {/* ======================================================== */}
        {/* MODE 1: LIVE MICROPHONE & VOICE CHAT                     */}
        {/* ======================================================== */}
        {activeMode === 'live-mic' && (
          <div className="flex flex-col items-center justify-center text-center max-w-xl mx-auto py-4 px-4 bg-slate-950/90 border border-slate-800/90 rounded-2xl w-full shadow-2xl">
            <div className="relative my-4 flex items-center justify-center">
              {isSpeaking && (
                <>
                  <div className="absolute w-40 h-40 sm:w-56 sm:h-56 rounded-full bg-indigo-500/15 animate-ping [animation-duration:2.5s]" />
                  <div className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-cyan-500/10 animate-pulse [animation-duration:1.8s]" />
                </>
              )}

              {isListening && (
                <>
                  <div className="absolute w-40 h-40 sm:w-56 sm:h-56 rounded-full bg-emerald-500/15 animate-ping [animation-duration:2s]" />
                </>
              )}

              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`relative w-28 h-28 sm:w-40 sm:h-40 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 cursor-pointer ${
                  isSpeaking
                    ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-400 shadow-indigo-500/40 scale-105'
                    : isListening
                    ? 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 shadow-emerald-500/40 scale-100'
                    : isProcessing
                    ? 'bg-gradient-to-tr from-amber-600 via-rose-500 to-indigo-600 shadow-amber-500/40 animate-pulse'
                    : 'bg-gradient-to-tr from-slate-800 via-indigo-900 to-slate-900 shadow-slate-900/40'
                }`}
              >
                <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center">
                  {isSpeaking ? (
                    <Volume2 className="w-9 h-9 text-cyan-300 animate-pulse" />
                  ) : isListening ? (
                    <Mic className="w-9 h-9 text-emerald-300 animate-bounce" />
                  ) : isProcessing ? (
                    <RefreshCw className="w-9 h-9 text-amber-300 animate-spin" />
                  ) : (
                    <Mic className="w-9 h-9 text-emerald-400" />
                  )}
                </div>
              </button>
            </div>

            <div className="space-y-2 mb-4 w-full">
              <div className="text-xs uppercase tracking-widest font-mono font-semibold">
                {isSpeaking && (
                  <span className="text-cyan-400">
                    LE FLOU is Speaking ({selectedVoiceId} Voice)
                  </span>
                )}
                {isListening && <span className="text-emerald-400">Listening to you... Speak now</span>}
                {isProcessing && <span className="text-amber-400">Thinking...</span>}
                {!isSpeaking && !isListening && !isProcessing && (
                  <span className="text-slate-400">Tap Mic to Talk or Type Below</span>
                )}
              </div>

              <div className="min-h-12 px-2">
                {transcript && (
                  <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed italic">
                    "{transcript}"
                  </p>
                )}
                {lastResponse && (
                  <p
                    ref={voiceResponseRef}
                    className="text-xs sm:text-sm text-cyan-200 bg-slate-900/80 border border-slate-800 rounded-xl p-3 mt-2 leading-relaxed text-left"
                  >
                    {lastResponse}
                  </p>
                )}
                {errorMsg && <p className="text-xs text-amber-400 mt-2">{errorMsg}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full mb-4">
              {isListening ? (
                <button
                  type="button"
                  onClick={stopListening}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                >
                  <MicOff className="w-4 h-4" />
                  <span>Finish Speaking</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startListening}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>Start Speaking (Mic)</span>
                </button>
              )}

              {isSpeaking && (
                <button
                  type="button"
                  onClick={handleStopSpeaking}
                  className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop Audio</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  handleProcessVoiceInput(
                    'Hello LE FLOU, tell me an inspiring thought about creativity in 2026.'
                  )
                }
                className="px-4 py-3 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/35 border border-indigo-500/40 text-xs text-indigo-200 font-bold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 inline mr-1.5" />
                <span>Test AI Voice</span>
              </button>
            </div>

            {/* Direct Voice Prompt Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mobileVoiceInput.trim()) {
                  handleProcessVoiceInput(mobileVoiceInput.trim());
                  setMobileVoiceInput('');
                }
              }}
              className="w-full flex items-center gap-2 pt-3 border-t border-slate-800/80"
            >
              <input
                type="text"
                value={mobileVoiceInput}
                onChange={(e) => setMobileVoiceInput(e.target.value)}
                placeholder="Or type any question to hear LE FLOU answer aloud..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!mobileVoiceInput.trim() || isProcessing}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Speak</span>
              </button>
            </form>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODE 2: 8 VOICE PERSONAS & SENTENCE READER               */}
        {/* ======================================================== */}
        {activeMode === 'sentence-reader' && (
          <div className="space-y-4 bg-slate-950/90 border border-slate-800/90 rounded-2xl p-3.5 sm:p-6 shadow-2xl">
            {/* Sentence Input Box */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-400" />
                  <span>Type Sentence to Create Voice Audio:</span>
                </label>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {SAMPLE_SENTENCES.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCustomSentence(sample)}
                      className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 transition-colors cursor-pointer"
                    >
                      Sample #{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={customSentence}
                onChange={(e) => setCustomSentence(e.target.value)}
                rows={3}
                placeholder="Type any sentence or paragraph here, then tap Generate & Play Voice below..."
                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 focus:border-indigo-500 p-3 text-xs sm:text-sm text-white placeholder-slate-500 outline-hidden resize-none leading-relaxed"
              />

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
                <div className="text-xs text-slate-300 flex items-center justify-between sm:justify-start gap-2">
                  <span>
                    Active Voice:{' '}
                    <strong className="text-indigo-400">
                      {VOICE_PERSONAS.find((v) => v.id === selectedVoiceId)?.label}
                    </strong>
                  </span>
                  {isSpeaking && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 animate-pulse">
                      ● Speaking...
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={handleStopSpeaking}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Stop Voice</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleReadSentenceInVoice(selectedVoiceId)}
                    disabled={!customSentence.trim()}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Generate &amp; Play Voice ({selectedVoiceId})</span>
                  </button>

                  {audioDownloadUrl && (
                    <a
                      href={audioDownloadUrl}
                      download={`le_flou_voice_${selectedVoiceId.toLowerCase()}_${Date.now()}.mp3`}
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-colors"
                      title="Download Generated Voice Audio"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Audio</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* 8 Distinct Voices Grid */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Tap Any Voice Persona Below to Generate &amp; Speak:</span>
                <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                  Instant Multi-Voice Synthesizer
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                {VOICE_PERSONAS.map((persona) => {
                  const isThisSpeaking = isSpeaking && speakingPersonaId === persona.id;
                  const isSelected = selectedVoiceId === persona.id;

                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => handleReadSentenceInVoice(persona.id)}
                      className={`p-2.5 sm:p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 cursor-pointer group ${
                        isThisSpeaking
                          ? 'bg-indigo-600/25 border-indigo-400 ring-2 ring-indigo-500/40'
                          : isSelected
                          ? 'bg-slate-900 border-indigo-500/60 text-white'
                          : 'bg-slate-900/60 border-slate-800/90 text-slate-300 hover:bg-slate-900 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5 w-full">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {persona.label}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                            {persona.subtitle}
                          </div>
                        </div>

                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isThisSpeaking
                              ? 'bg-indigo-500 text-white animate-pulse'
                              : 'bg-slate-800 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/80 w-full">
                        <span>{persona.pitch}x</span>
                        <span className="text-indigo-400 font-semibold">
                          {isThisSpeaking ? 'Speaking...' : 'Speak →'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center pt-2 shrink-0">
        <span className="text-[10px] text-slate-500 font-mono">
          Powered by <strong className="text-slate-400">LE FLOU Neural Intelligence</strong>
        </span>
      </div>
    </div>
  );
};
