import {
  AppSettings,
  ChatSession,
  GeneratedImageItem,
  GeneratedLogoItem,
  MemoryItem,
  ProactiveReminder,
  SubscriptionPlan,
  SubscriptionRequest,
  UserProfile,
  WorkspaceSpace,
} from '../types';

const SESSIONS_KEY = 'nexa_ai_chat_sessions_v3';
const CURRENT_SESSION_ID_KEY = 'nexa_ai_current_session_id_v3';
const GALLERY_KEY = 'nexa_ai_generated_images_v3';
const LOGOS_KEY = 'le_flou_saved_logos_v1';
const SETTINGS_KEY = 'nexa_ai_settings_v3';
const USER_KEY = 'nexa_ai_current_user_v6';
const USERS_LIST_KEY = 'nexa_ai_registered_users_v6';
const SUB_REQUESTS_KEY = 'nexa_ai_subscription_requests_v2';

const LEGACY_USER_KEYS = [
  'nexa_ai_current_user',
  'nexa_ai_current_user_v1',
  'nexa_ai_current_user_v2',
  'nexa_ai_current_user_v3',
  'nexa_ai_current_user_v4',
  'nexa_ai_current_user_v5',
  'nexa_ai_registered_users',
  'nexa_ai_registered_users_v1',
  'nexa_ai_registered_users_v2',
  'nexa_ai_registered_users_v3',
  'nexa_ai_registered_users_v4',
  'nexa_ai_registered_users_v5',
  'nexa_ai_subscription_requests_v1',
];

export function purgeLegacyAuthStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const k of LEGACY_USER_KEYS) {
      localStorage.removeItem(k);
    }
  } catch {
    // ignore
  }
}

export const OWNER_PAYMENT_NUMBER = '9787537372';

// Strictly restricted personal executive emails only (no public @leflou.ai or @nexa.ai aliases)
export const FOUNDER_EMAILS = [
  'hamdanfaaris@gmail.com',
  'hamdanfaaris@gamil.com',
  'farishamdan@gmail.com',
  'faarishamdan@gmail.com',
  'faarishamdan.kn12849@kamalaniketan.com',
  'yashwinrockyboy@gmail.com',
];

// STRICT Developer Access Allowlist — completely invisible for all other IDs
export const DEVELOPER_ACCESS_EMAILS = [
  'hamdanfaaris@gmail.com',
  'hamdanfaaris@gamil.com',
  'yashwinrockyboy@gmail.com',
];

export function isDeveloperAccessEmail(email?: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase().replace(/\s+/g, '');
  return DEVELOPER_ACCESS_EMAILS.includes(clean);
}

export function isBlockedAliasEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return (
    clean.endsWith('@leflou.ai') ||
    clean.endsWith('@nexa.ai') ||
    clean === 'ceo@gmail.com' ||
    clean === 'founder@gmail.com' ||
    clean === 'cto@gmail.com'
  );
}

export interface PlanDetails {
  id: SubscriptionPlan;
  name: string;
  period: string;
  credits: number;
  priceDollar: number;
  priceRupees: number;
  priceLabel: string;
  badge: string;
  description: string;
  features: string[];
  isPopular?: boolean;
}

