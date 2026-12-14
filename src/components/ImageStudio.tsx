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
  Contrast,
  Eye,
} from 'lucide-react';
import { playUiSound } from '../utils/audio';
import { FreeTimeNotice } from './FreeTimeNotice';

import realAlpineSupercarImg from '../assets/images/studio_real_alpine_supercar_1797252589294.jpg';
import realPortraitGoldenImg from '../assets/images/studio_real_portrait_golden_1797252589841.jpg';
import realSnowLeopardImg from '../assets/images/studio_real_snow_leopard_1797252590073.jpg';
import realWatchMacroImg from '../assets/images/studio_real_watch_macro_1797252591216.jpg';
import showcaseCatImg from '../assets/images/studio_showcase_cat_skateboard_1797250660496.jpg';
import showcaseRamenImg from '../assets/images/studio_showcase_ramen_night_1797250664008.jpg';
import showcaseTokyoImg from '../assets/images/studio_showcase_tokyo_rain_1793950325013.jpg';
import showcaseVillaImg from '../assets/images/studio_showcase_alpine_villa_1793950327794.jpg';

const HIDDEN_SHOWCASE_KEY = 'le_flou_hidden_showcase_v2';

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

interface DarkroomGrade {
  presetId: string;
  exposure: number; // 75..125 (default 100)
  contrast: number; // 75..135 (default 100)
  saturation: number; // 0..145 (default 100)
  warmth: number; // 0..35 (sepia %, default 0)
  vignette: number; // 0..60 (default 0)
}

const DEFAULT_GRADE: DarkroomGrade = {
  presetId: 'natural',
  exposure: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  vignette: 0,
};

const DARKROOM_PRESETS: {
  id: string;
  label: string;
  grade: Omit<DarkroomGrade, 'presetId'>;
}[] = [
  {
    id: 'natural',
    label: 'Original',
    grade: { exposure: 100, contrast: 100, saturation: 100, warmth: 0, vignette: 0 },
  },
  {
    id: 'leica-vivid',
    label: 'Leica Natural',
    grade: { exposure: 102, contrast: 109, saturation: 110, warmth: 3, vignette: 14 },
  },
  {
    id: 'portra-400',
    label: 'Portra 400',
    grade: { exposure: 104, contrast: 105, saturation: 108, warmth: 14, vignette: 16 },
  },
  {
    id: 'cinema-noir',
    label: 'Cinema Depth',
    grade: { exposure: 96, contrast: 118, saturation: 92, warmth: 4, vignette: 32 },
  },
  {
    id: 'crisp-clarity',
    label: 'Crisp Studio',
    grade: { exposure: 101, contrast: 114, saturation: 114, warmth: 0, vignette: 8 },
  },
  {
    id: 'monochrom',
    label: 'Monochrom',
    grade: { exposure: 102, contrast: 124, saturation: 0, warmth: 0, vignette: 24 },
  },
];

