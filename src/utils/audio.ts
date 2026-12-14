// Web Audio synthesis for pleasant UI sound effects and Multi-Voice Speech Synthesis
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playUiSound(type: 'send' | 'receive' | 'click' | 'pop') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'send') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'receive') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.16);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  } catch {
    // Audio context may not be allowed before user interaction
  }
}

export interface VoicePersonaConfig {
  id: string;
  label: string;
  subtitle: string;
  geminiVoice: 'Kore' | 'Zephyr' | 'Fenrir' | 'Puck' | 'Charon';
  pitch: number;
  rate: number;
  preferFemale: boolean;
  accentHint?: string;
}

export const VOICE_PERSONAS: VoicePersonaConfig[] = [
  {
    id: 'Kore',
    label: 'Kore (Clear Female)',
    subtitle: 'Bright, articulate studio female voice',
    geminiVoice: 'Kore',
    pitch: 1.18,
    rate: 1.0,
    preferFemale: true,
    accentHint: 'en-US',
  },
  {
    id: 'Fenrir',
    label: 'Fenrir (Deep Male)',
    subtitle: 'Commanding, deep resonant male voice',
    geminiVoice: 'Fenrir',
    pitch: 0.68,
    rate: 0.94,
    preferFemale: false,
    accentHint: 'en-US',
  },
  {
    id: 'Puck',
    label: 'Puck (Energetic Fast)',
    subtitle: 'High-energy, expressive & upbeat',
    geminiVoice: 'Puck',
    pitch: 1.42,
    rate: 1.18,
    preferFemale: false,
    accentHint: 'en-GB',
  },
  {
    id: 'Charon',
    label: 'Charon (Cinema Narrator)',
    subtitle: 'Ultra-deep dramatic storyteller',
    geminiVoice: 'Charon',
    pitch: 0.52,
    rate: 0.84,
    preferFemale: false,
    accentHint: 'en-GB',
  },
  {
    id: 'Zephyr',
    label: 'Zephyr (Calm Whisper)',
    subtitle: 'Gentle, soothing & relaxed tone',
    geminiVoice: 'Zephyr',
    pitch: 1.28,
    rate: 0.86,
    preferFemale: true,
    accentHint: 'en-AU',
  },
  {
    id: 'Atlas',
    label: 'Atlas (News Anchor)',
    subtitle: 'Crisp, fast-paced broadcast voice',
    geminiVoice: 'Fenrir',
    pitch: 0.92,
    rate: 1.12,
    preferFemale: false,
    accentHint: 'en-IN',
  },
  {
    id: 'Nova',
    label: 'Nova (Cyber AI)',
    subtitle: 'Futuristic synthetic android cadence',
    geminiVoice: 'Kore',
    pitch: 1.55,
    rate: 1.08,
    preferFemale: true,
    accentHint: 'en-US',
  },
  {
    id: 'Sage',
    label: 'Sage (Indian English)',
    subtitle: 'Warm, clear Indian English accent',
    geminiVoice: 'Zephyr',
    pitch: 1.05,
    rate: 0.96,
    preferFemale: true,
    accentHint: 'en-IN',
  },
];

let activeAudio: HTMLAudioElement | null = null;
let lastGeneratedVoiceAudioUrl: string | null = null;
let currentPlaybackSessionId = 0;
let activeFallbackTimer: ReturnType<typeof setTimeout> | null = null;
let activeFetchAbortController: AbortController | null = null;

export function getLastGeneratedVoiceAudioUrl(): string | null {
  return lastGeneratedVoiceAudioUrl;
}

export function getUserPreferredVoice(): string {
  if (typeof window !== 'undefined') {
    try {
      const rawSettings = localStorage.getItem('nexa_ai_settings_v3');
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        if (parsed.voice) return parsed.voice;
        if (parsed.voiceName) return parsed.voiceName;
      }
    } catch {
      // ignore
    }
  }
  return 'Kore';
}