export const SUBSCRIPTION_PLANS: PlanDetails[] = [
  {
    id: 'Silver',
    name: 'SILVER',
    period: 'Free Forever',
    credits: 100,
    priceDollar: 0,
    priceRupees: 0,
    priceLabel: '₹0 FREE',
    badge: 'FREE FOREVER',
    description: 'Unlimited free AI Chat & Image Studio for everyone, plus 2 free daily uses on all other tools.',
    features: [
      'Unlimited Free AI Chatbot',
      'Unlimited Free Image Studio (AI & Real Photos)',
      '2 Free Uses / Day on Docs, Forge, Logo & Other Tools',
      'Zero Credit Cost on Chat & Image Generation',
    ],
  },
  {
    id: 'Gold',
    name: 'GOLD',
    period: 'year',
    credits: 5000,
    priceDollar: 12,
    priceRupees: 999,
    priceLabel: 'Rs. 999/year',
    badge: 'MOST POPULAR',
    description: 'High-capacity yearly creator plan with unlimited free chat & images plus 100 daily studio tool uses.',
    features: [
      'Unlimited Free Pro AI Chatbot',
      'Unlimited Free AI Image Studio',
      '100 Other Uses / Day (Docs, Forge, Logo, Voice & Tools)',
      'Priority Speed & Auto-Routing',
    ],
    isPopular: true,
  },
  {
    id: 'Platinum',
    name: 'PLATINUM',
    period: 'year',
    credits: 999999,
    priceDollar: 24,
    priceRupees: 1999,
    priceLabel: 'Rs. 1,999/year',
    badge: 'UNLIMITED VIP',
    description: 'Unlimited power across every AI feature — unlimited chat, images, documents, code & all tools.',
    features: [
      'Unlimited AI Chatbot & All Knowledge',
      'Unlimited AI Images / Day',
      'Unlimited Documents, Code & Easy Tools',
      'Priority Speed Across Every Device',
    ],
  },
];

// Executive accounts (Founder & CEO)
export function isAuthorizedFullPlanEmail(email?: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase().replace(/\s+/g, '');
  return (
    clean === 'hamdanfaaris@gmail.com' ||
    clean === 'hamdanfaaris@gamil.com' ||
    clean === 'yashwinrockyboy@gmail.com' ||
    clean === 'faarishamdan@gmail.com' ||
    clean === 'farishamdan@gmail.com' ||
    clean === 'faarishamdan.kn12849@kamalaniketan.com' ||
    clean === 'hamdanfaaris' ||
    clean === 'yashwinrockyboy'
  );
}

// VIP Complimentary Free Platinum Emails (hamdanfaaris@gmail.com, yashwinrockyboy@gmail.com, user@gmail.com)
export function isFreeVipEmail(email?: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase().replace(/\s+/g, '');
  return isAuthorizedFullPlanEmail(clean) || clean === 'user@gmail.com';
}

export function getExecutiveRoleFromEmail(email: string): {
  isExec: boolean;
  role?: 'Founder' | 'CEO';
  name?: string;
  hasFullPlan: boolean;
} {
  if (!email) return { isExec: false, hasFullPlan: false };
  const clean = email.trim().toLowerCase().replace(/\s+/g, '');

  if (
    clean === 'hamdanfaaris@gmail.com' ||
    clean === 'hamdanfaaris@gamil.com' ||
    clean === 'faarishamdan@gmail.com' ||
    clean === 'farishamdan@gmail.com' ||
    clean === 'faarishamdan.kn12849@kamalaniketan.com' ||
    clean === 'hamdanfaaris'
  ) {
    return { isExec: true, role: 'Founder', name: 'Faaris Hamdan', hasFullPlan: true };
  }
  if (clean === 'yashwinrockyboy@gmail.com' || clean === 'yashwinrockyboy') {
    return { isExec: true, role: 'CEO', name: 'Yashwin Muthukrishnan', hasFullPlan: true };
  }
  return { isExec: false, hasFullPlan: clean === 'user@gmail.com' };
}

export function isFounderEmail(email: string): boolean {
  return isAuthorizedFullPlanEmail(email);
}

export function hasUnlimitedCredits(user?: UserProfile | null): boolean {
  if (!user) return false;
  if (user.email && !isBlockedAliasEmail(user.email) && isFreeVipEmail(user.email)) {
    return true;
  }
  if (!user.isAuthenticated) return false;
  if (
    user.plan === 'Platinum' ||
    user.plan === 'Founder' ||
    user.plan === 'CEO' ||
    user.plan === 'CTO' ||
    user.plan === 'MD'
  ) {
    return true;
  }
  return false;
}