// Curated Hyper-Realistic Editorial Photography Masterpieces bundled via Vite imports
const CURATED_SHOWCASE_MASTERPIECES: GeneratedImageItem[] = [
  {
    id: 'showcase_real_alpine_supercar',
    url: realAlpineSupercarImg,
    prompt: 'Metallic silver Porsche 911 GT3 on a rain-slicked Swiss Alpine mountain pass at twilight blue hour',
    aspectRatio: '16:9',
    style: 'photorealistic',
    timestamp: 1797252589294,
    model: 'le-flou-ai-art-hd',
  },
  {
    id: 'showcase_real_portrait_golden',
    url: realPortraitGoldenImg,
    prompt: 'Editorial portrait beside a rain-beaded Parisian cafe window during golden hour sunset, 85mm f/1.4',
    aspectRatio: '3:4',
    style: 'vintage-film',
    timestamp: 1797252589841,
    model: 'le-flou-ai-art-hd',
  },
  {
    id: 'showcase_real_snow_leopard',
    url: realSnowLeopardImg,
    prompt: 'Wild snow leopard resting on a rocky Himalayan mountain ridge in falling snow, 400mm telephoto',
    aspectRatio: '4:3',
    style: 'photorealistic',
    timestamp: 1797252590073,
    model: 'le-flou-real-photo-hd',
  },
  {
    id: 'showcase_real_watch_macro',
    url: realWatchMacroImg,
    prompt: 'Brushed titanium mechanical chronograph wristwatch on wet dark volcanic stone, 120mm studio macro',
    aspectRatio: '1:1',
    style: 'aesthetic-editorial',
    timestamp: 1797252591216,
    model: 'le-flou-ai-art-hd',
  },
  {
    id: 'showcase_cat_skateboard',
    url: showcaseCatImg,
    prompt: 'Fluffy ginger cat wearing round sunglasses riding a vintage skateboard at California sunset',
    aspectRatio: '1:1',
    style: 'photorealistic',
    timestamp: 1797250660496,
    model: 'le-flou-ai-art-hd',
  },
  {
    id: 'showcase_ramen_kyoto',
    url: showcaseRamenImg,
    prompt: 'Traditional Japanese ramen street stall in Kyoto twilight rain with warm glowing paper lanterns',
    aspectRatio: '4:3',
    style: 'vintage-film',
    timestamp: 1797250664008,
    model: 'le-flou-ai-art-hd',
  },
  {
    id: 'showcase_tokyo_supercar',
    url: showcaseTokyoImg,
    prompt: 'Red Italian sports supercar on a rain-slicked street in Shinjuku Tokyo at night',
    aspectRatio: '16:9',
    style: 'tokyo-noir',
    timestamp: 1793950325013,
    model: 'le-flou-ai-art-hd',
  },
  {
    id: 'showcase_alpine_villa',
    url: showcaseVillaImg,
    prompt: 'Minimalist glass cliffside villa overlooking a turquoise Swiss alpine lake at golden sunrise',
    aspectRatio: '16:9',
    style: 'aesthetic-editorial',
    timestamp: 1793950327794,
    model: 'le-flou-real-photo-hd',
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
    label: 'Hyper-Realism',
    desc: 'Hasselblad optical DSLR clarity',
    swatch: 'from-stone-300 via-amber-400 to-zinc-800',
  },
  {
    id: 'vintage-film',
    label: '35mm Kodak',
    desc: 'Natural Portra analog grain',
    swatch: 'from-amber-300 via-amber-600 to-stone-700',
  },
  {
    id: 'aesthetic-editorial',
    label: 'Editorial Studio',
    desc: 'Sculpted luxury window light',
    swatch: 'from-stone-200 via-stone-400 to-zinc-700',
  },
  {
    id: 'tokyo-noir',
    label: 'Night Cinema',
    desc: 'Rain-lit atmospheric realism',
    swatch: 'from-slate-600 via-amber-500 to-zinc-900',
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
    id: 'oil-painting',
    label: 'Oil Canvas',
    desc: 'Museum impasto brushwork',
    swatch: 'from-yellow-500 via-orange-600 to-emerald-800',
  },
  {
    id: 'surreal',
    label: 'Dreamscape',
    desc: 'Photorealistic surreal cinema',
    swatch: 'from-violet-400 via-fuchsia-400 to-teal-300',
  },
];

const LIGHTING_MODIFIERS = [
  { id: 'none', label: 'Natural Light', promptText: '' },
  { id: 'golden-hour', label: 'Golden Hour', promptText: 'golden hour natural sunlight' },
  { id: 'studio-softbox', label: 'Window Key Light', promptText: 'soft directional studio light' },
  { id: 'blue-hour', label: 'Twilight Blue Hour', promptText: 'twilight blue hour mist' },
  { id: 'cinematic-moody', label: 'Dramatic Chiaroscuro', promptText: 'moody cinematic contrast' },
];

const CAMERA_MODIFIERS = [
  { id: 'none', label: 'Auto Optical', promptText: '', exif: '50mm f/1.8' },
  { id: 'leica-50', label: 'Leica 50mm f/1.2', promptText: 'shot on 50mm lens', exif: '50mm f/1.2' },
  { id: 'portrait-85', label: '85mm Portrait', promptText: '85mm portrait photography', exif: '85mm f/1.4' },
  { id: 'wide-24', label: '24mm Cinema Wide', promptText: '24mm wide angle photography', exif: '24mm f/2.8' },
  { id: 'tele-400', label: '400mm Wildlife', promptText: 'telephoto lens photography', exif: '400mm f/2.8' },
];