export function setUserPreferredVoice(voiceId: string) {
  if (typeof window !== 'undefined') {
    try {
      const rawSettings = localStorage.getItem('nexa_ai_settings_v3');
      const parsed = rawSettings ? JSON.parse(rawSettings) : {};
      parsed.voice = voiceId;
      parsed.voiceName = voiceId;
      localStorage.setItem('nexa_ai_settings_v3', JSON.stringify(parsed));
      // Dispatch a storage event so all components update in real-time
      window.dispatchEvent(new CustomEvent('nexa-voice-changed', { detail: { voice: voiceId } }));
    } catch {
      // ignore
    }
  }
}

async function fetchAndPlayServerTts(
  cleanText: string,
  persona: VoicePersonaConfig,
  sessionId: number,
  onStart?: () => void,
  onEnd?: () => void
): Promise<boolean> {
  // If session has changed or another playback started, do nothing
  if (sessionId !== currentPlaybackSessionId) return false;

  try {
    let customKey = '';
    if (typeof window !== 'undefined') {
      try {
        const rawSettings = localStorage.getItem('nexa_ai_settings_v3');
        if (rawSettings) {
          const parsed = JSON.parse(rawSettings);
          customKey = parsed.secondaryApiKey || '';
        }
      } catch {
        // ignore
      }
    }

    if (activeFetchAbortController) {
      activeFetchAbortController.abort();
    }
    const abortCtrl = new AbortController();
    activeFetchAbortController = abortCtrl;

    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customKey ? { 'x-custom-api-key': customKey } : {}),
      },
      body: JSON.stringify({
        text: cleanText,
        voice: persona.id,
        accentHint: persona.accentHint || 'en-US',
      }),
      signal: abortCtrl.signal,
    });

    if (sessionId !== currentPlaybackSessionId) return false;

    if (res.ok) {
      const data = await res.json();
      if (sessionId !== currentPlaybackSessionId) return false;

      if (data.audioBase64) {
        // Stop any browser synthesis that might have been queued
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
          } catch {
            // ignore
          }
        }

        const audioSrc = `data:${data.mimeType || 'audio/mpeg'};base64,${data.audioBase64}`;
        lastGeneratedVoiceAudioUrl = audioSrc;
        
        if (activeAudio) {
          activeAudio.pause();
          activeAudio = null;
        }

        const audio = new Audio(audioSrc);
        activeAudio = audio;
        audio.playbackRate = Math.min(Math.max(persona.rate || 1.0, 0.75), 1.35);

        audio.onplay = () => {
          if (sessionId === currentPlaybackSessionId && onStart) {
            onStart();
          }
        };

        audio.onended = () => {
          if (activeAudio === audio) {
            activeAudio = null;
          }
          if (sessionId === currentPlaybackSessionId && onEnd) {
            onEnd();
          }
        };

        audio.onerror = () => {
          if (activeAudio === audio) {
            activeAudio = null;
          }
          if (sessionId === currentPlaybackSessionId && onEnd) {
            onEnd();
          }
        };

        await audio.play();
        return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