export function deductUserCredits(
  user: UserProfile,
  amount: number,
  onUpdateUser: (u: UserProfile) => void
): boolean {
  // Platinum, Founder, and authorized full-access accounts have unlimited credits
  if (hasUnlimitedCredits(user)) {
    return true;
  }

  const currentCredits = typeof user.credits === 'number' ? user.credits : 100;
  if (currentCredits < amount) {
    return false; // Not enough credits
  }

  const updated: UserProfile = {
    ...user,
    credits: Math.max(0, currentCredits - amount),
  };
  onUpdateUser(updated);
  return true;
}

export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(clean);
}

export interface PlanCapabilities {
  maxImages: number;
  maxDocumentsPerDay: number;
  maxForgeOtherPerDay: number;
  isUnlimitedImages: boolean;
  isUnlimitedAll: boolean;
  canUseInterviewVoice: boolean;
  priceRupees: number;
  name: string;
  badgeText: string;
}

export function getPlanCapabilities(
  plan: SubscriptionPlan,
  isFounder?: boolean,
  email?: string
): PlanCapabilities {
  const isVipFree = isFreeVipEmail(email);
  if (
    isVipFree ||
    isFounder ||
    plan === 'Founder' ||
    plan === 'CEO' ||
    plan === 'CTO' ||
    plan === 'MD' ||
    plan === 'Platinum'
  ) {
    return {
      maxImages: 999999,
      maxDocumentsPerDay: 999999,
      maxForgeOtherPerDay: 999999,
      isUnlimitedImages: true,
      isUnlimitedAll: true,
      canUseInterviewVoice: true,
      priceRupees: isVipFree || isFounder || plan !== 'Platinum' ? 0 : 1999,
      name: isVipFree || isFounder || plan !== 'Platinum' ? 'PLATINUM VIP (100% FREE)' : 'PLATINUM (Unlimited)',
      badgeText: isVipFree || isFounder ? '100% FREE VIP' : 'UNLIMITED VIP',
    };
  }

  if (plan === 'Gold' || plan === 'Pro') {
    return {
      maxImages: 999999,
      maxDocumentsPerDay: 100,
      maxForgeOtherPerDay: 100,
      isUnlimitedImages: true,
      isUnlimitedAll: false,
      canUseInterviewVoice: true,
      priceRupees: 999,
      name: 'GOLD (Rs. 999/year)',
      badgeText: 'GOLD PRO',
    };
  }

  // SILVER FREE default tier: ₹0 Unlimited Free Chat & Image Studio, 2 Free Uses/Day on all other tools
  return {
    maxImages: 999999,
    maxDocumentsPerDay: 2,
    maxForgeOtherPerDay: 2,
    isUnlimitedImages: true,
    isUnlimitedAll: false,
    canUseInterviewVoice: false,
    priceRupees: 0,
    name: 'SILVER (₹0 FREE)',
    badgeText: 'SILVER FREE',
  };
}

// --- DAILY QUOTA TRACKING (Everyone: Unlimited Chat & Images | Silver/Guest: 2 other tools/day | Gold: 100/day | Platinum/VIP: Unlimited) ---
const DAILY_USAGE_KEY = 'le_flou_daily_usage_v1';

export type DailyQuotaKind = 'images' | 'documents' | 'forgeOther';

export interface DailyUsageRecord {
  dateKey: string;
  images: number;
  documents: number;
  forgeOther: number;
}

