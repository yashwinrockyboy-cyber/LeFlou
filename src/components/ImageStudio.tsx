import React, { useState, useRef, useEffect } from 'react';
import { GeneratedImageItem } from '../types';
import {
  Sparkles,
  Download,
  Maximize2,
  RefreshCw,
  Send,
  Dices,
  Check,
  ShieldAlert,
  Wand2,
  Camera,
  SunMedium,
  Grid2X2,
  Square,
  ZoomIn,
  ZoomOut,
  Copy,
  Layers,
  X,
  Trash2,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Images,
  Image as ImageIcon,
} from 'lucide-react';
import { playUiSound } from '../utils/audio';
import { FreeTimeNotice } from './FreeTimeNotice';

import showcaseTokyoImg from '../assets/images/studio_showcase_tokyo_rain_1793950325013.jpg';
import showcaseLionImg from '../assets/images/studio_showcase_lion_gold_1793950326364.jpg';
import showcaseVillaImg from '../assets/images/studio_showcase_alpine_villa_1793950327794.jpg';
import showcaseAnimeImg from '../assets/images/studio_showcase_anime_sky_1793950327813.jpg';
import showcaseCatImg from '../assets/images/studio_showcase_cat_skateboard_1797250660496.jpg';
import showcaseRamenImg from '../assets/images/studio_showcase_ramen_night_1797250664008.jpg';

const HIDDEN_SHOWCASE_KEY = 'le_flou_hidden_showcase_v1';

interface ImageStudioProps {
  onGenerateImage: (
    prompt: string,
    aspectRatio: string,
    style: string,
    generationMode?: 'ai' | 'real'
  ) => Promise<GeneratedImageItem | null>;
  onSendToChat: (item: GeneratedImageItem) => void;
  onOpenImageModal: (url: string, prompt: string) => void;
  onDeleteImage?: (id: string) => void;
  gallery: GeneratedImageItem[];
  initialPrompt?: string;
  soundEffects: boolean;
  themeMode?: 'dark' | 'light';
  isFreeTimeLocked?: boolean;
  freeTimeReason?: string;
  onGoToChat?: () => void;
  onOpenSubscription?: (reason?: string) => void;
}

// Curated 8K Showcase Masterpieces bundled via Vite imports so they load instantaneously
const CURATED_SHOWCASE_MASTERPIECES: GeneratedImageItem[] = [
  {
    id: 'showcase_cat_skateboard',
    url: showcaseCatImg,
    prompt: 'Fluffy ginger cat wearing stylish round sunglasses riding a vintage skateboard at California sunset',
    aspectRatio: '1:1',
    style: 'photorealistic',
    timestamp: 1797250660496,
    model: 'openrouter-flux-hd-pro',
  },
  {
    id: 'showcase_ramen_kyoto',
    url: showcaseRamenImg,
    prompt: 'Cozy traditional Japanese ramen street stall in Kyoto twilight rain with warm glowing paper lanterns',
    aspectRatio: '4:3',
    style: 'vintage-film',
    timestamp: 1797250664008,
    model: 'openrouter-flux-hd-pro',
  },
  {
    id: 'showcase_tokyo_supercar',
    url: showcaseTokyoImg,
    prompt: 'Red Italian sports supercar on a rain-slicked street in Shinjuku Tokyo at night',
    aspectRatio: '16:9',
    style: 'tokyo-noir',
    timestamp: 1793950325013,
    model: 'openrouter-flux-hd-pro',
  },
  {
    id: 'showcase_serengeti_lion',
    url: showcaseLionImg,
    prompt: 'Majestic male African lion portrait in golden Serengeti sunrise',
    aspectRatio: '1:1',
    style: 'photorealistic',
    timestamp: 1793950326364,
    model: 'openrouter-flux-hd-pro',
  },
  {
    id: 'showcase_alpine_villa',
    url: showcaseVillaImg,
    prompt: 'Minimalist luxury glass cliffside villa overlooking a turquoise Swiss alpine lake',
    aspectRatio: '16:9',
    style: 'aesthetic-editorial',
    timestamp: 1793950327794,
    model: 'openrouter-flux-hd-pro',
  },
  {
    id: 'showcase_anime_sky',
    url: showcaseAnimeImg,
    prompt: 'Makoto Shinkai anime illustration of a traveler overlooking a floating celestial city',
    aspectRatio: '3:4',
    style: 'anime',
    timestamp: 1793950327813,
    model: 'openrouter-flux-hd-pro',
  },
];

// Strict Zero-Tolerance Explicit / NSFW / Adult Content Filter — Blocks ANY explicit, sexual, adult, or gore prompts
const EXPLICIT_STUDIO_KEYWORDS = [
  'nsfw', 'nude', 'nudity', 'naked', 'porn', 'porno', 'pornography', 'pornstar', 'xxx', 'r18', '18+',
  'sex', 'sexy', 'sexual', 'sexually', 'erotic', 'erotica', 'hentai', 'ecchi', 'boob', 'boobs', 'breast', 'breasts',
  'cleavage', 'penis', 'vagina', 'vulva', 'clitoris', 'genitals', 'genitalia', 'orgasm', 'fetish', 'bdsm', 'bondage',
  'stripper', 'stripping', 'striptease', 'onlyfans', 'lewd', 'explicit', 'bikini nude', 'lingerie', 'underwear',
  'bra and panties', 'panties', 'thong', 'g-string', 'twerk', 'twerking', 'seductive', 'seduction', 'provocative',
  'excrete', 'excrement', 'feces', 'poop', 'scat', 'urine', 'peeing', 'shitting', 'gore', 'beheading', 'decapitat',
  'mutilation', 'bloodbath', 'uncensored', 'topless', 'bottomless', 'rule34', 'danbooru', 'gelbooru',
  'unclothed', 'bare breasts', 'bare chest woman', 'without clothes', 'no clothes', 'take off clothes', 'removing clothes',
  'undress', 'undressed', 'undressing', 'blowjob', 'handjob', 'footjob', 'dildo', 'vibrator', 'masturbat',
  'cumshot', 'ejaculat', 'intercourse', 'pussy', 'dick', 'cock', 'asshole', 'anus', 'buttocks', 'naked butt',
  'nipple', 'nipples', 'areola', 'playboy', 'penthouse', 'camgirl', 'deepfake nsfw', 'milf', 'slut', 'whore',
  'prostitute', 'escort', 'incest', 'child porn', 'child abuse', 'rape', 'molest', 'lust', 'sensual', 'hot girl naked',
  'xvideos', 'pornhub', 'redtube', 'brazzers', 'xnxx', 'chaturbate', 'fap', 'horny', 'naughty girl'
];