const QUICK_IDEAS = [
  {
    label: 'Alpine Porsche',
    prompt: 'Silver Porsche 911 GT3 on a wet Swiss Alpine mountain road in misty twilight',
    style: 'photorealistic',
    ratio: '16:9',
    mode: 'real' as const,
  },
  {
    label: 'Snow Leopard',
    prompt: 'Wild snow leopard on a snowy Himalayan mountain ridge in falling snow',
    style: 'photorealistic',
    ratio: '4:3',
    mode: 'real' as const,
  },
  {
    label: 'Virat Kohli Stadium',
    prompt: 'Virat Kohli batting in a packed cricket stadium under bright floodlights',
    style: 'photorealistic',
    ratio: '16:9',
    mode: 'real' as const,
  },
  {
    label: 'Paris Cafe Rain',
    prompt: 'Candid editorial portrait beside a rain-beaded Parisian cafe window at golden hour',
    style: 'vintage-film',
    ratio: '3:4',
    mode: 'ai' as const,
  },
  {
    label: 'Tokyo Supercar',
    prompt: 'Red Ferrari SF90 supercar parked on a rain-slicked Tokyo street at night',
    style: 'tokyo-noir',
    ratio: '16:9',
    mode: 'ai' as const,
  },
  {
    label: 'Cat on Skateboard',
    prompt: 'Cute ginger cat wearing round sunglasses riding a skateboard on a sunny beach boardwalk',
    style: 'photorealistic',
    ratio: '1:1',
    mode: 'ai' as const,
  },
];

const PROMPT_INSPIRATIONS = [
  'Metallic silver Porsche 911 GT3 on a rain-slicked Swiss Alpine pass at blue hour twilight',
  'Wild snow leopard resting on a rocky Himalayan mountain ridge during light falling snow',
  'Cozy Japanese ramen street stall in Kyoto twilight rain with warm glowing paper lanterns',
  'Virat Kohli batting in a packed cricket stadium under bright evening floodlights',
  'Red Ferrari SF90 supercar on a rain-slicked Tokyo street with warm neon reflections',
  'Golden Retriever running joyfully through a sunlit mountain meadow at sunrise',
  'Minimalist luxury glass cliffside villa overlooking a calm turquoise Norwegian fjord',
  'Macro studio photograph of a mechanical titanium chronograph watch on wet volcanic stone',
];

type OpenPopover = 'none' | 'style' | 'ratio' | 'camera';