function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function loadDailyUsage(): DailyUsageRecord {
  const today = getTodayDateKey();
  if (typeof window === 'undefined') {
    return { dateKey: today, images: 0, documents: 0, forgeOther: 0 };
  }
  try {
    const raw = localStorage.getItem(DAILY_USAGE_KEY);
    if (!raw) return { dateKey: today, images: 0, documents: 0, forgeOther: 0 };
    const parsed = JSON.parse(raw) as DailyUsageRecord;
    if (parsed.dateKey !== today) {
      return { dateKey: today, images: 0, documents: 0, forgeOther: 0 };
    }
    return {
      dateKey: today,
      images: Number(parsed.images) || 0,
      documents: Number(parsed.documents) || 0,
      forgeOther: Number(parsed.forgeOther) || 0,
    };
  } catch {
    return { dateKey: today, images: 0, documents: 0, forgeOther: 0 };
  }
}

export function incrementDailyUsage(kind: DailyQuotaKind): DailyUsageRecord {
  const current = loadDailyUsage();
  const next: DailyUsageRecord = {
    ...current,
    [kind]: (current[kind] || 0) + 1,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(DAILY_USAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function checkDailyQuota(
  user: UserProfile | undefined | null,
  kind: DailyQuotaKind
): { allowed: boolean; used: number; limit: number; unlimited: boolean } {
  const usage = loadDailyUsage();

  // Image Generation is 100% FREE & UNLIMITED for everyone (guests, Silver, Gold, Platinum, VIP)
  if (kind === 'images') {
    return { allowed: true, used: usage.images || 0, limit: 999999, unlimited: true };
  }

  const isVip = isFreeVipEmail(user?.email);
  if (isVip || hasUnlimitedCredits(user)) {
    return { allowed: true, used: 0, limit: 999999, unlimited: true };
  }
  const isGuest = !user || !user.isAuthenticated || !user.email;
  const caps = getPlanCapabilities(user?.plan || 'Silver', Boolean(user?.isFounder), user?.email);
  if (caps.isUnlimitedAll) {
    return { allowed: true, used: 0, limit: 999999, unlimited: true };
  }

  // Paid Gold/Pro users get 100 uses/day on non-chat/non-image tools
  if (!isGuest && (user?.plan === 'Gold' || user?.plan === 'Pro')) {
    const limit = kind === 'documents' ? caps.maxDocumentsPerDay : caps.maxForgeOtherPerDay;
    const used = usage[kind] || 0;
    return {
      allowed: used < limit,
      used,
      limit,
      unlimited: false,
    };
  }

  // Guest & normal Silver free users: strictly 2 free uses/day across all other tools (Docs, Forge, Logo, Translator, Voice, etc.)
  const totalOtherUsed = (usage.documents || 0) + (usage.forgeOther || 0);
  const freeOtherLimit = 2;
  return {
    allowed: totalOtherUsed < freeOtherLimit,
    used: totalOtherUsed,
    limit: freeOtherLimit,
    unlimited: false,
  };
}

export interface FreeTimeStatus {
  isVipOrPaid: boolean;
  isGuest: boolean;
  isImageLocked: boolean;
  isForgeLocked: boolean;
  isStudioLocked: boolean;
  imagesUsed: number;
  imagesLimit: number;
  forgeUsed: number;
  forgeLimit: number;
  docsUsed: number;
  docsLimit: number;
  reason: string;
}

export function getFreeTimeStatus(user: UserProfile | undefined | null): FreeTimeStatus {
  const isVip = isFreeVipEmail(user?.email);
  const isGuest = !user || !user.isAuthenticated || !user.email;
  const isActivePaid = Boolean(
    user?.isAuthenticated &&
      (user.plan === 'Platinum' ||
        user.plan === 'Gold' ||
        user.plan === 'Pro' ||
        user.plan === 'Founder' ||
        user.plan === 'CEO' ||
        user.plan === 'CTO' ||
        user.plan === 'MD')
  );
  const isExpiredPaid = Boolean(
    user?.subscriptionExpiresAt && Date.now() > user.subscriptionExpiresAt && !isVip && !user?.isFounder
  );

  if (isVip || hasUnlimitedCredits(user) || (isActivePaid && !isExpiredPaid)) {
    const caps = getPlanCapabilities(user?.plan || 'Platinum', Boolean(user?.isFounder), user?.email);
    const usage = loadDailyUsage();
    return {
      isVipOrPaid: true,
      isGuest: false,
      isImageLocked: false,
      isForgeLocked: false,
      isStudioLocked: false,
      imagesUsed: usage.images,
      imagesLimit: caps.maxImages,
      forgeUsed: usage.forgeOther,
      forgeLimit: caps.maxForgeOtherPerDay,
      docsUsed: usage.documents,
      docsLimit: caps.maxDocumentsPerDay,
      reason: '',
    };
  }

  const usage = loadDailyUsage();
  const forgeQ = checkDailyQuota(user, 'forgeOther');
  const docQ = checkDailyQuota(user, 'documents');
  const totalOtherUsed = (usage.documents || 0) + (usage.forgeOther || 0);
  const freeOtherLimit = 2;

  // Chat & Image Generation are ALWAYS 100% FREE & UNLOCKED for everyone
  const isImageLocked = false;
  const isOtherToolsLocked = isExpiredPaid || totalOtherUsed >= freeOtherLimit || !forgeQ.allowed || !docQ.allowed;
  const isForgeLocked = isOtherToolsLocked;
  const isStudioLocked = isOtherToolsLocked;

  const reason = isExpiredPaid
    ? 'Your subscription period has ended. Chat and Image Studio remain 100% free — upgrade anytime to unlock unlimited Forge Studio, Documents, Logo Maker, and all Pro tools.'
    : 'Your 2 free daily uses for extra tools have been completed. Chat and Image Studio remain 100% free forever — upgrade to Gold or Platinum to unlock unlimited Forge Studio, Documents, Logo Maker, Translator, and Voice Mode.';

  return {
    isVipOrPaid: false,
    isGuest,
    isImageLocked,
    isForgeLocked,
    isStudioLocked,
    imagesUsed: usage.images || 0,
    imagesLimit: 999999,
    forgeUsed: totalOtherUsed,
    forgeLimit: freeOtherLimit,
    docsUsed: totalOtherUsed,
    docsLimit: freeOtherLimit,
    reason,
  };
}

export const DEFAULT_SETTINGS: AppSettings = {
  voice: 'Kore',
  temperature: 0.7,
  soundEffects: true,
  autoSpeakResponse: false,
  autoScroll: true,
  customSystemPrompt: '',
  speechSpeed: 1.0,
  webGroundingEnabled: true,
  deepThinkingEnabled: true,
  secondaryApiKey: '',
  themeMode: 'dark',
};

const GUEST_CHAT_COUNT_KEY = 'le_flou_guest_chat_count_v2';

export function getGuestChatCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(GUEST_CHAT_COUNT_KEY);
    return raw ? parseInt(raw, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

export function incrementGuestChatCount(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const next = getGuestChatCount() + 1;
    localStorage.setItem(GUEST_CHAT_COUNT_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function resetGuestChatCount(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(GUEST_CHAT_COUNT_KEY);
  } catch {
    // ignore
  }
}

export const UNAUTHENTICATED_USER: UserProfile = {
  id: 'usr_unauth',
  name: 'Guest User (Free Day Pass)',
  email: '',
  avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=GuestUser&backgroundColor=334155',
  plan: 'Free',
  credits: 100,
  imagesGeneratedCount: 0,
  isFounder: false,
  isCeo: false,
  isCto: false,
  role: 'Member',
  isAuthenticated: false,
  createdAt: Date.now(),
};

export const DEFAULT_GUEST_USER: UserProfile = UNAUTHENTICATED_USER;

export function createNewSession(title?: string, userId?: string): ChatSession {
  const id = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  return {
    id,
    userId: userId || DEFAULT_GUEST_USER.id,
    title: title || 'New Conversation',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
    isStarred: false,
    modelMode: 'ultra-think',
    temperature: 0.7,
  };
}

export function loadCurrentUser(): UserProfile {
  if (typeof window === 'undefined') return UNAUTHENTICATED_USER;
  purgeLegacyAuthStorage();
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return UNAUTHENTICATED_USER;
    }
    const parsed: UserProfile = JSON.parse(raw);
    if (!parsed.isAuthenticated || !parsed.email || isBlockedAliasEmail(parsed.email)) {
      localStorage.removeItem(USER_KEY);
      return {
        ...UNAUTHENTICATED_USER,
        credits: typeof parsed.credits === 'number' && parsed.credits <= 1000 ? parsed.credits : 100,
      };
    }
    const isAuthorized = isAuthorizedFullPlanEmail(parsed.email);
    const isVipFree = isFreeVipEmail(parsed.email);
    if (isAuthorized) {
      const execInfo = getExecutiveRoleFromEmail(parsed.email);
      parsed.plan = execInfo.role || 'Founder';
      parsed.isFounder = true;
      parsed.isCeo = execInfo.role === 'CEO';
      parsed.isCto = false;
      parsed.role = execInfo.role;
      parsed.credits = 999999;
    } else if (isVipFree) {
      parsed.plan = 'Platinum';
      parsed.isFounder = false;
      parsed.isCeo = false;
      parsed.isCto = false;
      parsed.role = 'Member';
      parsed.credits = 999999;
    } else if (parsed.plan === 'Platinum') {
      parsed.credits = 999999;
    } else {
      parsed.isFounder = false;
      parsed.isCeo = false;
      parsed.isCto = false;
      parsed.role = 'Member';
      parsed.plan = parsed.plan === 'Gold' || parsed.plan === 'Pro' ? 'Gold' : 'Silver';
      parsed.credits = typeof parsed.credits === 'number' && parsed.credits <= 5000 ? parsed.credits : 100;
    }
    if (typeof parsed.imagesGeneratedCount !== 'number') {
      parsed.imagesGeneratedCount = 0;
    }
    return parsed;
  } catch {
    return UNAUTHENTICATED_USER;
  }
}

export function saveCurrentUser(user: UserProfile): void {
  if (typeof window === 'undefined') return;
  purgeLegacyAuthStorage();
  if (!user.isAuthenticated || !user.email || isBlockedAliasEmail(user.email)) {
    localStorage.removeItem(USER_KEY);
    try {
      // Remove any saved Founder/CEO/CTO or alias emails from localStorage on sign-out to prevent misuse
      const users = loadRegisteredUsers().filter(
        (u) => !isFounderEmail(u.email) && !isBlockedAliasEmail(u.email)
      );
      localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
    } catch {
      // ignore
    }
    return;
  }

  const isAuthorized = isAuthorizedFullPlanEmail(user.email);
  const isVipFree = isFreeVipEmail(user.email);
  const execInfo = getExecutiveRoleFromEmail(user.email);
  const isPlatinum = user.plan === 'Platinum' || isVipFree;
  const normalized: UserProfile = {
    ...user,
    isFounder: isAuthorized,
    isCeo: Boolean(isAuthorized && execInfo.role === 'CEO'),
    isCto: false,
    role: isAuthorized ? execInfo.role : 'Member',
    plan: isAuthorized ? (execInfo.role || 'Founder') : isVipFree ? 'Platinum' : user.plan || 'Silver',
    credits: isAuthorized || isPlatinum
      ? 999999
      : typeof user.credits === 'number' && user.credits <= 5000
      ? user.credits
      : 100,
    imagesGeneratedCount:
      typeof user.imagesGeneratedCount === 'number' ? user.imagesGeneratedCount : 0,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(normalized));

  // Do not persist Founder/CEO/CTO emails in public registered users list to prevent misuse after signout
  if (normalized.isAuthenticated && normalized.email && !execInfo.isExec) {
    try {
      const users = loadRegisteredUsers().filter(
        (u) => !isFounderEmail(u.email) && !isBlockedAliasEmail(u.email)
      );
      const idx = users.findIndex(
        (u) => u.id === normalized.id || u.email.toLowerCase() === normalized.email.toLowerCase()
      );
      if (idx >= 0) {
        users[idx] = normalized;
      } else {
        users.push(normalized);
      }
      localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
    } catch {
      // ignore
    }
  }
}

export function loadRegisteredUsers(): UserProfile[] {
  if (typeof window === 'undefined') return [];
  purgeLegacyAuthStorage();
  try {
    const raw = localStorage.getItem(USERS_LIST_KEY);
    if (!raw) return [];
    const parsed: UserProfile[] = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((u) => !isFounderEmail(u.email) && !isBlockedAliasEmail(u.email))
      : [];
  } catch {
    return [];
  }
}

export function loadSubscriptionRequests(): SubscriptionRequest[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SUB_REQUESTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveSubscriptionRequests(reqs: SubscriptionRequest[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SUB_REQUESTS_KEY, JSON.stringify(reqs));
  } catch {
    // ignore
  }
}

export function loadSessions(userId?: string): ChatSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const all: ChatSession[] = JSON.parse(raw);
    if (userId) {
      return all.filter((s) => !s.userId || s.userId === userId);
    }
    return all;
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    try {
      // Keep only the latest 3 base64 images across sessions if localStorage quota is reached
      let keptImages = 0;
      const compactSessions = sessions.slice(0, 12).map((s) => ({
        ...s,
        messages: s.messages.slice(-20).map((m) => {
          if (m.generatedImage?.url?.startsWith('data:image/')) {
            keptImages++;
            if (keptImages > 3) {
              const { generatedImage, ...rest } = m;
              return rest;
            }
          }
          return m;
        }),
      }));
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(compactSessions));
    } catch {
      // ignore
    }
  }
}

