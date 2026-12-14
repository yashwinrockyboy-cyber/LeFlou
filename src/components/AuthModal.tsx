import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import {
  X,
  Lock,
  Mail,
  User,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  LogOut,
  AlertCircle,
  UserPlus,
  Camera,
  Upload,
  Check,
  Crown,
} from 'lucide-react';
import { NexaLogo } from './NexaLogo';
import { playUiSound } from '../utils/audio';
import {
  OWNER_PAYMENT_NUMBER,
  getExecutiveRoleFromEmail,
  hasUnlimitedCredits,
  isFreeVipEmail,
  isValidEmail,
  isBlockedAliasEmail,
  loadRegisteredUsers,
  purgeLegacyAuthStorage,
  loadCustomAvatarForEmail,
  saveCustomAvatarForEmail,
} from '../utils/storage';

export const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const PRESET_AVATARS = [
  { id: 'emerald', label: 'Emerald', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=EmeraldFlow&backgroundColor=0f766e' },
  { id: 'aurora', label: 'Aurora', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=AuroraLime&backgroundColor=65a30d' },
  { id: 'obsidian', label: 'Obsidian', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=ObsidianPrime&backgroundColor=1e293b' },
  { id: 'prism', label: 'Prism', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=PrismStudio&backgroundColor=4f46e5' },
  { id: 'amber', label: 'Solar', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=SolarGold&backgroundColor=d97706' },
];

/** Compresses any uploaded photo into a crisp 220x220 JPEG data URL so it persists cleanly in localStorage */
function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 220;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Could not decode photo'));
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onLogin: (user: UserProfile, isNewJoiner?: boolean) => void;
  onUpdateUser?: (user: UserProfile) => void;
  onLogout: () => void;
  onOpenSubscription: () => void;
  soundEffects: boolean;
  guestTrialExceeded?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onUpdateUser,
  onLogout,
  onOpenSubscription,
  soundEffects,
  guestTrialExceeded,
}) => {
  const [authView, setAuthView] = useState<'gmail' | 'password'>('gmail');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showSwitchAccountForm, setShowSwitchAccountForm] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>('');
  const [photoSavedBanner, setPhotoSavedBanner] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formNonce, setFormNonce] = useState(() => Date.now());

  const photoInputRef = useRef<HTMLInputElement>(null);
  const profilePhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      purgeLegacyAuthStorage();
      setEmail('');
      setPassword('');
      setName('');
      setErrorMsg('');
      setAuthView('gmail');
      setCustomGoogleEmail('');
      setCustomGoogleName('');
      setSelectedAvatar('');
      setPhotoSavedBanner(false);
      setFormNonce(Date.now());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isLoggedOut = !currentUser.isAuthenticated || !currentUser.email;
  const showForm = isLoggedOut || showSwitchAccountForm;

  const handleUploadLoginPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarFile(file);
      if (compressed) {
        setSelectedAvatar(compressed);
        if (soundEffects) playUiSound('pop');
      }
    } catch {
      setErrorMsg('Could not process that image. Please try a JPG or PNG photo.');
    }
    e.target.value = '';
  };

  const handleUploadProfilePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarFile(file);
      if (compressed) {
        const updatedUser: UserProfile = {
          ...currentUser,
          avatar: compressed,
        };
        if (currentUser.email) {
          saveCustomAvatarForEmail(currentUser.email, compressed);
        }
        if (onUpdateUser) {
          onUpdateUser(updatedUser);
        } else {
          onLogin(updatedUser, false);
        }
        setPhotoSavedBanner(true);
        setTimeout(() => setPhotoSavedBanner(false), 2200);
        if (soundEffects) playUiSound('pop');
      }
    } catch {
      setErrorMsg('Could not update photo. Please try a JPG or PNG file.');
    }
    e.target.value = '';
  };

  const handleApplyPresetToProfile = (url: string) => {
    const updatedUser: UserProfile = {
      ...currentUser,
      avatar: url,
    };
    if (currentUser.email) {
      saveCustomAvatarForEmail(currentUser.email, url);
    }
    if (onUpdateUser) {
      onUpdateUser(updatedUser);
    } else {
      onLogin(updatedUser, false);
    }
    setPhotoSavedBanner(true);
    setTimeout(() => setPhotoSavedBanner(false), 1800);
    if (soundEffects) playUiSound('click');
  };

  const handleGoogleSignIn = (targetEmail: string, targetName?: string) => {
    setErrorMsg('');
    const cleanEmail = targetEmail.trim().toLowerCase();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setErrorMsg('Please enter a valid Gmail address (e.g., name@gmail.com).');
      return;
    }

    if (isBlockedAliasEmail(cleanEmail)) {
      setErrorMsg('Please sign in with your personal Gmail address.');
      return;
    }

    // Persist custom photo chosen during Gmail sign-in
    if (selectedAvatar) {
      saveCustomAvatarForEmail(cleanEmail, selectedAvatar);
    }
    const rememberedAvatar = selectedAvatar || loadCustomAvatarForEmail(cleanEmail);

    if (cleanEmail === 'yashwinrockyboy@gmail.com') {
      const ceoUser: UserProfile = {
        id: 'usr_ceo_yashwin',
        name: targetName?.trim() || 'Yashwin Muthukrishnan',
        email: 'yashwinrockyboy@gmail.com',
        avatar:
          rememberedAvatar ||
          'https://api.dicebear.com/7.x/shapes/svg?seed=YashwinCEO&backgroundColor=0f766e',
        plan: 'CEO',
        credits: 999999,
        imagesGeneratedCount: 0,
        isFounder: true,
        isCeo: true,
        isCto: false,
        role: 'CEO',
        planPeriod: 'permanent',
        isAuthenticated: true,
        createdAt: Date.now(),
      };
      if (soundEffects) playUiSound('receive');
      setShowSwitchAccountForm(false);
      onLogin(ceoUser, false);
      onClose();
      return;
    }

    if (
      cleanEmail === 'hamdanfaaris@gmail.com' ||
      cleanEmail === 'hamdanfaaris@gamil.com' ||
      cleanEmail === 'farishamdan@gmail.com' ||
      cleanEmail === 'faarishamdan@gmail.com'
    ) {
      const founderUser: UserProfile = {
        id: 'usr_founder_faris',
        name: targetName?.trim() || 'Faaris Hamdan',
        email: cleanEmail,
        avatar:
          rememberedAvatar ||
          'https://api.dicebear.com/7.x/shapes/svg?seed=FarisFounder&backgroundColor=d97706',
        plan: 'Founder',
        credits: 999999,
        imagesGeneratedCount: 0,
        isFounder: true,
        isCeo: false,
        isCto: false,
        role: 'Founder',
        planPeriod: 'permanent',
        isAuthenticated: true,
        createdAt: Date.now(),
      };
      if (soundEffects) playUiSound('receive');
      setShowSwitchAccountForm(false);
      onLogin(founderUser, false);
      onClose();
      return;
    }

    const existingUsers = loadRegisteredUsers();
    const existing = existingUsers.find(
      (u) => u.email && u.email.toLowerCase() === cleanEmail
    );

    const displayName =
      targetName?.trim() ||
      existing?.name ||
      cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    const userSeed = encodeURIComponent(displayName);
    const resolvedAvatar =
      rememberedAvatar ||
      existing?.avatar ||
      `https://api.dicebear.com/7.x/shapes/svg?seed=${userSeed}&backgroundColor=0f766e`;

    const isVipFreeAccount = isFreeVipEmail(cleanEmail);

    const loggedInUser: UserProfile = existing
      ? {
          ...existing,
          name: displayName,
          avatar: resolvedAvatar,
          isAuthenticated: true,
          role: 'Member',
          plan: isVipFreeAccount ? 'Platinum' : existing.plan || 'Silver',
          credits: isVipFreeAccount ? 999999 : existing.credits,
          planPeriod: isVipFreeAccount ? 'permanent' : existing.planPeriod,
        }
      : {
          id: 'usr_g_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
          name: displayName,
          email: cleanEmail,
          avatar: resolvedAvatar,
          plan: isVipFreeAccount ? 'Platinum' : 'Silver',
          credits: isVipFreeAccount ? 999999 : 100,
          imagesGeneratedCount: 0,
          isFounder: false,
          isCeo: false,
          isCto: false,
          role: 'Member',
          planPeriod: isVipFreeAccount ? 'permanent' : undefined,
          isAuthenticated: true,
          createdAt: Date.now(),
        };

    if (soundEffects) playUiSound('receive');
    setShowSwitchAccountForm(false);
    onLogin(loggedInUser, !existing);
    onClose();
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const rawInputEmail = email.trim().toLowerCase();
    const cleanPass = password.trim().toLowerCase();

    if (selectedAvatar && isValidEmail(rawInputEmail)) {
      saveCustomAvatarForEmail(rawInputEmail, selectedAvatar);
    }

    if (
      (rawInputEmail === 'yashwinrockyboy@gmail.com' ||
        rawInputEmail === 'yashwin' ||
        rawInputEmail.startsWith('yashwinrockyboy')) &&
      (cleanPass === 'yashwin' ||
        cleanPass.includes('yashwin') ||
        password.trim() === OWNER_PAYMENT_NUMBER)
    ) {
      handleGoogleSignIn('yashwinrockyboy@gmail.com', name || 'Yashwin Muthukrishnan');
      return;
    }

    if (
      (rawInputEmail === 'hamdanfaaris@gmail.com' ||
        rawInputEmail === 'hamdanfaaris@gamil.com' ||
        rawInputEmail === 'farishamdan@gmail.com' ||
        rawInputEmail === 'faarishamdan@gmail.com' ||
        rawInputEmail.startsWith('hamdanfaaris')) &&
      (cleanPass.includes('faris') ||
        cleanPass.includes('faaris') ||
        cleanPass.includes('hamdan') ||
        password.trim() === OWNER_PAYMENT_NUMBER)
    ) {
      handleGoogleSignIn(
        rawInputEmail.includes('@') ? rawInputEmail : 'hamdanfaaris@gmail.com',
        name || 'Faaris Hamdan'
      );
      return;
    }

    if (!isValidEmail(rawInputEmail)) {
      setErrorMsg('Please enter a valid personal email address (e.g., user@gmail.com).');
      return;
    }
    if (!password || password.trim().length < 4) {
      setErrorMsg('Please enter a valid password (minimum 4 characters).');
      return;
    }

    const execInfo = getExecutiveRoleFromEmail(rawInputEmail);
    if (execInfo.isExec) {
      setErrorMsg('Invalid executive password.');
      return;
    }

    handleGoogleSignIn(rawInputEmail, name);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#07181c] border border-teal-500/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <NexaLogo size="sm" />
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {showForm ? 'Sign in with Gmail' : 'Your Gmail Account'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {showForm ? 'LE FLOU · Arkeon Studios' : 'Customize photo & manage plan'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowSwitchAccountForm(false);
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hidden Photo Pickers */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadLoginPhoto}
          className="hidden"
        />
        <input
          ref={profilePhotoInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadProfilePhoto}
          className="hidden"
        />

        {/* Body */}
        <div className="p-6 overflow-y-auto max-h-[82vh]">
          {!showForm ? (
            /* Logged-in Gmail Profile View with Custom Photo Editor */
            <div className="space-y-5">
              <div className="flex flex-col items-center text-center gap-3 p-5 rounded-2xl bg-[#0b2328] border border-white/10">
                <div className="relative group">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-full object-cover border-2 border-lime-400/60 shadow-lg bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => profilePhotoInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg hover:bg-lime-300 transition-colors cursor-pointer"
                    title="Upload custom profile photo"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <div className="text-base font-bold text-white">{currentUser.name}</div>
                  <div className="text-xs text-teal-300 font-mono mt-0.5">{currentUser.email}</div>
                  <div className="text-xs text-lime-300 font-medium mt-1">
                    {hasUnlimitedCredits(currentUser)
                      ? `${currentUser.role || 'Executive'} Full Access`
                      : `${currentUser.plan} Plan Active`}
                  </div>
                </div>

                {/* Upload Custom Photo Button + Quick Presets */}
                <div className="w-full pt-2 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => profilePhotoInputRef.current?.click()}
                    className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-lime-300" />
                    <span>Upload Custom Photo</span>
                  </button>

                  <div className="flex items-center justify-center gap-2 pt-1">
                    {PRESET_AVATARS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPresetToProfile(preset.url)}
                        className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 cursor-pointer ${
                          currentUser.avatar === preset.url
                            ? 'border-lime-400 scale-105'
                            : 'border-white/15'
                        }`}
                        title={`Use ${preset.label} avatar`}
                      >
                        <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  {photoSavedBanner && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
                      <Check className="w-3.5 h-3.5" />
                      <span>Profile photo updated!</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Plan Advantages Shortcut (No Credits Shown) */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSubscription();
                }}
                className="w-full py-3 px-4 rounded-2xl bg-lime-400/15 hover:bg-lime-400/25 border border-lime-400/35 text-lime-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                <span>View Subscription Plan &amp; Advantages</span>
              </button>

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/8">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSwitchAccountForm(true);
                      setAuthView('gmail');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-teal-200 bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Switch Gmail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      purgeLegacyAuthStorage();
                      onLogout();
                      setShowSwitchAccountForm(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-white hover:bg-slate-200 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : authView === 'gmail' ? (
            /* Authentic Gmail-Style Sign-In Card with Custom Profile Photo Picker */
            <div className="space-y-4">
              {guestTrialExceeded && (
                <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Sign in with your Gmail account to continue unlimited conversations.</span>
                </div>
              )}

              <div className="text-center space-y-1.5 pt-1">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white shadow-md">
                  <GoogleIcon />
                </div>
                <h4 className="text-lg font-bold text-white">Sign in with Google</h4>
                <p className="text-xs text-slate-400">
                  Use your Gmail account and personalize your profile photo
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Custom Photo Customizer inside Gmail Login */}
              <div className="p-4 rounded-2xl bg-[#0b2328] border border-white/10 space-y-3">
                <div className="flex items-center gap-3.5">
                  <div className="relative shrink-0">
                    {selectedAvatar ? (
                      <img
                        src={selectedAvatar}
                        alt="Custom profile preview"
                        className="w-14 h-14 rounded-full object-cover border-2 border-lime-400/70"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-200 text-lg font-bold">
                        {(customGoogleName || customGoogleEmail || 'G')[0].toUpperCase()}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-slate-950 flex items-center justify-center shadow cursor-pointer hover:bg-lime-300"
                      title="Choose custom photo"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="text-xs font-semibold text-white">Customize Profile Photo</div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-lime-200 cursor-pointer transition-colors"
                      >
                        Upload Photo
                      </button>
                      {PRESET_AVATARS.slice(0, 4).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedAvatar(p.url)}
                          className={`w-6 h-6 rounded-full overflow-hidden border transition-transform hover:scale-110 cursor-pointer ${
                            selectedAvatar === p.url ? 'border-lime-400 scale-110' : 'border-white/20'
                          }`}
                        >
                          <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Gmail Fields */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">
                    Gmail Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && customGoogleEmail.trim()) {
                        e.preventDefault();
                        handleGoogleSignIn(customGoogleEmail, customGoogleName);
                      }
                    }}
                    placeholder="yourname@gmail.com"
                    autoFocus
                    className="w-full bg-[#041216] border border-white/15 focus:border-lime-400/70 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-hidden transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">
                    Display Name (optional)
                  </label>
                  <input
                    type="text"
                    value={customGoogleName}
                    onChange={(e) => setCustomGoogleName(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-[#041216] border border-white/15 focus:border-lime-400/70 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-hidden transition-all"
                  />
                </div>

                <button
                  type="button"
                  disabled={!customGoogleEmail.trim()}
                  onClick={() => handleGoogleSignIn(customGoogleEmail, customGoogleName)}
                  className="w-full py-3 rounded-xl bg-white hover:bg-lime-200 disabled:opacity-40 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                >
                  <GoogleIcon />
                  <span>Continue with Gmail</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setAuthView('password');
                  }}
                  className="text-xs text-slate-400 hover:text-teal-200 transition-colors cursor-pointer"
                >
                  Use email &amp; password instead
                </button>
              </div>
            </div>
          ) : (
            /* Email & Password Form */
            <form key={formNonce} onSubmit={handlePasswordSubmit} noValidate autoComplete="off" className="space-y-3.5">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setAuthView('gmail');
                }}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-900 bg-white hover:bg-slate-100 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <GoogleIcon />
                <span>Back to Gmail Sign-In &amp; Photo Picker</span>
              </button>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full bg-[#041216] border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-hidden focus:border-lime-400/70"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full bg-[#041216] border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-hidden focus:border-lime-400/70"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#041216] border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-hidden focus:border-lime-400/70"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-lime-300 hover:bg-lime-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs text-teal-300 hover:text-white cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign in' : 'Create new account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
