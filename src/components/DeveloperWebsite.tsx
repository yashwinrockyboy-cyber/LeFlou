import React, { useState, useEffect } from 'react';
import {
  Code2,
  Terminal,
  Globe,
  Users,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Server,
  Cpu,
  ShieldCheck,
  Send,
  Zap,
  Phone,
  Mail,
  ChevronRight,
  Play,
  Film,
  Image as ImageIcon,
  Mic,
  MessageSquare,
  BookOpen,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  CreditCard,
  RefreshCw,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import { NexaLogo } from './NexaLogo';
import { UserProfile } from '../types';
import { isDeveloperAccessEmail } from '../utils/storage';

interface DeveloperWebsiteProps {
  themeMode?: 'dark' | 'light';
  currentUser?: UserProfile;
  onGoToChat: () => void;
}

interface SubscriptionPaymentSubmission {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  planId: 'Silver' | 'Pro' | 'Platinum';
  credits: number;
  amountRupees: number;
  amountDollar: number;
  transactionId: string;
  submittedAt: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: number;
}

export const DeveloperWebsite: React.FC<DeveloperWebsiteProps> = ({
  themeMode = 'dark',
  currentUser,
  onGoToChat,
}) => {
  const isLight = themeMode === 'light';
  const hasDevAccess = Boolean(currentUser?.isAuthenticated && isDeveloperAccessEmail(currentUser?.email));

  useEffect(() => {
    if (!hasDevAccess) {
      onGoToChat();
    }
  }, [hasDevAccess, onGoToChat]);

  // Password Lock state (Authorized exclusively for hamdanfaaris@gmail.com / hamdanfaaris@gamil.com & yashwinrockyboy@gmail.com)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('le_flou_dev_unlocked') === 'true';
    }
    return false;
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const [activeTab, setActiveTab] = useState<'overview' | 'api' | 'team' | 'console' | 'subscriptions'>('overview');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [consoleEndpoint, setConsoleEndpoint] = useState<'/api/chat' | '/api/generate-image' | '/api/health'>('/api/health');
  const [consolePayload, setConsolePayload] = useState('{}');
  const [consoleOutput, setConsoleOutput] = useState<string>('Click "Execute Request" to test endpoint live.');
  const [isConsoleLoading, setIsConsoleLoading] = useState(false);

  // Subscriptions desk state
  const [subscriptionsList, setSubscriptionsList] = useState<SubscriptionPaymentSubmission[]>([]);
  const [isLoadingSubs, setIsLoadingSubs] = useState(false);
  const [subsSearch, setSubsSearch] = useState('');
  const [subsFilter, setSubsFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [subsSuccessNotice, setSubsSuccessNotice] = useState<string | null>(null);

  const handleUnlock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = passwordInput.trim().toLowerCase();
    if (cleaned === 'arkeon125' || cleaned === 'arkeon' || cleaned === 'darklite125') {
      setIsUnlocked(true);
      setPasswordError('');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('le_flou_dev_unlocked', 'true');
      }
    } else {
      setPasswordError('Invalid executive password. Access restricted to authorized Arkeon Studios executives only.');
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPasswordInput('');
    setPasswordError('');
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('le_flou_dev_unlocked');
    }
  };

  const fetchSubscriptions = async () => {
    setIsLoadingSubs(true);
    try {
      const res = await fetch('/api/subscriptions/list');
      if (res.ok) {
        const data = await res.json();
        setSubscriptionsList(data.subscriptions || []);
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingSubs(false);
    }
  };

  useEffect(() => {
    if (isUnlocked && activeTab === 'subscriptions') {
      fetchSubscriptions();
    }
  }, [isUnlocked, activeTab]);

  const handleApproveSubscription = async (sub: SubscriptionPaymentSubmission) => {
    try {
      const res = await fetch('/api/subscriptions/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: sub.id,
          approverName: currentUser?.name || 'Mithran Prabakaran',
          approverRole: currentUser?.role || 'MD',
          approverEmail: currentUser?.email || 'mithranprabakaran@gmail.com',
        }),
      });

      if (res.ok) {
        setSubsSuccessNotice(`Successfully approved ${sub.planId} plan for ${sub.clientEmail}!`);
        setTimeout(() => setSubsSuccessNotice(null), 4000);
        fetchSubscriptions();
      } else {
        const err = await res.json();
        setSubsSuccessNotice(err.error || 'Approval failed. Must be authorized Founder or CEO.');
        setTimeout(() => setSubsSuccessNotice(null), 4000);
      }
    } catch {
      setSubsSuccessNotice('Network error approving subscription. Please try again.');
      setTimeout(() => setSubsSuccessNotice(null), 4000);
    }
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleRunConsole = async () => {
    setIsConsoleLoading(true);
    setConsoleOutput('Sending request to server...');
    try {
      let res: Response;
      if (consoleEndpoint === '/api/health') {
        res = await fetch('/api/health');
      } else {
        let bodyObj = {};
        try {
          bodyObj = JSON.parse(consolePayload);
        } catch {
          setConsoleOutput('Error: Invalid JSON payload in request editor.');
          setIsConsoleLoading(false);
          return;
        }
        res = await fetch(consoleEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyObj),
        });
      }
      const data = await res.json();
      setConsoleOutput(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setConsoleOutput(`Execution Error: ${err.message || 'Network request failed'}`);
    } finally {
      setIsConsoleLoading(false);
    }
  };

  const API_SNIPPETS = {
    chatCurl: `curl -X POST https://leflouai.com/api/chat \\
  -H "Content-Type: application/json" \\
  -d '{
    "messages": [
      { "role": "user", "text": "What are the 2026 ground truth facts?" }
    ],
    "answerMode": "large"
  }'`,
    imageCurl: `curl -X POST https://leflouai.com/api/generate-image \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "M.S. Dhoni hitting six in cricket stadium, photorealistic 8k",
    "aspectRatio": "16:9",
    "style": "photorealistic"
  }'`,
    translateCurl: `curl -X POST https://leflouai.com/api/translate \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "Hello, welcome to LE FLOU artificial intelligence!",
    "from": "en",
    "to": "ta"
  }'`,
    pythonSDK: `import requests

url = "https://leflouai.com/api/chat"
headers = {"Content-Type": "application/json"}
payload = {
    "messages": [{"role": "user", "text": "Explain quantum computing step-by-step"}],
    "answerMode": "large"
}

response = requests.post(url, json=payload, headers=headers)
print(response.json()["text"])`,
    tsSDK: `import { LeFlouClient } from '@le-flou/sdk';

const client = new LeFlouClient({ baseUrl: 'https://leflouai.com' });

const response = await client.chat.create({
  messages: [{ role: 'user', text: 'Who leads Arkeon Studios?' }],
  answerMode: 'large'
});

console.log(response.text);`,
  };

  if (!hasDevAccess) {
    return null;
  }

  // If locked, render the Executive Authentication Screen
  if (!isUnlocked) {
    return (
      <div
        className={`w-full h-full min-h-screen flex items-center justify-center p-4 ${
          isLight ? 'bg-slate-50 text-slate-800' : 'bg-[#060813] text-slate-100'
        }`}
      >
        <div
          className={`w-full max-w-md p-6 sm:p-8 rounded-3xl border shadow-2xl relative overflow-hidden backdrop-blur-xl ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
          }`}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center space-y-4 relative z-10">
            <div className="flex justify-center">
              <NexaLogo size="lg" showText={false} theme={themeMode} />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 mb-2">
                <Lock className="w-3.5 h-3.5" />
                <span>Arkeon Studios Private Access</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight">LE FLOU Developer Portal</h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Strictly restricted to <strong>Arkeon Studios</strong> executive developers: Founder (<strong>Faaris Hamdan</strong>) and CEO (<strong>Yashwin Muthukrishnan</strong>).
              </p>
            </div>

            {passwordError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs text-left animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handleUnlock} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                  Developer Password:
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    placeholder="Enter password..."
                    autoFocus
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm font-mono focus:outline-hidden transition-colors ${
                      isLight
                        ? 'bg-slate-100 border-slate-300 text-slate-900 focus:border-indigo-600 focus:bg-white'
                        : 'bg-slate-950/80 border-slate-800 text-white focus:border-indigo-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-indigo-600/30 cursor-pointer active:scale-98"
              >
                <Unlock className="w-4 h-4" />
                <span>Unlock Developer Portal</span>
              </button>
            </form>

            <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono text-[11px] text-slate-400">Founder &amp; Executive Security</span>
              <button
                type="button"
                onClick={onGoToChat}
                className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                Return to Chat &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filter subscriptions
  const filteredSubs = subscriptionsList.filter((s) => {
    const matchesFilter =
      subsFilter === 'ALL' ||
      (subsFilter === 'PENDING' && s.status === 'PENDING') ||
      (subsFilter === 'APPROVED' && s.status === 'APPROVED') ||
      (subsFilter === 'REJECTED' && s.status === 'REJECTED');

    const q = subsSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.clientEmail.toLowerCase().includes(q) ||
      s.clientName.toLowerCase().includes(q) ||
      s.transactionId.toLowerCase().includes(q) ||
      s.planId.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const pendingCount = subscriptionsList.filter((s) => s.status === 'PENDING').length;
  const approvedCount = subscriptionsList.filter((s) => s.status === 'APPROVED').length;

  return (
    <div
      className={`w-full h-full flex flex-col overflow-y-auto ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-[#060813] text-slate-100'
      }`}
    >
      {/* Top Developer Bar */}
      <div
        className={`border-b sticky top-0 z-20 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 backdrop-blur-md ${
          isLight ? 'bg-white/95 border-slate-200' : 'bg-[#080b18]/95 border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight">LE FLOU DEVELOPER PORTAL</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30">
                v2026.4
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              Architected by <strong>Arkeon Studios</strong> (Founder Faaris, CEO Yashwin, MD Mithran)
            </span>
          </div>
        </div>

        {/* Tab Switcher & Lock Button */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'api'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            API Docs
          </button>
          <button
            onClick={() => setActiveTab('console')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'console'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Live Console
          </button>
          <button
            onClick={() => setActiveTab('team')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'team'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Arkeon Leadership
          </button>
          <button
            onClick={() => {
              setActiveTab('subscriptions');
              fetchSubscriptions();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'subscriptions'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-400 hover:text-emerald-300'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Subscription Desk</span>
            {pendingCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={handleLock}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 border border-rose-500/30 transition-colors cursor-pointer ml-1"
            title="Lock Developer Portal"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lock</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto p-4 sm:p-8 space-y-8 flex-1">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Hero Section */}
            <div
              className={`p-6 sm:p-10 rounded-3xl border relative overflow-hidden shadow-2xl ${
                isLight
                  ? 'bg-gradient-to-br from-white via-indigo-50/40 to-white border-slate-200'
                  : 'bg-gradient-to-br from-slate-950 via-[#0d1222] to-slate-950 border-slate-800'
              }`}
            >
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>The Intelligence Platform Built by Arkeon Studios</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans leading-tight">
                  Build Multimodal AI Applications with{' '}
                  <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    LE FLOU
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                  LE FLOU is a state-of-the-art multimodal AI operating engine engineered by{' '}
                  <strong>Arkeon Studios</strong> — Founder <strong>Faaris Hamdan</strong>, CEO &amp; Co-Founder{' '}
                  <strong>Yashwin Muthukrishnan</strong>, and Managing Director (MD) <strong>Mithran Prabakaran</strong>.
                  Powering conversational intelligence, Deep Research, Canvas workflows, 10-language neural translation, real-time file extraction, photorealistic image creation, and voice synthesis.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('api')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-indigo-600/30 cursor-pointer active:scale-95"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Explore API Reference</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('console')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-95"
                  >
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    <span>Interactive API Console</span>
                  </button>
                  <button
                    onClick={onGoToChat}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-indigo-400 hover:text-indigo-300 font-bold text-xs transition-colors cursor-pointer"
                  >
                    <span>Launch Chat &rarr;</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Architecture Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mb-3">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold">Multimodal Chat API</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Execute rich reasoning queries with full file parsing (PDF, CSV, Code) and web grounding.
                </p>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center mb-3">
                  <Globe className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold">10-Language Neural Translation</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Instant translation across Tamil, English, German, Portuguese, Arabic, Mandarin, Hindi, Telugu, Kannada, and French.
                </p>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-fuchsia-500/15 text-fuchsia-400 flex items-center justify-center mb-3">
                  <Film className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold">Video &amp; Image Engine</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Generate photorealistic raster artworks and 6-second high-definition cinematic MP4 video clips.
                </p>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold">Executive Authority</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Full corporate governance and subscription approval authority by Arkeon Studios leadership.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: API DOCUMENTATION */}
        {activeTab === 'api' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">REST API Reference</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                Connect external applications directly to LE FLOU server endpoints. All endpoints run over standard JSON HTTP requests.
              </p>
            </div>

            {/* Endpoint 1: POST /api/chat */}
            <div
              className={`p-6 rounded-2xl border space-y-4 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    POST
                  </span>
                  <code className="text-sm font-mono font-bold text-indigo-400">/api/chat</code>
                </div>
                <button
                  onClick={() => handleCopyCode('chat_curl', API_SNIPPETS.chatCurl)}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedCodeId === 'chat_curl' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCodeId === 'chat_curl' ? 'Copied' : 'Copy cURL'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-300">
                Primary conversational reasoning endpoint. Supports multimodal payloads, files, and mode options (<code>large</code>, <code>small</code>).
              </p>
              <pre className="p-4 rounded-xl bg-[#080b16] text-slate-200 font-mono text-xs overflow-x-auto border border-slate-800">
                <code>{API_SNIPPETS.chatCurl}</code>
              </pre>
            </div>

            {/* Endpoint 2: POST /api/translate */}
            <div
              className={`p-6 rounded-2xl border space-y-4 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    POST
                  </span>
                  <code className="text-sm font-mono font-bold text-cyan-400">/api/translate</code>
                </div>
                <button
                  onClick={() => handleCopyCode('trans_curl', API_SNIPPETS.translateCurl)}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedCodeId === 'trans_curl' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCodeId === 'trans_curl' ? 'Copied' : 'Copy cURL'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-300">
                10-Language Neural AI translation endpoint supporting English, Tamil, German, Portuguese, Arabic, Mandarin Chinese, Hindi, Telugu, Kannada, and French.
              </p>
              <pre className="p-4 rounded-xl bg-[#080b16] text-slate-200 font-mono text-xs overflow-x-auto border border-slate-800">
                <code>{API_SNIPPETS.translateCurl}</code>
              </pre>
            </div>

            {/* SDK Code Snippets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                className={`p-5 rounded-2xl border space-y-3 ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-indigo-400">Python Integration</span>
                  <button
                    onClick={() => handleCopyCode('py_sdk', API_SNIPPETS.pythonSDK)}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCodeId === 'py_sdk' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCodeId === 'py_sdk' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-[#080b16] text-slate-200 font-mono text-[11px] overflow-x-auto border border-slate-800">
                  <code>{API_SNIPPETS.pythonSDK}</code>
                </pre>
              </div>

              <div
                className={`p-5 rounded-2xl border space-y-3 ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400">TypeScript / Node.js</span>
                  <button
                    onClick={() => handleCopyCode('ts_sdk', API_SNIPPETS.tsSDK)}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCodeId === 'ts_sdk' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCodeId === 'ts_sdk' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-[#080b16] text-slate-200 font-mono text-[11px] overflow-x-auto border border-slate-800">
                  <code>{API_SNIPPETS.tsSDK}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE CONSOLE */}
        {activeTab === 'console' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Interactive Live API Console</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                Test and execute live HTTP requests directly against your local LE FLOU server instance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Request Builder */}
              <div
                className={`p-6 rounded-2xl border space-y-4 ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select Endpoint:
                  </label>
                  <select
                    value={consoleEndpoint}
                    onChange={(e: any) => {
                      const ep = e.target.value;
                      setConsoleEndpoint(ep);
                      if (ep === '/api/health') setConsolePayload('{}');
                      else if (ep === '/api/chat') setConsolePayload(JSON.stringify({ messages: [{ role: 'user', text: 'Who is the Managing Director of LE FLOU?' }], answerMode: 'large' }, null, 2));
                      else if (ep === '/api/generate-image') setConsolePayload(JSON.stringify({ prompt: 'Majestic snowy mountain at dusk', aspectRatio: '16:9' }, null, 2));
                    }}
                    className={`w-full p-2.5 rounded-xl border text-xs font-mono font-bold focus:outline-hidden ${
                      isLight ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-slate-900 text-white border-slate-700'
                    }`}
                  >
                    <option value="/api/health">GET /api/health (System Status &amp; Arkeon Studios Leadership)</option>
                    <option value="/api/chat">POST /api/chat (Multimodal Query)</option>
                    <option value="/api/generate-image">POST /api/generate-image (Image Generation)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    JSON Request Payload:
                  </label>
                  <textarea
                    value={consolePayload}
                    onChange={(e) => setConsolePayload(e.target.value)}
                    rows={8}
                    className={`w-full p-3 rounded-xl border font-mono text-xs focus:outline-hidden resize-none leading-relaxed ${
                      isLight ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-[#05070d] text-emerald-300 border-slate-800'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleRunConsole}
                  disabled={isConsoleLoading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-indigo-600/30 cursor-pointer disabled:opacity-50 active:scale-98"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isConsoleLoading ? 'Executing...' : 'Execute Request Live'}</span>
                </button>
              </div>

              {/* Response Inspector */}
              <div
                className={`p-6 rounded-2xl border space-y-2 flex flex-col ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    <span>Response Output</span>
                  </label>
                  <button
                    onClick={() => handleCopyCode('console_out', consoleOutput)}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCodeId === 'console_out' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCodeId === 'console_out' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <pre className="flex-1 p-3.5 rounded-xl bg-[#05070d] text-cyan-300 font-mono text-xs overflow-auto border border-slate-800/80 whitespace-pre-wrap leading-relaxed max-h-[400px]">
                  <code>{consoleOutput}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DEVELOPERS & TEAM (ARKEON STUDIOS LEADERSHIP) */}
        {activeTab === 'team' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 mb-2">
                <Users className="w-3.5 h-3.5" />
                <span>Arkeon Studios · Leadership &amp; Engineering</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Meet the Leadership Behind LE FLOU
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                LE FLOU is designed, architected, and led by Arkeon Studios — united in pushing the boundaries of multimodal artificial intelligence.
              </p>
            </div>

            {/* Founders Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Leader 1: Faaris Hamdan */}
              <div
                className={`p-6 rounded-3xl border relative overflow-hidden transition-all hover:scale-[1.02] shadow-xl flex flex-col justify-between ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#0b0e1b] border-slate-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center text-lg font-black shadow-lg shadow-indigo-600/30">
                      FH
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Faaris Hamdan</h3>
                      <span className="text-xs font-mono text-indigo-400 font-semibold block">
                        Founder &amp; Chief Architect
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">Arkeon Studios</span>
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    Visionary founder behind Arkeon Studios and LE FLOU, leading conceptual foundations, multimodal design philosophy, platform architecture, and core intelligence synthesis.
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-mono text-[11px] truncate">hamdanfaaris@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Permanent Founder Key Access</span>
                  </div>
                </div>
              </div>

              {/* Leader 2: Yashwin Muthukrishnan (CEO & Co-Founder) */}
              <div
                className={`p-6 rounded-3xl border relative overflow-hidden transition-all hover:scale-[1.02] shadow-xl flex flex-col justify-between ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#0b0e1b] border-slate-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center text-lg font-black shadow-lg shadow-cyan-500/30">
                      YM
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Yashwin Muthukrishnan</h3>
                      <span className="text-xs font-mono text-cyan-400 font-semibold block">
                        Chief Executive Officer (CEO) &amp; Co-Founder
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">Arkeon Studios</span>
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    CEO &amp; Co-Founder of Arkeon Studios driving executive vision, business growth, core AI engineering, real-time infrastructure, and global strategic deployments.
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="font-mono text-[11px] truncate">yashwinrockyboy@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-mono text-[11px]">CEO Executive Desk: 9787537372</span>
                  </div>
                </div>
              </div>

              {/* Leader 3: Mithran Prabakaran */}
              <div
                className={`p-6 rounded-3xl border relative overflow-hidden transition-all hover:scale-[1.02] shadow-xl flex flex-col justify-between ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#0b0e1b] border-slate-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center text-lg font-black shadow-lg shadow-emerald-500/30">
                      MP
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Mithran Prabakaran</h3>
                      <span className="text-xs font-mono text-emerald-400 font-semibold block">
                        Managing Director (MD)
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">Arkeon Studios</span>
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    Drives strategic operations, enterprise scaling, operational governance, and global business partnerships across Arkeon Studios and LE FLOU.
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-mono text-[11px] truncate">mithranprabakaran@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>MD Executive Authority</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Contact & Developer Network Bar */}
            <div
              className={`p-6 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Direct Developer Hotline</h4>
                  <p className="text-xs text-slate-400">
                    Reach Arkeon Studios leadership (Founder, CEO, or MD) directly on <strong>+91 9787537372</strong> for API access, subscriptions, or partnership inquiries.
                  </p>
                </div>
              </div>

              <a
                href="https://wa.me/919787537372?text=Hi%20LE%20FLOU%20Team!%20I%20am%20interested%20in%20your%20AI%20Developer%20Platform."
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-600/30 flex items-center gap-2 cursor-pointer shrink-0"
              >
                <span>WhatsApp Developer Desk</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* TAB 5: SUBSCRIPTION VERIFICATION DESK */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Executive Bank Verification &amp; Subscription Desk</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Subscription Claims &amp; Approvals
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Review 12-digit UPI UTR transaction numbers submitted by users for payment to <strong>9787537372</strong>. Only Founder, CEO, CTO, and MD can approve subscriptions and grant credits.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchSubscriptions}
                  disabled={isLoadingSubs}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSubs ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>

                <a
                  href="https://wa.me/919787537372?text=Hello%20Executive%20Team!%20Checking%20LE%20FLOU%20UPI%20receipts%20for%209787537372."
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-600/30"
                >
                  <span>Verify on 9787537372</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {subsSuccessNotice && (
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 font-semibold animate-in fade-in">
                <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{subsSuccessNotice}</span>
              </div>
            )}

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                  Total Claims Submitted
                </span>
                <span className="text-2xl font-black text-white mt-1 block">
                  {subscriptionsList.length}
                </span>
                <span className="text-[11px] text-slate-400">Lifetime payment submissions</span>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold block">
                  Pending Bank Verification
                </span>
                <span className="text-2xl font-black text-amber-400 mt-1 block">
                  {pendingCount}
                </span>
                <span className="text-[11px] text-slate-400">Awaiting executive OK</span>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold block">
                  Approved &amp; Active
                </span>
                <span className="text-2xl font-black text-emerald-400 mt-1 block">
                  {approvedCount}
                </span>
                <span className="text-[11px] text-slate-400">Credits successfully granted</span>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800">
                {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((filterOpt) => (
                  <button
                    key={filterOpt}
                    type="button"
                    onClick={() => setSubsFilter(filterOpt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      subsFilter === filterOpt
                        ? filterOpt === 'PENDING'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : filterOpt === 'APPROVED'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {filterOpt}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={subsSearch}
                onChange={(e) => setSubsSearch(e.target.value)}
                placeholder="Search email, name, or UTR number..."
                className={`px-3.5 py-1.5 text-xs rounded-xl border font-mono focus:outline-hidden w-full sm:w-72 ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-800 text-slate-200'
                }`}
              />
            </div>

            {/* Claims Table / List */}
            {filteredSubs.length === 0 ? (
              <div
                className={`p-12 rounded-3xl border text-center space-y-2 ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/40 border-slate-800'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 mx-auto flex items-center justify-center">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold">No Subscription Claims Found</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  When users submit payment receipts and 12-digit UPI UTRs for plan upgrades, they will appear here for verification.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSubs.map((sub) => {
                  const isPending = sub.status === 'PENDING';
                  const isApproved = sub.status === 'APPROVED';

                  return (
                    <div
                      key={sub.id}
                      className={`p-5 rounded-2xl border transition-all ${
                        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800/80'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border ${
                                sub.planId === 'Platinum'
                                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                                  : sub.planId === 'Pro'
                                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                                  : 'bg-slate-500/20 text-slate-300 border-slate-500/40'
                              }`}
                            >
                              {sub.planId} Plan · {sub.credits} Credits
                            </span>

                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase ${
                                isPending
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                                  : isApproved
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              }`}
                            >
                              {sub.status}
                            </span>

                            <span className="text-xs text-slate-400 font-semibold">
                              ₹{sub.amountRupees} (${sub.amountDollar})
                            </span>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                              <span>{sub.clientName}</span>
                              <span className="text-xs font-mono text-slate-400 font-normal">
                                ({sub.clientEmail})
                              </span>
                            </h4>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-500 font-sans">12-Digit UPI UTR:</span>
                              <span className="text-indigo-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                                {sub.transactionId}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(`utr_${sub.id}`, sub.transactionId)}
                                className="p-1 hover:text-white cursor-pointer"
                                title="Copy UTR"
                              >
                                {copiedCodeId === `utr_${sub.id}` ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>

                            <div>
                              <span className="text-slate-500 font-sans">Submitted: </span>
                              <span>{new Date(sub.submittedAt).toLocaleString()}</span>
                            </div>

                            {sub.approvedBy && (
                              <div className="text-emerald-400">
                                <span>Approved by: {sub.approvedBy}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto justify-end">
                          {isPending && (
                            <button
                              type="button"
                              onClick={() => handleApproveSubscription(sub)}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-md shadow-emerald-600/30 cursor-pointer active:scale-95 flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve &amp; Grant Credits</span>
                            </button>
                          )}

                          <a
                            href={`https://wa.me/919787537372?text=${encodeURIComponent(
                              `🔔 Checking subscription payment receipt for LE FLOU:\nClient: ${sub.clientName}\nEmail: ${sub.clientEmail}\nPlan: ${sub.planId} (${sub.credits} Credits)\nAmount: ₹${sub.amountRupees} ($${sub.amountDollar})\nUTR Number: ${sub.transactionId}\nStatus: ${sub.status}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                            title="Verify on WhatsApp 9787537372"
                          >
                            <Phone className="w-4 h-4 text-emerald-400" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