export function loadCurrentSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CURRENT_SESSION_ID_KEY);
}

export function saveCurrentSessionId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CURRENT_SESSION_ID_KEY, id);
}

export function loadGallery(): GeneratedImageItem[] {
  if (typeof window === 'undefined') return [];
  try {
    // One-time cleanup of legacy broken Pollinations banners & diagram items
    const cleanedFlag = localStorage.getItem('le_flou_gallery_v5_clean');
    if (!cleanedFlag) {
      localStorage.removeItem(GALLERY_KEY);
      localStorage.setItem('le_flou_gallery_v5_clean', '1');
      return [];
    }
    const raw = localStorage.getItem(GALLERY_KEY);
    if (!raw) return [];
    const parsed: GeneratedImageItem[] = JSON.parse(raw);
    return parsed.filter(
      (item) =>
        item &&
        item.url &&
        !item.url.includes('pollinations.ai') &&
        !item.url.startsWith('data:image/svg+xml')
    );
  } catch {
    return [];
  }
}

export function saveGallery(items: GeneratedImageItem[]): void {
  if (typeof window === 'undefined') return;
  const cleanItems = items.filter(
    (item) =>
      item &&
      item.url &&
      !item.url.includes('pollinations.ai') &&
      !item.url.startsWith('data:image/svg+xml')
  );
  try {
    const trimmed = cleanItems.slice(0, 12);
    localStorage.setItem(GALLERY_KEY, JSON.stringify(trimmed));
  } catch {
    try {
      const compact = cleanItems.slice(0, 4);
      localStorage.setItem(GALLERY_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSavedLogos(): GeneratedLogoItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOGOS_KEY);
    if (!raw) return [];
    const parsed: GeneratedLogoItem[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedLogos(logos: GeneratedLogoItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = logos.slice(0, 30);
    localStorage.setItem(LOGOS_KEY, JSON.stringify(trimmed));
  } catch {
    try {
      const compact = logos.slice(0, 10);
      localStorage.setItem(LOGOS_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }
}

// --- DEDICATED WORKSPACES / PROJECTS (SPACES) ---
const SPACES_KEY = 'le_flou_spaces_v1';
const ACTIVE_SPACE_KEY = 'le_flou_active_space_v1';
const MEMORIES_KEY = 'le_flou_memories_v1';
const REMINDERS_KEY = 'le_flou_reminders_v1';
const CUSTOM_AVATARS_KEY = 'le_flou_custom_avatars_v1';

export const DEFAULT_SPACES: WorkspaceSpace[] = [
  {
    id: 'space_personal',
    name: 'Personal',
    description: 'Daily questions, learning, and personal planning',
    customInstructions: 'Keep answers clear, friendly, practical, and easy to act on.',
    files: [],
    memoryEnabled: true,
    createdAt: 1700000000001,
  },
  {
    id: 'space_work',
    name: 'Work Projects',
    description: 'Reports, Python automation, strategy & executive briefs',
    customInstructions:
      'Respond like a concise senior partner. Use structured breakdowns, crisp action items, and keep personal context strictly separate.',
    files: [],
    memoryEnabled: true,
    createdAt: 1700000000002,
  },
  {
    id: 'space_creative',
    name: 'Creative Ideas',
    description: 'Brainstorming, storytelling, brand concepts & pitch decks',
    customInstructions:
      'Think boldly and laterally. Offer 3 distinct creative directions with strong hooks and fresh angles.',
    files: [],
    memoryEnabled: true,
    createdAt: 1700000000003,
  },
];

export function loadSpaces(): WorkspaceSpace[] {
  if (typeof window === 'undefined') return DEFAULT_SPACES;
  try {
    const raw = localStorage.getItem(SPACES_KEY);
    if (!raw) return DEFAULT_SPACES;
    const parsed: WorkspaceSpace[] = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SPACES;
  } catch {
    return DEFAULT_SPACES;
  }
}

export function saveSpaces(spaces: WorkspaceSpace[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SPACES_KEY, JSON.stringify(spaces));
  } catch {
    // ignore
  }
}

export function loadActiveSpaceId(): string {
  if (typeof window === 'undefined') return DEFAULT_SPACES[0].id;
  return localStorage.getItem(ACTIVE_SPACE_KEY) || DEFAULT_SPACES[0].id;
}

export function saveActiveSpaceId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_SPACE_KEY, id);
}

// --- MODULAR MEMORY CONTROLS (SCOPED PER SPACE) ---
export function loadMemories(): MemoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MEMORIES_KEY);
    if (!raw) return [];
    const parsed: MemoryItem[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMemories(memories: MemoryItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories.slice(0, 100)));
  } catch {
    // ignore
  }
}

// --- PROACTIVE FOLLOW-UPS & RECURRING REMINDERS ---
export function loadReminders(): ProactiveReminder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REMINDERS_KEY);
    if (!raw) return [];
    const parsed: ProactiveReminder[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReminders(reminders: ProactiveReminder[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders.slice(0, 60)));
  } catch {
    // ignore
  }
}

// --- CUSTOM PHOTO PER GMAIL ACCOUNT ---
export function loadCustomAvatarForEmail(email?: string): string | null {
  if (typeof window === 'undefined' || !email) return null;
  try {
    const raw = localStorage.getItem(CUSTOM_AVATARS_KEY);
    if (!raw) return null;
    const map: Record<string, string> = JSON.parse(raw);
    return map[email.trim().toLowerCase()] || null;
  } catch {
    return null;
  }
}

export function saveCustomAvatarForEmail(email: string, avatarDataUrl: string): void {
  if (typeof window === 'undefined' || !email) return;
  try {
    const raw = localStorage.getItem(CUSTOM_AVATARS_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[email.trim().toLowerCase()] = avatarDataUrl;
    localStorage.setItem(CUSTOM_AVATARS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