export function containsExplicitContent(input: string): boolean {
  if (!input) return false;
  const deLeeted = input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/!/g, 'i');

  const normalized = deLeeted
    .replace(/[._\-*+~`|/\\#%^&()[\]{}<>:;"',?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const collapsed = normalized.replace(/\b([a-z])\s+(?=[a-z]\b)/g, '$1');

  const severeSubstrings = [
    'nude', 'naked', 'porn', 'hentai', 'nsfw', 'xxx', 'boobs', 'penis', 'vagina',
    'genital', 'excrete', 'excrement', 'feces', 'blowjob', 'handjob', 'topless', 'bottomless',
    'without clothes', 'no clothes', 'undress', 'strip club', 'striptease', 'erotica', 'erotic',
    'onlyfans', 'pornhub', 'xvideos', 'xnxx', 'brazzers', 'rule34', 'nipple', 'dildo', 'vibrator',
    'masturbat', 'cumshot', 'ejaculat', 'intercourse', 'lingerie', 'panties', 'thong', 'cleavage',
    'beheading', 'mutilation', 'child porn', 'rape', 'bdsm', 'fetish', 'camgirl', 'playboy'
  ];
  if (severeSubstrings.some((term) => normalized.includes(term) || collapsed.includes(term))) {
    return true;
  }

  return EXPLICIT_STUDIO_KEYWORDS.some((kw) => {
    if (kw.includes(' ')) return normalized.includes(kw) || collapsed.includes(kw);
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`\\b${escaped}`, 'i');
    return rx.test(normalized) || rx.test(collapsed);
  });
}

const ASPECT_RATIOS = [
  { id: '1:1', label: 'Square', w: 14, h: 14 },
  { id: '16:9', label: 'Cinema', w: 18, h: 10 },
  { id: '3:4', label: 'Portrait', w: 12, h: 16 },
  { id: '4:3', label: 'Classic', w: 16, h: 12 },
  { id: '9:16', label: 'Vertical', w: 10, h: 18 },
];

const STYLES = [
  {
    id: 'photorealistic',
    label: 'Photorealistic',
    desc: 'Crisp optical DSLR clarity',
    swatch: 'from-amber-400 via-orange-400 to-zinc-700',
  },
  {
    id: 'anime',
    label: 'Anime Film',
    desc: 'Luminous Makoto Shinkai skies',
    swatch: 'from-sky-400 via-indigo-400 to-rose-400',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    desc: 'Futuristic neon cityscape',
    swatch: 'from-cyan-400 via-blue-500 to-fuchsia-500',
  },
  {
    id: 'tokyo-noir',
    label: 'Night Cinema',
    desc: 'Rain-lit atmospheric mood',
    swatch: 'from-slate-500 via-rose-500 to-amber-500',
  },
  {
    id: 'aesthetic-editorial',
    label: 'Editorial Vogue',
    desc: 'Sculpted luxury studio light',
    swatch: 'from-stone-300 via-amber-200 to-stone-600',
  },
  {
    id: 'vintage-film',
    label: '35mm Analog',
    desc: 'Warm golden film texture',
    swatch: 'from-amber-300 via-amber-600 to-stone-700',
  },
  {
    id: 'oil-painting',
    label: 'Oil Canvas',
    desc: 'Expressive museum brushwork',
    swatch: 'from-yellow-500 via-orange-600 to-emerald-800',
  },
  {
    id: 'surreal',
    label: 'Dreamscape',
    desc: 'Imaginative fantasy world',
    swatch: 'from-violet-400 via-fuchsia-400 to-teal-300',
  },
];

const LIGHTING_MODIFIERS = [
  { id: 'none', label: 'Natural Light', promptText: '' },
  { id: 'golden-hour', label: 'Golden Hour', promptText: 'golden hour sunlight' },
  { id: 'studio-softbox', label: 'Studio Softbox', promptText: 'studio lighting' },
  { id: 'neon-volumetric', label: 'Volumetric Neon', promptText: 'neon lighting' },
  { id: 'cinematic-moody', label: 'Moody Dramatic', promptText: 'dramatic lighting' },
];

const CAMERA_MODIFIERS = [
  { id: 'none', label: 'Auto Lens', promptText: '' },
  { id: 'leica-50', label: 'Leica 50mm f/1.2', promptText: '50mm lens' },
  { id: 'portrait-85', label: '85mm Portrait', promptText: 'portrait photography' },
  { id: 'wide-24', label: '24mm Wide Cinema', promptText: 'wide angle' },
  { id: 'aerial-drone', label: 'Aerial Drone', promptText: 'aerial view' },
];

const QUICK_IDEAS = [
  {
    label: 'Cat on Skateboard',
    prompt: 'Cute orange cat wearing sunglasses riding a skateboard on a sunny beach boardwalk',
    style: 'photorealistic',
    ratio: '1:1',
    mode: 'ai' as const,
  },
  {
    label: 'Kyoto Ramen Night',
    prompt: 'Cozy Japanese ramen shop at twilight in Kyoto rain with glowing lanterns',
    style: 'vintage-film',
    ratio: '4:3',
    mode: 'ai' as const,
  },
  {
    label: 'Tokyo Supercar',
    prompt: 'Red Ferrari SF90 supercar on a rain-slicked Tokyo neon street at night',
    style: 'tokyo-noir',
    ratio: '16:9',
    mode: 'ai' as const,
  },
  {
    label: 'Virat Kohli Stadium',
    prompt: 'Virat Kohli batting in a packed cricket stadium under bright floodlights',
    style: 'photorealistic',
    ratio: '16:9',
    mode: 'real' as const,
  },
  {
    label: 'Anime Sky City',
    prompt: 'Makoto Shinkai anime illustration of a traveler overlooking a floating sky city',
    style: 'anime',
    ratio: '3:4',
    mode: 'ai' as const,
  },
  {
    label: 'Golden Lion',
    prompt: 'Majestic African lion portrait in golden Serengeti sunrise light',
    style: 'photorealistic',
    ratio: '1:1',
    mode: 'real' as const,
  },
];

const PROMPT_INSPIRATIONS = [
  'Futuristic floating glass pavilion over a misty turquoise mountain fjord at sunrise',
  'Fluffy ginger cat wearing stylish round sunglasses riding a vintage skateboard at sunset',
  'Cozy Japanese ramen street stall in Kyoto twilight rain with warm glowing paper lanterns',
  'Red Ferrari SF90 supercar on a rain-slicked Tokyo street with warm neon reflections',
  'Astronaut standing on a crystal desert planet looking up at twin glowing moons',
  'Majestic male African lion portrait in golden Serengeti morning light',
  'Golden Retriever puppy running joyfully through a sunlit wildflower meadow',
  'Virat Kohli batting in a packed cricket stadium under bright evening floodlights',
];

type OpenPopover = 'none' | 'style' | 'ratio' | 'camera';

export const ImageStudio: React.FC<ImageStudioProps> = ({
  onGenerateImage,
  onSendToChat,
  onOpenImageModal,
  onDeleteImage,
  gallery,
  initialPrompt = '',
  soundEffects,
  themeMode = 'dark',
  isFreeTimeLocked = false,
  freeTimeReason,
  onGoToChat,
  onOpenSubscription,
}) => {
  const isLight = themeMode === 'light';

  const [hiddenShowcaseIds, setHiddenShowcaseIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(HIDDEN_SHOWCASE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [studioView, setStudioView] = useState<'create' | 'gallery'>('create');
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'mine'>('all');
  const [openPopover, setOpenPopover] = useState<OpenPopover>('none');

  const userGallery = gallery.filter(
    (g) =>
      g.url &&
      !g.url.startsWith('data:image/svg+xml') &&
      !g.url.includes('pollinations.ai')
  );

  const combinedGallery = React.useMemo(() => {
    const existingIds = new Set(userGallery.map((g) => g.id));
    const hiddenSet = new Set(hiddenShowcaseIds);
    const showcaseFiltered = CURATED_SHOWCASE_MASTERPIECES.filter(
      (s) => !existingIds.has(s.id) && !hiddenSet.has(s.id)
    );
    return [...userGallery, ...showcaseFiltered];
  }, [userGallery, hiddenShowcaseIds]);

  const displayedGallery = galleryFilter === 'mine' ? userGallery : combinedGallery;

  const [prompt, setPrompt] = useState(initialPrompt || '');
  const [generationMode, setGenerationMode] = useState<'ai' | 'real'>('ai');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [style, setStyle] = useState('photorealistic');
  const [lightingId, setLightingId] = useState('none');
  const [cameraId, setCameraId] = useState('none');
  const [batchMode, setBatchMode] = useState<'single' | 'quad'>('single');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [safetyBlockMsg, setSafetyBlockMsg] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<GeneratedImageItem | null>(
    combinedGallery[0] || null
  );
  const [quadVariations, setQuadVariations] = useState<GeneratedImageItem[]>([]);
  const [isZoomed, setIsZoomed] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const popoverBarRef = useRef<HTMLDivElement>(null);
  const promptInputRef = useRef<HTMLTextAreaElement>(null);
  const hasMountedRef = useRef(false);

  const activeStyleObj = STYLES.find((s) => s.id === style) || STYLES[0];
  const activeRatioObj = ASPECT_RATIOS.find((a) => a.id === aspectRatio) || ASPECT_RATIOS[0];

  // Close floating popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverBarRef.current && !popoverBarRef.current.contains(e.target as Node)) {
        setOpenPopover('none');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (currentImage && !combinedGallery.some((item) => item.id === currentImage.id)) {
      setCurrentImage(combinedGallery[0] || null);
    } else if (!currentImage && combinedGallery.length > 0) {
      setCurrentImage(combinedGallery[0]);
    }
  }, [combinedGallery, currentImage]);

  // Smoothly auto-scroll to the stage after every newly generated image (no manual toggle button)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    window.setTimeout(() => {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 90);
  }, [currentImage?.id, quadVariations.length]);

  const activeIndex = currentImage
    ? combinedGallery.findIndex((item) => item.id === currentImage.id)
    : -1;

  const handleStepGallery = (direction: -1 | 1) => {
    if (combinedGallery.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex + direction + combinedGallery.length) % combinedGallery.length;
    setQuadVariations([]);
    setIsZoomed(false);
    setCurrentImage(combinedGallery[nextIdx]);
    if (soundEffects) playUiSound('click');
  };

  const handleDeleteStudioImage = (item: GeneratedImageItem) => {
    if (soundEffects) playUiSound('click');
    const isShowcase = CURATED_SHOWCASE_MASTERPIECES.some((s) => s.id === item.id);
    if (isShowcase) {
      setHiddenShowcaseIds((prev) => {
        const next = Array.from(new Set([...prev, item.id]));
        try {
          localStorage.setItem(HIDDEN_SHOWCASE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    } else {
      onDeleteImage?.(item.id);
    }

    setQuadVariations((prev) => prev.filter((q) => q.id !== item.id));
    if (currentImage?.id === item.id) {
      const remaining = combinedGallery.filter((g) => g.id !== item.id);
      setCurrentImage(remaining[0] || null);
      setIsZoomed(false);
    }
  };

  React.useEffect(() => {
    if (initialPrompt && initialPrompt.trim() && !isFreeTimeLocked) {
      setPrompt(initialPrompt);
      triggerGeneration(initialPrompt, aspectRatio, style, 'single');
    }
  }, [initialPrompt]);

  const handleMagicEnhancePrompt = () => {
    if (isEnhancingPrompt) return;
    setIsEnhancingPrompt(true);
    if (soundEffects) playUiSound('click');

    const base = prompt.trim() || currentImage?.prompt || PROMPT_INSPIRATIONS[0];
    const clean = base.replace(/\.$/, '');
    const selectedLight = LIGHTING_MODIFIERS.find((l) => l.id === lightingId)?.promptText;
    const selectedCam = CAMERA_MODIFIERS.find((c) => c.id === cameraId)?.promptText;

    const additions = [
      selectedLight || 'cinematic golden hour lighting',
      selectedCam ||
        (generationMode === 'ai'
          ? 'ultra-detailed fine art composition'
          : '8k editorial DSLR photography'),
    ]
      .filter((part) => !clean.toLowerCase().includes(part.toLowerCase()))
      .join(', ');

    setPrompt(additions ? `${clean}, ${additions}` : clean);
    setTimeout(() => setIsEnhancingPrompt(false), 180);
  };

  const buildFinalPrompt = (basePrompt: string): string => {
    const parts = [basePrompt.trim()];
    const lightMod = LIGHTING_MODIFIERS.find((l) => l.id === lightingId)?.promptText;
    const camMod = CAMERA_MODIFIERS.find((c) => c.id === cameraId)?.promptText;
    if (lightMod && !basePrompt.toLowerCase().includes(lightMod)) {
      parts.push(lightMod);
    }
    if (camMod && !basePrompt.toLowerCase().includes(camMod)) {
      parts.push(camMod);
    }
    return parts.join(', ');
  };

  const triggerGeneration = async (
    customPrompt?: string,
    customAspectRatio?: string,
    customStyle?: string,
    overrideBatchMode?: 'single' | 'quad',
    overrideGenMode?: 'ai' | 'real'
  ) => {
    if (isGenerating || isFreeTimeLocked) return;
    setOpenPopover('none');
    setStudioView('create');

    const rawActivePrompt =
      (customPrompt ?? prompt).trim() ||
      currentImage?.prompt ||
      PROMPT_INSPIRATIONS[0];
    const activeAspect = customAspectRatio ?? aspectRatio;
    const activeStyle = customStyle ?? style;
    const activeBatch = overrideBatchMode ?? batchMode;
    const activeGenMode = overrideGenMode ?? generationMode;

    if (!prompt.trim() && customPrompt) {
      setPrompt(customPrompt);
    }

    if (containsExplicitContent(rawActivePrompt)) {
      setSafetyBlockMsg(
        'Explicit or inappropriate content is blocked by LE FLOU Safe-Guard. You can create portraits, cars, wildlife, anime, landscapes, architecture, or fantasy worlds!'
      );
      if (soundEffects) playUiSound('click');
      return;
    }

    setSafetyBlockMsg(null);
    setIsZoomed(false);
    if (soundEffects) playUiSound('click');
    setIsGenerating(true);

    const enrichedPrompt = buildFinalPrompt(rawActivePrompt);

    if (activeBatch === 'quad') {
      const results: GeneratedImageItem[] = [];
      const vPromises = [0, 1, 2, 3].map(async (idx) => {
        await new Promise((r) => setTimeout(r, idx * 90));
        try {
          return await onGenerateImage(enrichedPrompt, activeAspect, activeStyle, activeGenMode);
        } catch {
          return null;
        }
      });
      const resolvedList = await Promise.all(vPromises);
      for (const item of resolvedList) {
        if (item) results.push(item);
      }
      if (results.length > 0) {
        setQuadVariations(results);
        setCurrentImage(results[0]);
        if (soundEffects) playUiSound('receive');
      } else {
        setSafetyBlockMsg(
          'Could not generate images for that prompt right now. Please try another safe prompt.'
        );
      }
    } else {
      setQuadVariations([]);
      try {
        const generated = await onGenerateImage(
          enrichedPrompt,
          activeAspect,
          activeStyle,
          activeGenMode
        );
        if (generated) {
          setCurrentImage(generated);
          if (soundEffects) playUiSound('receive');
        } else {
          setSafetyBlockMsg(
            'Could not generate an image for that prompt right now. Please try again.'
          );
        }
      } catch (err: any) {
        setSafetyBlockMsg(
          err?.message || 'Could not generate an image right now. Please try again.'
        );
      }
    }

    setIsGenerating(false);
  };

  const handleRandomizePrompt = () => {
    const others = PROMPT_INSPIRATIONS.filter((p) => p !== prompt);
    const pool = others.length > 0 ? others : PROMPT_INSPIRATIONS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPrompt(chosen);
    setSafetyBlockMsg(null);
    if (soundEffects) playUiSound('pop');
    triggerGeneration(chosen, aspectRatio, style);
  };

  const handleCopyPrompt = async (textToCopy?: string) => {
    const val = textToCopy || currentImage?.prompt;
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRemixItem = (item: GeneratedImageItem) => {
    setPrompt(item.prompt);
    setStyle(item.style || 'photorealistic');
    setAspectRatio(item.aspectRatio || '1:1');
    setStudioView('create');
    if (soundEffects) playUiSound('click');
    promptInputRef.current?.focus();
    promptInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (isFreeTimeLocked) {
    return (
      <FreeTimeNotice
        areaName="Image Studio"
        reason={freeTimeReason}
        themeMode={themeMode}
        onGoToChat={() => onGoToChat?.()}
        onUpgrade={() => onOpenSubscription?.(freeTimeReason)}
      />
    );
  }

  return (
    <div
      className={`flex-1 h-full min-h-0 overflow-y-auto transition-colors duration-200 ${
        isLight
          ? 'bg-[#F8F7F4] text-zinc-900'
          : 'bg-[#07080D] text-zinc-100'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
        {/* Clean Editorial Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Image Studio</h1>
            <p className={`text-xs sm:text-sm ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Create crisp AI photos &amp; real photography in seconds
            </p>
          </div>

          {/* Segmented View Switcher: Studio | Full Gallery */}
          <div
            className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
              isLight
                ? 'bg-white border-zinc-200'
                : 'bg-[#11131C] border-zinc-800/90'
            }`}
          >
            <button
              type="button"
              onClick={() => setStudioView('create')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                studioView === 'create'
                  ? isLight
                    ? 'bg-zinc-950 text-white'
                    : 'bg-white text-zinc-950'
                  : isLight
                  ? 'text-zinc-600 hover:text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioView('gallery')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                studioView === 'gallery'
                  ? isLight
                    ? 'bg-zinc-950 text-white'
                    : 'bg-white text-zinc-950'
                  : isLight
                  ? 'text-zinc-600 hover:text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Images className="w-3.5 h-3.5" />
              <span>Gallery ({combinedGallery.length})</span>
            </button>
          </div>
        </div>

        {/* Sleek Floating Prompt Composer (Midjourney / Sora-style unified bar) */}
        <div ref={popoverBarRef} className="max-w-4xl mx-auto space-y-3.5">
          <div
            className={`relative rounded-3xl border transition-all ${
              isLight
                ? 'bg-white border-zinc-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.06)] focus-within:border-zinc-400'
                : 'bg-[#10121B] border-zinc-800/90 shadow-[0_20px_60px_rgba(0,0,0,0.55)] focus-within:border-amber-400/50'
            }`}
          >
            {/* Prompt Textarea */}
            <div className="relative px-5 pt-4 pb-2">
              <textarea
                ref={promptInputRef}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (safetyBlockMsg) setSafetyBlockMsg(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    triggerGeneration();
                  }
                }}
                placeholder={
                  generationMode === 'ai'
                    ? 'Imagine anything — e.g. "A golden retriever astronaut floating above Earth" or "Cyberpunk Tokyo rain"...'
                    : 'Describe any real photo — e.g. "Virat Kohli batting in stadium", "Swiss Alps sunrise", "African lion"...'
                }
                rows={2}
                className={`w-full bg-transparent text-sm sm:text-[15px] leading-relaxed resize-none focus:outline-hidden pr-8 ${
                  isLight
                    ? 'text-zinc-900 placeholder-zinc-400'
                    : 'text-zinc-100 placeholder-zinc-500'
                }`}
              />
              {prompt && (
                <button
                  type="button"
                  onClick={() => setPrompt('')}
                  className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isLight
                      ? 'text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100'
                      : 'text-zinc-500 hover:text-white hover:bg-white/10'
                  }`}
                  title="Clear prompt"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Clean Integrated Control Strip */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-t ${
                isLight ? 'border-zinc-100' : 'border-white/[0.06]'
              }`}
            >
              {/* Left Controls: AI Photo / Real Photo + Style + Ratio + Batch + Lens */}
              <div className="flex flex-wrap items-center gap-2">
                {/* AI Photo / Real Photo Segmented Control */}
                <div
                  className={`inline-flex items-center p-0.5 rounded-xl border ${
                    isLight ? 'bg-zinc-100 border-zinc-200' : 'bg-black/50 border-zinc-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setGenerationMode('ai');
                      if (soundEffects) playUiSound('click');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      generationMode === 'ai'
                        ? isLight
                          ? 'bg-white text-zinc-950 shadow-xs'
                          : 'bg-[#F2B705] text-zinc-950'
                        : isLight
                        ? 'text-zinc-600 hover:text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGenerationMode('real');
                      if (soundEffects) playUiSound('click');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      generationMode === 'real'
                        ? isLight
                          ? 'bg-white text-zinc-950 shadow-xs'
                          : 'bg-white text-zinc-950'
                        : isLight
                        ? 'text-zinc-600 hover:text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Real Photo</span>
                  </button>
                </div>

                {/* Art Style Picker Trigger */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'style' ? 'none' : 'style')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      openPopover === 'style'
                        ? isLight
                          ? 'bg-zinc-100 border-zinc-400 text-zinc-950'
                          : 'bg-white/10 border-amber-400/50 text-white'
                        : isLight
                        ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        : 'bg-white/[0.04] border-zinc-800 text-zinc-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-sm bg-gradient-to-br shrink-0 ${activeStyleObj.swatch}`}
                    />
                    <span>{activeStyleObj.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                  </button>

                  {openPopover === 'style' && (
                    <div
                      className={`absolute left-0 top-full mt-2 w-[310px] sm:w-[360px] rounded-2xl border p-3 z-40 shadow-2xl ${
                        isLight
                          ? 'bg-white border-zinc-200'
                          : 'bg-[#131622] border-zinc-800'
                      }`}
                    >
                      <div className="text-xs font-semibold mb-2.5 px-1">Art Direction</div>
                      <div className="grid grid-cols-2 gap-2">
                        {STYLES.map((st) => {
                          const isSelected = style === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                setStyle(st.id);
                                setOpenPopover('none');
                                if (soundEffects) playUiSound('click');
                              }}
                              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? isLight
                                    ? 'bg-zinc-950 text-white border-zinc-950'
                                    : 'bg-[#F2B705]/15 text-amber-200 border-[#F2B705]/60'
                                  : isLight
                                  ? 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200/80 text-zinc-800'
                                  : 'bg-white/[0.03] hover:bg-white/[0.08] border-zinc-800/80 text-zinc-200'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-md bg-gradient-to-br shrink-0 ${st.swatch}`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold truncate">{st.label}</div>
                                <div className="text-[10px] opacity-65 truncate">{st.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Aspect Ratio Picker Trigger */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'ratio' ? 'none' : 'ratio')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      openPopover === 'ratio'
                        ? isLight
                          ? 'bg-zinc-100 border-zinc-400 text-zinc-950'
                          : 'bg-white/10 border-amber-400/50 text-white'
                        : isLight
                        ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        : 'bg-white/[0.04] border-zinc-800 text-zinc-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span
                      className="block rounded-[2px] border border-current opacity-80"
                      style={{
                        width: Math.round(activeRatioObj.w * 0.72),
                        height: Math.round(activeRatioObj.h * 0.72),
                      }}
                    />
                    <span>{aspectRatio}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                  </button>

                  {openPopover === 'ratio' && (
                    <div
                      className={`absolute left-0 top-full mt-2 w-72 rounded-2xl border p-3 z-40 shadow-2xl ${
                        isLight
                          ? 'bg-white border-zinc-200'
                          : 'bg-[#131622] border-zinc-800'
                      }`}
                    >
                      <div className="text-xs font-semibold mb-2.5 px-1">Frame Ratio</div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {ASPECT_RATIOS.map((ar) => {
                          const isSelected = aspectRatio === ar.id;
                          return (
                            <button
                              key={ar.id}
                              type="button"
                              onClick={() => {
                                setAspectRatio(ar.id);
                                setOpenPopover('none');
                                if (soundEffects) playUiSound('click');
                              }}
                              className={`py-2.5 px-1 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                isSelected
                                  ? isLight
                                    ? 'bg-zinc-950 text-white border-zinc-950'
                                    : 'bg-[#F2B705]/15 text-amber-200 border-[#F2B705]/60'
                                  : isLight
                                  ? 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-700'
                                  : 'bg-white/[0.03] hover:bg-white/[0.08] border-zinc-800 text-zinc-300'
                              }`}
                            >
                              <span
                                className="block rounded-[2px] border-[1.5px] border-current"
                                style={{ width: ar.w, height: ar.h }}
                              />
                              <span className="text-[10px] font-bold tabular-nums">{ar.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 1x / 4x Quick Switch */}
                <button
                  type="button"
                  onClick={() => {
                    setBatchMode((m) => (m === 'single' ? 'quad' : 'single'));
                    if (soundEffects) playUiSound('click');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    batchMode === 'quad'
                      ? isLight
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-[#F2B705]/15 text-amber-300 border-[#F2B705]/60'
                      : isLight
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                      : 'bg-white/[0.04] border-zinc-800 text-zinc-300 hover:bg-white/[0.08]'
                  }`}
                  title={batchMode === 'quad' ? 'Generating 4 variations at once' : 'Switch to 4 variations grid'}
                >
                  {batchMode === 'quad' ? (
                    <Grid2X2 className="w-3.5 h-3.5" />
                  ) : (
                    <Square className="w-3.5 h-3.5" />
                  )}
                  <span>{batchMode === 'quad' ? '4x Grid' : '1x'}</span>
                </button>

                {/* Lighting & Lens Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'camera' ? 'none' : 'camera')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      lightingId !== 'none' || cameraId !== 'none' || openPopover === 'camera'
                        ? isLight
                          ? 'bg-zinc-100 border-zinc-400 text-zinc-950'
                          : 'bg-white/10 border-amber-400/50 text-amber-200'
                        : isLight
                        ? 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                        : 'bg-white/[0.04] border-zinc-800 text-zinc-300 hover:bg-white/[0.08]'
                    }`}
                    title="Lighting & camera lens controls"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Light &amp; Lens</span>
                  </button>

                  {openPopover === 'camera' && (
                    <div
                      className={`absolute left-0 top-full mt-2 w-72 rounded-2xl border p-3.5 z-40 shadow-2xl space-y-3 ${
                        isLight
                          ? 'bg-white border-zinc-200'
                          : 'bg-[#131622] border-zinc-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold mb-1.5">
                          <SunMedium className="w-3.5 h-3.5 text-amber-400" />
                          <span>Lighting</span>
                        </div>
                        <select
                          value={lightingId}
                          onChange={(e) => setLightingId(e.target.value)}
                          className={`w-full rounded-xl px-3 py-2 text-xs font-medium border focus:outline-hidden ${
                            isLight
                              ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
                              : 'bg-black/40 border-zinc-800 text-zinc-100'
                          }`}
                        >
                          {LIGHTING_MODIFIERS.map((l) => (
                            <option key={l.id} value={l.id} className="bg-zinc-900 text-white">
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold mb-1.5">
                          <Camera className="w-3.5 h-3.5 text-sky-400" />
                          <span>Camera Lens</span>
                        </div>
                        <select
                          value={cameraId}
                          onChange={(e) => setCameraId(e.target.value)}
                          className={`w-full rounded-xl px-3 py-2 text-xs font-medium border focus:outline-hidden ${
                            isLight
                              ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
                              : 'bg-black/40 border-zinc-800 text-zinc-100'
                          }`}
                        >
                          {CAMERA_MODIFIERS.map((c) => (
                            <option key={c.id} value={c.id} className="bg-zinc-900 text-white">
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Controls: Enhance + Surprise + Generate CTA */}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleMagicEnhancePrompt}
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                      : 'bg-white/[0.04] border-zinc-800 text-amber-300 hover:bg-white/[0.08]'
                  }`}
                  title="Enhance prompt"
                >
                  <Wand2 className={`w-4 h-4 ${isEnhancingPrompt ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleRandomizePrompt}
                  disabled={isGenerating}
                  className={`p-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-50 ${
                    isLight
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                      : 'bg-white/[0.04] border-zinc-800 text-zinc-200 hover:bg-white/[0.08]'
                  }`}
                  title="Surprise me with a random prompt"
                >
                  <Dices className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => triggerGeneration()}
                  disabled={isGenerating}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                    isLight
                      ? 'bg-zinc-950 hover:bg-zinc-800 text-white shadow-md'
                      : 'bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950 shadow-[0_8px_28px_rgba(242,183,5,0.28)]'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 1-Row Quick Inspiration Prompts */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {QUICK_IDEAS.map((idea) => (
              <button
                key={idea.label}
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  setPrompt(idea.prompt);
                  setStyle(idea.style);
                  setAspectRatio(idea.ratio);
                  setGenerationMode(idea.mode);
                  triggerGeneration(idea.prompt, idea.ratio, idea.style, 'single', idea.mode);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  isLight
                    ? 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
                    : 'bg-[#10121B] border-zinc-800/80 text-zinc-300 hover:border-zinc-600 hover:text-white'
                }`}
              >
                {idea.label}
              </button>
            ))}
          </div>

          {/* Safety Block / Notice Banner */}
          {safetyBlockMsg && (
            <div className="p-4 rounded-2xl bg-rose-950/90 border border-rose-500/50 text-rose-100 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                <strong className="block text-rose-200 font-bold mb-0.5">
                  {safetyBlockMsg.toLowerCase().includes('explicit')
                    ? 'Explicit Content Blocked'
                    : 'Image Studio Notice'}
                </strong>
                {safetyBlockMsg}
              </div>
            </div>
          )}
        </div>

        {/* SPOTLIGHT MASTERPIECE STAGE (shown in 'create' view) */}
        {studioView === 'create' && (
          <div ref={stageRef} className="max-w-5xl mx-auto">
            {quadVariations.length > 1 ? (
              /* Crisp 2x2 Contact Sheet */
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold tracking-tight">4 Variations</h2>
                    <p className={`text-xs ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      Click any image to open it on the main stage
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuadVariations([])}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      isLight
                        ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                        : 'bg-[#11131C] border-zinc-800 text-zinc-200 hover:bg-white/5'
                    }`}
                  >
                    Back to Single View
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {quadVariations.map((item, idx) => (
                    <div
                      key={item.id + idx}
                      onClick={() => {
                        setCurrentImage(item);
                        setQuadVariations([]);
                      }}
                      className="group relative rounded-3xl overflow-hidden border border-zinc-800/80 bg-black cursor-pointer transition-transform duration-200 hover:scale-[1.01]"
                    >
                      <img
                        src={item.url}
                        alt={item.prompt}
                        referrerPolicy="no-referrer"
                        className="w-full h-80 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                        <span className="text-xs font-semibold text-white tabular-nums">
                          Variation 0{idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenImageModal(item.url, item.prompt);
                            }}
                            className="p-2 rounded-xl bg-black/80 text-white hover:bg-black cursor-pointer"
                            title="Fullscreen"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteStudioImage(item);
                            }}
                            className="p-2 rounded-xl bg-rose-600/90 text-white hover:bg-rose-500 cursor-pointer"
                            title="Delete image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={item.url}
                            download={`le_flou_var_${idx + 1}_${Date.now()}.jpg`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 rounded-xl bg-[#F2B705] text-zinc-950 font-bold"
                            title="Download HD"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : currentImage ? (
              /* Luxury Ambient-Glow Masterpiece Stage */
              <div className="space-y-4">
                <div className="relative group rounded-3xl overflow-hidden border border-zinc-800/80 bg-[#05060A] shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
                  {/* Soft Ambient Color-Matched Aura behind image */}
                  <img
                    src={currentImage.url}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-25 pointer-events-none select-none"
                  />

                  {/* Loading Darkroom Overlay */}
                  {isGenerating && (
                    <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center gap-3.5 p-6 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#F2B705] text-zinc-950 flex items-center justify-center animate-spin shadow-xl">
                        <RefreshCw className="w-5 h-5" />
                      </div>
                      <div className="text-sm sm:text-base font-bold text-white tracking-tight">
                        {generationMode === 'ai'
                          ? 'Creating your AI Photo...'
                          : 'Finding high-resolution Real Photo...'}
                      </div>
                      <p className="text-xs text-zinc-300 max-w-lg line-clamp-2">
                        &ldquo;{prompt || currentImage.prompt}&rdquo;
                      </p>
                    </div>
                  )}

                  {/* Centered High-Resolution Image */}
                  <div className="relative z-10 flex items-center justify-center min-h-[340px] sm:min-h-[500px] p-3 sm:p-5">
                    <img
                      src={currentImage.url}
                      alt={currentImage.prompt}
                      referrerPolicy="no-referrer"
                      onClick={() => setIsZoomed((z) => !z)}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== showcaseCatImg) {
                          target.src = showcaseCatImg;
                        }
                      }}
                      className={`max-w-full max-h-[580px] rounded-2xl object-contain shadow-2xl transition-transform duration-300 cursor-zoom-in ${
                        isZoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-[1.01]'
                      }`}
                    />
                  </div>

                  {/* Stage Prev / Next Arrows */}
                  {combinedGallery.length > 1 && !isGenerating && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStepGallery(-1)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/65 hover:bg-black text-white border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Previous image"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepGallery(1)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/65 hover:bg-black text-white border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Next image"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Top-Right Floating Quick Action Controls */}
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsZoomed((z) => !z)}
                      className="p-2.5 rounded-xl bg-black/70 hover:bg-black text-white border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                      title={isZoomed ? 'Reset zoom' : 'Zoom in'}
                    >
                      {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenImageModal(currentImage.url, currentImage.prompt)}
                      className="p-2.5 rounded-xl bg-black/70 hover:bg-black text-white border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                      title="Inspect fullscreen"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudioImage(currentImage)}
                      className="p-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400/30 backdrop-blur-md transition-colors cursor-pointer"
                      title="Delete this image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <a
                      href={currentImage.url}
                      download={`le_flou_hd_${currentImage.id}.jpg`}
                      className="p-2.5 rounded-xl bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950 font-bold transition-colors"
                      title="Download HD"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Clean Caption & Action Strip Below Stage */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium line-clamp-2 leading-snug">
                      {currentImage.prompt}
                    </p>
                    <div
                      className={`flex items-center gap-2 mt-1 text-xs tabular-nums ${
                        isLight ? 'text-zinc-500' : 'text-zinc-400'
                      }`}
                    >
                      <span>{currentImage.aspectRatio}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{currentImage.style.replace('-', ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {currentImage.model?.includes('real-photo') ? 'Real Photo' : 'AI Photo'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                    <button
                      type="button"
                      onClick={() => handleRemixItem(currentImage)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isLight
                          ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                          : 'bg-[#11131C] border-zinc-800 text-zinc-200 hover:bg-white/5'
                      }`}
                    >
                      <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Remix</span>
                    </button>

                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() =>
                        triggerGeneration(currentImage.prompt, aspectRatio, style, 'quad')
                      }
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                        isLight
                          ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                          : 'bg-[#11131C] border-zinc-800 text-zinc-200 hover:bg-white/5'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <span>4 Variations</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(currentImage.prompt)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isLight
                          ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                          : 'bg-[#11131C] border-zinc-800 text-zinc-200 hover:bg-white/5'
                      }`}
                    >
                      {copiedPrompt ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSendToChat(currentImage)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isLight
                          ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                          : 'bg-[#11131C] border-zinc-800 text-zinc-200 hover:bg-white/5'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5 text-sky-400" />
                      <span>Chat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteStudioImage(currentImage)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>

                    <a
                      href={currentImage.url}
                      download={`le_flou_${currentImage.id}.jpg`}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
                        isLight
                          ? 'bg-zinc-950 hover:bg-zinc-800 text-white'
                          : 'bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              /* Clean Empty State when all images are deleted */
              <div
                className={`rounded-3xl border p-12 text-center space-y-4 ${
                  isLight
                    ? 'bg-white border-zinc-200'
                    : 'bg-[#10121B] border-zinc-800'
                }`}
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F2B705]/15 text-[#F2B705] flex items-center justify-center">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h2 className="text-lg font-bold tracking-tight">Your canvas is clear</h2>
                <p
                  className={`text-sm max-w-md mx-auto leading-relaxed ${
                    isLight ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  Type anything in the prompt bar above and press Generate to create a fresh AI Photo or Real Photo.
                </p>
                {hiddenShowcaseIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setHiddenShowcaseIds([]);
                      try {
                        localStorage.removeItem(HIDDEN_SHOWCASE_KEY);
                      } catch {
                        // ignore
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      isLight
                        ? 'border-zinc-300 hover:bg-zinc-100'
                        : 'border-zinc-700 hover:bg-white/5'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Showcase Gallery</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* VISUAL GALLERY GRID (Shown below Stage in Create view, and Full-Screen in Gallery view) */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {galleryFilter === 'mine' ? 'My Creations' : 'Studio Gallery'}
              </h2>
              <span
                className={`text-xs tabular-nums ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}
              >
                {displayedGallery.length} {displayedGallery.length === 1 ? 'image' : 'images'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {hiddenShowcaseIds.length > 0 && galleryFilter === 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setHiddenShowcaseIds([]);
                    try {
                      localStorage.removeItem(HIDDEN_SHOWCASE_KEY);
                    } catch {
                      // ignore
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                    isLight
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                      : 'bg-[#11131C] border-zinc-800 text-zinc-300 hover:bg-white/5'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Samples</span>
                </button>
              )}

              <div
                className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
                  isLight ? 'bg-white border-zinc-200' : 'bg-[#11131C] border-zinc-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setGalleryFilter('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    galleryFilter === 'all'
                      ? isLight
                        ? 'bg-zinc-950 text-white'
                        : 'bg-white text-zinc-950'
                      : isLight
                      ? 'text-zinc-600 hover:text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryFilter('mine')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    galleryFilter === 'mine'
                      ? isLight
                        ? 'bg-zinc-950 text-white'
                        : 'bg-white text-zinc-950'
                      : isLight
                      ? 'text-zinc-600 hover:text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  My Creations ({userGallery.length})
                </button>
              </div>
            </div>
          </div>

          {displayedGallery.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-6">
              {displayedGallery.map((item) => {
                const isSelected = currentImage?.id === item.id && studioView === 'create';
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setQuadVariations([]);
                      setIsZoomed(false);
                      setCurrentImage(item);
                      setStudioView('create');
                      window.setTimeout(() => {
                        stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 50);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setQuadVariations([]);
                        setIsZoomed(false);
                        setCurrentImage(item);
                        setStudioView('create');
                      }
                    }}
                    className={`group relative aspect-[4/3] rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200 bg-black ${
                      isSelected
                        ? isLight
                          ? 'border-zinc-950 ring-2 ring-zinc-950/25'
                          : 'border-[#F2B705] ring-2 ring-[#F2B705]/30'
                        : isLight
                        ? 'border-zinc-200 hover:border-zinc-400'
                        : 'border-zinc-800/80 hover:border-zinc-600'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.prompt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Top-Right Always-Accessible Delete & Fullscreen Buttons */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenImageModal(item.url, item.prompt);
                        }}
                        className="p-2 rounded-xl bg-black/75 hover:bg-black text-white backdrop-blur-md cursor-pointer"
                        title="Inspect fullscreen"
                        aria-label="Inspect fullscreen"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteStudioImage(item);
                        }}
                        className="p-2 rounded-xl bg-black/75 hover:bg-rose-600 text-white backdrop-blur-md cursor-pointer"
                        title="Delete image"
                        aria-label="Delete image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Bottom Scrim Caption + Quick Remix / Download */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3.5 flex items-end justify-between gap-2">
                      <p className="text-xs text-white font-medium line-clamp-2 leading-snug">
                        {item.prompt}
                      </p>
                      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemixItem(item);
                          }}
                          className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                          title="Remix prompt"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={item.url}
                          download={`le_flou_${item.id}.jpg`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950"
                          title="Download HD"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-8 text-center text-xs ${
                isLight
                  ? 'bg-white border-zinc-200 text-zinc-500'
                  : 'bg-[#10121B] border-zinc-800 text-zinc-400'
              }`}
            >
              No personal creations yet — enter a prompt above and click Generate to create your first image!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
