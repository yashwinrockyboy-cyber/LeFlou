export type SubscriptionPlan = 'Free' | 'Silver' | 'Gold' | 'Pro' | 'Platinum' | 'Founder' | 'CEO' | 'CTO' | 'MD';

export const CREDIT_COSTS = {
  VOICE_TTS: 1, // Text to Voice: 1 Credit
  IMAGE_GEN: 0, // Image Generation: 100% Free for everyone
  LOGO_GEN: 5, // Logo Maker Generation: 5 Credits
  CHAT_MESSAGE: 0, // Chat: 100% Free for everyone
} as const;

export interface SubscriptionRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  requestedPlan: 'Silver' | 'Gold' | 'Pro' | 'Platinum';
  amountText: string;
  credits: number;
  paymentPhone: string;
  senderPhoneOrRef: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  approvedAt?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: SubscriptionPlan;
  credits: number;
  imagesGeneratedCount: number;
  isFounder?: boolean;
  isCeo?: boolean;
  isCto?: boolean;
  isMd?: boolean;
  role?: 'Founder' | 'CEO' | 'CTO' | 'MD' | 'Member';
  isAuthenticated?: boolean;
  subscriptionExpiresAt?: number;
  planPeriod?: 'day' | 'month' | 'year' | 'permanent';
  pendingPlanRequest?: 'Silver' | 'Gold' | 'Pro' | 'Platinum';
  createdAt: number;
}

export interface WebCitation {
  title: string;
  url: string;
  snippet?: string;
}

export interface CanvasArtifact {
  id: string;
  title: string;
  language: string;
  code: string;
}

export interface DynamicRouteInfo {
  id: 'jolly-chat' | 'fact-lookup' | 'code' | 'data-analysis' | 'brainstorm' | 'writing' | 'general';
  label: string;
  systemHint: string;
  enableWebSearch: boolean;
  enableDeepThinking: boolean;
}

export interface WorkspaceFile {
  id: string;
  name: string;
  size: string;
  content: string;
  addedAt: number;
}

export interface WorkspaceSpace {
  id: string;
  name: string;
  description: string;
  customInstructions: string;
  files: WorkspaceFile[];
  memoryEnabled: boolean;
  createdAt: number;
}

export interface MemoryItem {
  id: string;
  spaceId: string; // scoped per Space so personal details never bleed into work
  content: string;
  enabled: boolean;
  createdAt: number;
}

export interface ProactiveReminder {
  id: string;
  spaceId: string;
  title: string;
  prompt: string;
  cadence: 'once' | 'daily' | 'weekly';
  scheduleTime: string;
  completed: boolean;
  createdAt: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  images?: string[];
  videos?: { url: string; name: string; size: string; duration?: number }[];
  audioFiles?: { url: string; name: string; size: string; data?: string }[];
  audio?: string;
  files?: { name: string; size: string; type: string; content?: string; data?: string }[];
  isVoiceMessage?: boolean;
  generatedImage?: {
    url: string;
    prompt: string;
    aspectRatio: string;
    style: string;
    model?: string;
  };
  generatedVideo?: {
    url: string;
    prompt: string;
    aspectRatio: string;
    style: string;
    duration?: number;
    model?: string;
  };
  audioSpeechUrl?: string;
  isLoading?: boolean;
  modelName?: string;
  thinkingProcess?: string;
  citations?: WebCitation[];
  canvasArtifact?: CanvasArtifact;
  presentationDeck?: PresentationDeck;
  generatedLogo?: GeneratedLogoItem;
  appToolType?: 'ppt' | 'translator' | 'image' | 'logo';
  routedMode?: { id: string; label: string };
  suggestedFollowUps?: string[];
}

export interface ChatSession {
  id: string;
  userId?: string;
  spaceId?: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  isStarred?: boolean;
  modelMode?: 'ultra-think' | 'flash' | 'creative';
  systemInstruction?: string;
  temperature?: number;
}

export interface GeneratedImageItem {
  id: string;
  url: string;
  prompt: string;
  aspectRatio: string;
  style: string;
  timestamp: number;
  model?: string;
}

export interface GeneratedVideoItem {
  id: string;
  url: string;
  prompt: string;
  aspectRatio: string;
  style: string;
  timestamp: number;
  duration?: number;
  model?: string;
}

export type ViewTab = 'chat' | 'image-studio' | 'logo-maker' | 'voice-mode' | 'gallery' | 'canvas' | 'developer-website' | 'translator';

export interface GeneratedLogoItem {
  id: string;
  url: string;
  brandName: string;
  tagline?: string;
  prompt: string;
  style: string;
  palette: string;
  containerShape?: string;
  background?: string;
  layoutForm?: 'stacked' | 'horizontal' | 'badge-crest' | 'emblem-only' | 'wordmark';
  fontFamily?: string;
  fontSize?: number;
  letterSpacing?: number;
  fontWeight?: string;
  emblemShape?: string;
  primaryColor?: string;
  secondaryColor?: string;
  photoUrl?: string;
  removeBackground?: boolean;
  timestamp: number;
  model?: string;
}

export interface SlideMetric {
  label: string;
  value: string;
  subtext?: string;
}

export interface SlideItem {
  id: string;
  layout: 'title' | 'bullets' | 'split' | 'metrics' | 'quote' | 'conclusion' | 'photo-split' | 'photo-hero';
  title: string;
  subtitle?: string;
  bullets?: string[];
  leftColumn?: { title: string; points: string[] };
  rightColumn?: { title: string; points: string[] };
  metrics?: SlideMetric[];
  quoteText?: string;
  quoteAuthor?: string;
  photoUrl?: string;
  photoCaption?: string;
  photoPosition?: 'left' | 'right' | 'card' | 'background';
  customSentences?: string[];
  presenterNotes?: string;
  badge?: string;
}

export interface PresentationTypography {
  fontFamily: 'sans' | 'mono' | 'serif' | 'display';
  titleSize: 'sm' | 'md' | 'lg' | 'xl';
  bodySize: 'sm' | 'md' | 'lg';
  alignment: 'left' | 'center';
}

export interface PresentationDeck {
  id: string;
  title: string;
  topic: string;
  theme: 'obsidian' | 'luxury-gold' | 'emerald' | 'cosmic' | 'minimal-light';
  typography?: PresentationTypography;
  slides: SlideItem[];
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  voice: 'Kore' | 'Zephyr' | 'Fenrir' | 'Puck' | 'Charon';
  temperature: number;
  soundEffects: boolean;
  autoSpeakResponse: boolean;
  autoScroll: boolean; // Auto-scroll chat & studio feeds to newest message
  customSystemPrompt: string;
  speechSpeed: number; // 0.75, 1, 1.25, 1.5, 2
  webGroundingEnabled: boolean; // ChatGPT / Gemini live web search toggle
  deepThinkingEnabled: boolean; // Gemini Extended Thinking toggle
  secondaryApiKey?: string;
  themeMode?: 'dark' | 'light'; // Light / Dark theme background mode
}