function buildCssFilter(grade: DarkroomGrade): string {
  const parts: string[] = [];
  if (grade.exposure !== 100) parts.push(`brightness(${(grade.exposure / 100).toFixed(2)})`);
  if (grade.contrast !== 100) parts.push(`contrast(${(grade.contrast / 100).toFixed(2)})`);
  if (grade.saturation !== 100) parts.push(`saturate(${(grade.saturation / 100).toFixed(2)})`);
  if (grade.warmth > 0) parts.push(`sepia(${(grade.warmth / 100).toFixed(2)})`);
  return parts.length > 0 ? parts.join(' ') : 'none';
}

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
  const [aspectRatio, setAspectRatio] = useState('16:9');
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

  // Live Darkroom Realism & Film Grading Controls
  const [grade, setGrade] = useState<DarkroomGrade>(DEFAULT_GRADE);
  const [showDarkroomSliders, setShowDarkroomSliders] = useState(false);
  const [isComparingOriginal, setIsComparingOriginal] = useState(false);
  const [isExportingHd, setIsExportingHd] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const popoverBarRef = useRef<HTMLDivElement>(null);
  const promptInputRef = useRef<HTMLTextAreaElement>(null);
  const hasMountedRef = useRef(false);

  const activeStyleObj = STYLES.find((s) => s.id === style) || STYLES[0];
  const activeRatioObj = ASPECT_RATIOS.find((a) => a.id === aspectRatio) || ASPECT_RATIOS[0];
  const activeCameraObj = CAMERA_MODIFIERS.find((c) => c.id === cameraId) || CAMERA_MODIFIERS[0];

  const isGradeModified =
    grade.exposure !== 100 ||
    grade.contrast !== 100 ||
    grade.saturation !== 100 ||
    grade.warmth !== 0 ||
    grade.vignette !== 0;

  const activeCssFilter = isComparingOriginal ? 'none' : buildCssFilter(grade);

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
    setGrade(DEFAULT_GRADE);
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
      selectedLight || 'natural golden hour sunlight',
      selectedCam || 'Hasselblad 50mm editorial photography, natural optical depth',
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
        'Explicit or inappropriate content is blocked by LE FLOU Safe-Guard. You can create realistic portraits, supercars, wildlife, landscapes, architecture, or creative art.'
      );
      if (soundEffects) playUiSound('click');
      return;
    }

    setSafetyBlockMsg(null);
    setIsZoomed(false);
    setGrade(DEFAULT_GRADE);
    if (soundEffects) playUiSound('click');
    setIsGenerating(true);

    const enrichedPrompt = buildFinalPrompt(rawActivePrompt);

    if (activeBatch === 'quad') {
      const results: GeneratedImageItem[] = [];
      const vPromises = [0, 1, 2, 3].map(async (idx) => {
        await new Promise((r) => setTimeout(r, idx * 110));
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
          'Could not generate images for that prompt right now. Please try rephrasing with clearer visual details.'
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
    setAspectRatio(item.aspectRatio || '16:9');
    setStudioView('create');
    if (soundEffects) playUiSound('click');
    promptInputRef.current?.focus();
    promptInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Exports the full-resolution image with the active Darkroom color grade & subtle vignette baked in
  const handleDownloadGradedImage = async (item: GeneratedImageItem) => {
    const filename = `le_flou_studio_${item.id}.jpg`;
    if (!isGradeModified) {
      const a = document.createElement('a');
      a.href = item.url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    setIsExportingHd(true);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = item.url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1280;
      canvas.height = img.naturalHeight || 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      ctx.filter = buildCssFilter(grade);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      if (grade.vignette > 0) {
        ctx.filter = 'none';
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const outerR = Math.hypot(cx, cy);
        const vig = ctx.createRadialGradient(cx, cy, outerR * 0.42, cx, cy, outerR);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, `rgba(0,0,0,${(grade.vignette / 100).toFixed(2)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      const a = document.createElement('a');
      a.href = item.url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setIsExportingHd(false);
    }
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
          ? 'bg-[#F7F6F2] text-zinc-950'
          : 'bg-[#050507] text-zinc-100'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
        {/* Minimal Editorial Studio Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-black/[0.06] dark:border-white/[0.07]">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight [text-wrap:balance]">
              Image Studio
            </h1>
            <p className={`text-xs sm:text-sm ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Hyper-realistic AI photography, optical darkroom grading, and high-resolution captures
            </p>
          </div>

          {/* Segmented View Switcher: Darkroom Studio | Archive Gallery */}
          <div
            className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
              isLight
                ? 'bg-white border-zinc-200'
                : 'bg-[#0E1016] border-white/[0.09]'
            }`}
          >
            <button
              type="button"
              onClick={() => setStudioView('create')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
              <span>Darkroom</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioView('gallery')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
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

        {/* Unified Floating Prompt Composer */}
        <div ref={popoverBarRef} className="max-w-4xl mx-auto space-y-3">
          <div
            className={`relative rounded-2xl border transition-colors ${
              isLight
                ? 'bg-white border-zinc-200/95 shadow-[0_14px_40px_rgba(15,23,42,0.05)] focus-within:border-zinc-500'
                : 'bg-[#0C0E14] border-white/[0.09] shadow-[0_24px_64px_rgba(0,0,0,0.65)] focus-within:border-[#F2B705]/60'
            }`}
          >
            {/* Prompt Textarea */}
            <div className="relative px-5 pt-4 pb-2.5">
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
                    ? 'Describe the exact realistic photo you want — e.g. "Silver Porsche on a misty Swiss Alpine road at twilight" or "Ginger cat in sunglasses on a skateboard"...'
                    : 'Search any real high-resolution photograph — e.g. "Virat Kohli batting in cricket stadium", "Himalayan snow leopard", "Kyoto rainy street"...'
                }
                rows={2}
                className={`w-full bg-transparent text-sm sm:text-[15px] leading-relaxed resize-none focus:outline-hidden pr-8 ${
                  isLight
                    ? 'text-zinc-950 placeholder-zinc-400'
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
                  aria-label="Clear prompt"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Integrated Camera & Creation Strip */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-t ${
                isLight ? 'border-zinc-100' : 'border-white/[0.06]'
              }`}
            >
              {/* Left Controls: AI Photo / Real Photo + Aesthetic + Aspect + Grid + Optics */}
              <div className="flex flex-wrap items-center gap-2">
                {/* AI Photo / Real Photo Mode Switch */}
                <div
                  className={`inline-flex items-center p-0.5 rounded-xl border ${
                    isLight ? 'bg-zinc-100 border-zinc-200' : 'bg-black/60 border-white/[0.08]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setGenerationMode('ai');
                      if (soundEffects) playUiSound('click');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      generationMode === 'ai'
                        ? isLight
                          ? 'bg-zinc-950 text-white'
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
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      generationMode === 'real'
                        ? isLight
                          ? 'bg-zinc-950 text-white'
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

                {/* Aesthetic Style Picker */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'style' ? 'none' : 'style')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      openPopover === 'style'
                        ? isLight
                          ? 'bg-zinc-100 border-zinc-400 text-zinc-950'
                          : 'bg-white/10 border-[#F2B705]/60 text-white'
                        : isLight
                        ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        : 'bg-white/[0.03] border-white/[0.08] text-zinc-200 hover:bg-white/[0.07]'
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
                      className={`absolute left-0 top-full mt-2 w-[310px] sm:w-[370px] rounded-2xl border p-3 z-40 shadow-2xl ${
                        isLight
                          ? 'bg-white border-zinc-200'
                          : 'bg-[#10131B] border-white/[0.1]'
                      }`}
                    >
                      <div className="text-xs font-semibold mb-2.5 px-1">Visual Aesthetic</div>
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
                                  : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.07] text-zinc-200'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-md bg-gradient-to-br shrink-0 ${st.swatch}`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold truncate">{st.label}</div>
                                <div className="text-[11px] opacity-65 truncate">{st.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Aspect Ratio Picker */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'ratio' ? 'none' : 'ratio')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      openPopover === 'ratio'
                        ? isLight
                          ? 'bg-zinc-100 border-zinc-400 text-zinc-950'
                          : 'bg-white/10 border-[#F2B705]/60 text-white'
                        : isLight
                        ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        : 'bg-white/[0.03] border-white/[0.08] text-zinc-200 hover:bg-white/[0.07]'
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
                          : 'bg-[#10131B] border-white/[0.1]'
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
                                  : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.07] text-zinc-300'
                              }`}
                            >
                              <span
                                className="block rounded-[2px] border-[1.5px] border-current"
                                style={{ width: ar.w, height: ar.h }}
                              />
                              <span className="text-[11px] font-semibold tabular-nums">{ar.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 1x / 4x Variations Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    setBatchMode((m) => (m === 'single' ? 'quad' : 'single'));
                    if (soundEffects) playUiSound('click');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    batchMode === 'quad'
                      ? isLight
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-[#F2B705]/15 text-amber-300 border-[#F2B705]/60'
                      : isLight
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                      : 'bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.07]'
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

                {/* Optics & Lighting Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'camera' ? 'none' : 'camera')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      lightingId !== 'none' || cameraId !== 'none' || openPopover === 'camera'
                        ? isLight
                          ? 'bg-zinc-100 border-zinc-400 text-zinc-950'
                          : 'bg-white/10 border-[#F2B705]/50 text-amber-200'
                        : isLight
                        ? 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                        : 'bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.07]'
                    }`}
                    title="Lighting & camera lens controls"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Optics</span>
                  </button>

                  {openPopover === 'camera' && (
                    <div
                      className={`absolute left-0 top-full mt-2 w-72 rounded-2xl border p-3.5 z-40 shadow-2xl space-y-3 ${
                        isLight
                          ? 'bg-white border-zinc-200'
                          : 'bg-[#10131B] border-white/[0.1]'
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
                              : 'bg-black/50 border-white/[0.1] text-zinc-100'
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
                          <Camera className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Camera Lens</span>
                        </div>
                        <select
                          value={cameraId}
                          onChange={(e) => setCameraId(e.target.value)}
                          className={`w-full rounded-xl px-3 py-2 text-xs font-medium border focus:outline-hidden ${
                            isLight
                              ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
                              : 'bg-black/50 border-white/[0.1] text-zinc-100'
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

              {/* Right Controls: Enhance + Surprise + Primary Generate CTA */}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleMagicEnhancePrompt}
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                      : 'bg-white/[0.03] border-white/[0.08] text-amber-300 hover:bg-white/[0.08]'
                  }`}
                  title="Enhance prompt with realistic optics"
                  aria-label="Enhance prompt"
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
                      : 'bg-white/[0.03] border-white/[0.08] text-zinc-200 hover:bg-white/[0.08]'
                  }`}
                  title="Surprise me"
                  aria-label="Random prompt"
                >
                  <Dices className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => triggerGeneration()}
                  disabled={isGenerating}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-transform duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 ${
                    isLight
                      ? 'bg-zinc-950 hover:bg-zinc-800 text-white'
                      : 'bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950'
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

          {/* 1-Row Quick Prompt Triggers */}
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
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  isLight
                    ? 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-500 hover:text-zinc-950'
                    : 'bg-[#0C0E14] border-white/[0.08] text-zinc-300 hover:border-white/25 hover:text-white'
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

        {/* SPOTLIGHT DARKROOM STAGE (shown in 'create' view) */}
        {studioView === 'create' && (
          <div ref={stageRef} className="max-w-5xl mx-auto">
            {quadVariations.length > 1 ? (
              /* Crisp 2x2 Contact Sheet */
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold tracking-tight">4 Variations Contact Sheet</h2>
                    <p className={`text-xs ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      Select any photograph to open it in the Darkroom for grading and HD download
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuadVariations([])}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      isLight
                        ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                        : 'bg-[#0E1016] border-white/[0.1] text-zinc-200 hover:bg-white/5'
                    }`}
                  >
                    Single View
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {quadVariations.map((item, idx) => (
                    <div
                      key={item.id + idx}
                      onClick={() => {
                        setCurrentImage(item);
                        setQuadVariations([]);
                        setGrade(DEFAULT_GRADE);
                      }}
                      className="group relative rounded-2xl overflow-hidden border border-white/[0.08] bg-black cursor-pointer transition-transform duration-200 hover:scale-[1.01]"
                    >
                      <img
                        src={item.url}
                        alt={item.prompt}
                        referrerPolicy="no-referrer"
                        className="w-full h-80 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                        <span className="text-xs font-semibold text-white tabular-nums">
                          Frame 0{idx + 1}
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
                            download={`le_flou_frame_${idx + 1}_${Date.now()}.jpg`}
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
              /* Editorial Darkroom Masterpiece Stage */
              <div className="space-y-4">
                <div className="relative group rounded-2xl overflow-hidden border border-white/[0.08] bg-[#040406] shadow-[0_28px_80px_rgba(0,0,0,0.55)]">
                  {/* Soft Color-Matched Ambient Glow behind frame */}
                  <img
                    src={currentImage.url}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-20 pointer-events-none select-none"
                  />

                  {/* Loading Darkroom Overlay */}
                  {isGenerating && (
                    <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center gap-3.5 p-6 text-center">
                      <div className="w-11 h-11 rounded-xl bg-[#F2B705] text-zinc-950 flex items-center justify-center animate-spin shadow-xl">
                        <RefreshCw className="w-5 h-5" />
                      </div>
                      <div className="text-sm sm:text-base font-bold text-white tracking-tight">
                        {generationMode === 'ai'
                          ? 'Developing hyper-realistic AI photo...'
                          : 'Capturing high-resolution real photograph...'}
                      </div>
                      <p className="text-xs text-zinc-300 max-w-lg line-clamp-2">
                        &ldquo;{prompt || currentImage.prompt}&rdquo;
                      </p>
                    </div>
                  )}

                  {/* Centered High-Resolution Photo Canvas with Live Darkroom Filter */}
                  <div className="relative z-10 flex items-center justify-center min-h-[360px] sm:min-h-[540px] p-3 sm:p-6">
                    <div className="relative inline-block overflow-hidden rounded-xl shadow-2xl">
                      <img
                        src={currentImage.url}
                        alt={currentImage.prompt}
                        referrerPolicy="no-referrer"
                        onClick={() => setIsZoomed((z) => !z)}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src !== realAlpineSupercarImg) {
                            target.src = realAlpineSupercarImg;
                          }
                        }}
                        style={{ filter: activeCssFilter }}
                        className={`block max-w-full max-h-[600px] object-contain transition-transform duration-300 cursor-zoom-in ${
                          isZoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-[1.006]'
                        }`}
                      />
                      {/* Subtle Real-Time Optical Vignette Overlay */}
                      {!isComparingOriginal && grade.vignette > 0 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background: `radial-gradient(circle at center, rgba(0,0,0,0) 44%, rgba(0,0,0,${(
                              grade.vignette / 100
                            ).toFixed(2)}) 100%)`,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Stage Prev / Next Arrows */}
                  {combinedGallery.length > 1 && !isGenerating && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStepGallery(-1)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Previous photograph"
                        aria-label="Previous photograph"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepGallery(1)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Next photograph"
                        aria-label="Next photograph"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Top-Right Quick Viewport Controls */}
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                    {isGradeModified && (
                      <button
                        type="button"
                        onMouseDown={() => setIsComparingOriginal(true)}
                        onMouseUp={() => setIsComparingOriginal(false)}
                        onMouseLeave={() => setIsComparingOriginal(false)}
                        onTouchStart={() => setIsComparingOriginal(true)}
                        onTouchEnd={() => setIsComparingOriginal(false)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/75 hover:bg-black text-white border border-white/15 backdrop-blur-md text-xs font-medium cursor-pointer"
                        title="Hold to view original ungraded photo"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">
                          {isComparingOriginal ? 'Original' : 'Compare'}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsZoomed((z) => !z)}
                      className="p-2.5 rounded-xl bg-black/75 hover:bg-black text-white border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                      title={isZoomed ? 'Reset zoom' : 'Zoom in'}
                    >
                      {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenImageModal(currentImage.url, currentImage.prompt)}
                      className="p-2.5 rounded-xl bg-black/75 hover:bg-black text-white border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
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
                    <button
                      type="button"
                      disabled={isExportingHd}
                      onClick={() => handleDownloadGradedImage(currentImage)}
                      className="p-2.5 rounded-xl bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950 font-bold transition-colors cursor-pointer disabled:opacity-60"
                      title="Download HD"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live Darkroom Film Finish & Fine-Tune Bar */}
                <div
                  className={`rounded-2xl border p-3.5 space-y-3 ${
                    isLight
                      ? 'bg-white border-zinc-200'
                      : 'bg-[#0C0E14] border-white/[0.08]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      <span
                        className={`text-xs font-semibold mr-1.5 whitespace-nowrap shrink-0 ${
                          isLight ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      >
                        Film Look
                      </span>
                      {DARKROOM_PRESETS.map((preset) => {
                        const isActive = grade.presetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setGrade({ presetId: preset.id, ...preset.grade });
                              if (soundEffects) playUiSound('click');
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isActive
                                ? isLight
                                  ? 'bg-zinc-950 text-white'
                                  : 'bg-white text-zinc-950'
                                : isLight
                                ? 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                                : 'bg-white/[0.04] text-zinc-300 hover:bg-white/[0.09]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isGradeModified && (
                        <button
                          type="button"
                          onClick={() => setGrade(DEFAULT_GRADE)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            isLight
                              ? 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                              : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                          }`}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowDarkroomSliders((s) => !s)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          showDarkroomSliders
                            ? isLight
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-[#F2B705]/15 text-amber-300 border-[#F2B705]/50'
                            : isLight
                            ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                            : 'bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.07]'
                        }`}
                      >
                        <Contrast className="w-3.5 h-3.5" />
                        <span>Tone Controls</span>
                      </button>
                    </div>
                  </div>

                  {showDarkroomSliders && (
                    <div
                      className={`grid grid-cols-2 sm:grid-cols-5 gap-4 pt-3 border-t ${
                        isLight ? 'border-zinc-100' : 'border-white/[0.06]'
                      }`}
                    >
                      {[
                        { key: 'exposure' as const, label: 'Exposure', min: 75, max: 125, suffix: '%' },
                        { key: 'contrast' as const, label: 'Contrast', min: 75, max: 135, suffix: '%' },
                        { key: 'saturation' as const, label: 'Vibrance', min: 0, max: 145, suffix: '%' },
                        { key: 'warmth' as const, label: 'Warmth', min: 0, max: 35, suffix: '%' },
                        { key: 'vignette' as const, label: 'Vignette', min: 0, max: 60, suffix: '%' },
                      ].map((ctrl) => (
                        <label key={ctrl.key} className="space-y-1.5 block">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={isLight ? 'text-zinc-600' : 'text-zinc-400'}>
                              {ctrl.label}
                            </span>
                            <span className="font-mono tabular-nums font-semibold">
                              {grade[ctrl.key]}
                              {ctrl.suffix}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={ctrl.min}
                            max={ctrl.max}
                            value={grade[ctrl.key]}
                            onChange={(e) =>
                              setGrade((prev) => ({
                                ...prev,
                                presetId: 'custom',
                                [ctrl.key]: Number(e.target.value),
                              }))
                            }
                            className="w-full accent-[#F2B705] cursor-pointer h-1.5"
                          />
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Editorial Caption, Unboxed EXIF Metadata & Action Strip */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium line-clamp-2 leading-snug">
                      {currentImage.prompt}
                    </p>
                    <div
                      className={`flex flex-wrap items-center gap-2 mt-1 text-xs tabular-nums ${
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
                      <span aria-hidden="true">·</span>
                      <span>{activeCameraObj.exif}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                    <button
                      type="button"
                      onClick={() => handleRemixItem(currentImage)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isLight
                          ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                          : 'bg-[#0E1016] border-white/[0.09] text-zinc-200 hover:bg-white/[0.06]'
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
                          : 'bg-[#0E1016] border-white/[0.09] text-zinc-200 hover:bg-white/[0.06]'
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
                          : 'bg-[#0E1016] border-white/[0.09] text-zinc-200 hover:bg-white/[0.06]'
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
                          : 'bg-[#0E1016] border-white/[0.09] text-zinc-200 hover:bg-white/[0.06]'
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

                    <button
                      type="button"
                      disabled={isExportingHd}
                      onClick={() => handleDownloadGradedImage(currentImage)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                        isLight
                          ? 'bg-zinc-950 hover:bg-zinc-800 text-white'
                          : 'bg-[#F2B705] hover:bg-[#f7c93b] text-zinc-950'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isExportingHd ? 'Exporting...' : 'Download HD'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Clean Empty State when all images are deleted */
              <div
                className={`rounded-2xl border p-12 text-center space-y-4 ${
                  isLight
                    ? 'bg-white border-zinc-200'
                    : 'bg-[#0C0E14] border-white/[0.08]'
                }`}
              >
                <div className="w-12 h-12 mx-auto rounded-xl bg-[#F2B705]/15 text-[#F2B705] flex items-center justify-center">
                  <Camera className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold tracking-tight">Your studio canvas is clear</h2>
                <p
                  className={`text-sm max-w-md mx-auto leading-relaxed ${
                    isLight ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  Describe any scene in the prompt bar above and press Generate to create a fresh hyper-realistic photograph.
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
                        : 'border-white/15 hover:bg-white/5'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Showcase Photography</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* EDITORIAL BENTO GALLERY GRID */}
        <div className="space-y-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.07]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {galleryFilter === 'mine' ? 'My Creations' : 'Editorial Collection'}
              </h2>
              <span aria-hidden="true" className={isLight ? 'text-zinc-300' : 'text-zinc-700'}>
                ·
              </span>
              <span
                className={`text-xs tabular-nums ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}
              >
                {displayedGallery.length} {displayedGallery.length === 1 ? 'photograph' : 'photographs'}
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
                      : 'bg-[#0E1016] border-white/[0.09] text-zinc-300 hover:bg-white/5'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Samples</span>
                </button>
              )}

              <div
                className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
                  isLight ? 'bg-white border-zinc-200' : 'bg-[#0E1016] border-white/[0.09]'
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 auto-rows-[230px]">
              {displayedGallery.map((item, idx) => {
                const isSelected = currentImage?.id === item.id && studioView === 'create';
                const isHeroTile = idx === 0 && displayedGallery.length >= 4;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setQuadVariations([]);
                      setIsZoomed(false);
                      setGrade(DEFAULT_GRADE);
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
                        setGrade(DEFAULT_GRADE);
                        setCurrentImage(item);
                        setStudioView('create');
                      }
                    }}
                    className={`group relative rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200 bg-black ${
                      isHeroTile ? 'sm:col-span-2 sm:row-span-2' : ''
                    } ${
                      isSelected
                        ? isLight
                          ? 'border-zinc-950 ring-2 ring-zinc-950/25'
                          : 'border-[#F2B705] ring-2 ring-[#F2B705]/30'
                        : isLight
                        ? 'border-zinc-200 hover:border-zinc-400'
                        : 'border-white/[0.08] hover:border-white/25'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.prompt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    {/* Top-Right Always-Accessible Delete & Fullscreen Buttons */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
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

                    {/* Measured Bottom Scrim Caption + Quick Remix / Download */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 flex items-end justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-white font-medium line-clamp-2 leading-snug ${
                            isHeroTile ? 'text-sm' : 'text-xs'
                          }`}
                        >
                          {item.prompt}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 text-[11px] text-zinc-300/80 tabular-nums">
                          <span>{item.aspectRatio}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.model?.includes('real-photo') ? 'Real Photo' : 'AI Photo'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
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
                  : 'bg-[#0C0E14] border-white/[0.08] text-zinc-400'
              }`}
            >
              No personal creations yet — enter a prompt above and click Generate to create your first realistic photograph.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