export async function speakText(
  text: string,
  voiceName?: string,
  onStart?: () => void,
  onEnd?: () => void,
  _forceDistinctBrowserVoice: boolean = true
): Promise<void> {
  // Always stop previous speech strictly before starting new one
  stopSpeech();

  const effectiveVoice = voiceName || getUserPreferredVoice();
  const persona =
    VOICE_PERSONAS.find((v) => v.id.toLowerCase() === effectiveVoice.toLowerCase()) ||
    VOICE_PERSONAS[0];

  const cleanText = text
    .replace(/```[\s\S]*?```/g, 'Code block.')
    .replace(/[*#_`~]/g, '')
    .trim();

  if (!cleanText) {
    if (onEnd) onEnd();
    return;
  }

  // Increment session ID to invalidate any lingering callbacks or timers
  const sessionId = ++currentPlaybackSessionId;

  // Prefer fast local browser synthesis when available
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    speakWithBrowserSynthesis(cleanText, persona, sessionId, onStart, onEnd);
    return;
  }

  // Fallback to server TTS
  await fetchAndPlayServerTts(cleanText, persona, sessionId, onStart, onEnd);
}

function speakWithBrowserSynthesis(
  text: string,
  persona: VoicePersonaConfig,
  sessionId: number,
  onStart?: () => void,
  onEnd?: () => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    fetchAndPlayServerTts(text, persona, sessionId, onStart, onEnd);
    return;
  }

  try {
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      const femaleKeywords = ['female', 'zira', 'samantha', 'victoria', 'google uk english female', 'karen', 'moira', 'tessa', 'veena', 'aria', 'jenny'];
      const maleKeywords = ['male', 'david', 'mark', 'alex', 'daniel', 'google uk english male', 'rishi', 'oliver', 'guy', 'james'];

      let matchedVoice = voices.find((v) => {
        const lower = v.name.toLowerCase();
        if (persona.accentHint && v.lang.toLowerCase().includes(persona.accentHint.toLowerCase())) {
          if (persona.preferFemale && femaleKeywords.some((k) => lower.includes(k))) return true;
          if (!persona.preferFemale && maleKeywords.some((k) => lower.includes(k))) return true;
        }
        return false;
      });

      if (!matchedVoice) {
        matchedVoice = voices.find((v) => {
          const lower = v.name.toLowerCase();
          return persona.preferFemale
            ? femaleKeywords.some((k) => lower.includes(k))
            : maleKeywords.some((k) => lower.includes(k));
        });
      }

      if (!matchedVoice && persona.accentHint) {
        matchedVoice = voices.find((v) =>
          v.lang.toLowerCase().includes(persona.accentHint!.toLowerCase())
        );
      }

      if (!matchedVoice) {
        const personaIndex = VOICE_PERSONAS.findIndex((p) => p.id === persona.id);
        const englishVoices = voices.filter((v) => v.lang.startsWith('en'));
        const pool = englishVoices.length > 0 ? englishVoices : voices;
        matchedVoice = pool[Math.max(0, personaIndex) % pool.length];
      }

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }

    utterance.pitch = persona.pitch;
    utterance.rate = persona.rate;

    let hasStartedSpeaking = false;

    // Safety fallback timer: if browser speech synthesis gets stuck (common on iOS/Chrome background tabs),
    // switch to server audio strictly without double playback
    activeFallbackTimer = setTimeout(() => {
      if (sessionId !== currentPlaybackSessionId) return;
      if (!hasStartedSpeaking) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        fetchAndPlayServerTts(text, persona, sessionId, onStart, onEnd);
      }
    }, 2500);

    utterance.onstart = () => {
      if (sessionId !== currentPlaybackSessionId) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        return;
      }
      hasStartedSpeaking = true;
      if (activeFallbackTimer) {
        clearTimeout(activeFallbackTimer);
        activeFallbackTimer = null;
      }
      if (onStart) onStart();
    };

    utterance.onend = () => {
      if (activeFallbackTimer) {
        clearTimeout(activeFallbackTimer);
        activeFallbackTimer = null;
      }
      if (sessionId === currentPlaybackSessionId && onEnd) {
        onEnd();
      }
    };

    utterance.onerror = (e) => {
      if (activeFallbackTimer) {
        clearTimeout(activeFallbackTimer);
        activeFallbackTimer = null;
      }
      if (sessionId !== currentPlaybackSessionId) return;

      // If speech synthesis encountered an error before starting, fallback to server TTS
      if (!hasStartedSpeaking && e.error !== 'canceled' && e.error !== 'interrupted') {
        fetchAndPlayServerTts(text, persona, sessionId, onStart, onEnd).then((ok) => {
          if (!ok && onEnd) onEnd();
        });
      } else if (onEnd) {
        onEnd();
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    fetchAndPlayServerTts(text, persona, sessionId, onStart, onEnd).then((ok) => {
      if (!ok && onEnd) onEnd();
    });
  }
}

export function stopSpeech() {
  currentPlaybackSessionId++;

  if (activeFallbackTimer) {
    clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }

  if (activeFetchAbortController) {
    try {
      activeFetchAbortController.abort();
    } catch {
      // ignore
    }
    activeFetchAbortController = null;
  }

  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
