import React, { useState, useEffect, useRef } from 'react';
import {
  Shapes,
  Sparkles,
  Download,
  Copy,
  Send,
  RefreshCw,
  Sliders,
  Check,
  CreditCard,
  Smartphone,
  Shirt,
  Eye,
  Layers,
  Palette,
  Shield,
  Square,
  Circle,
  Hexagon,
  Dices,
  Type,
  Layout,
  Flame,
  Crown,
  Leaf,
  Star,
  Maximize2,
  Grid,
  Upload,
  Image as ImageIcon,
  Scissors,
  Wand2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Lock,
  ExternalLink,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { GeneratedLogoItem, UserProfile, GeneratedImageItem, CREDIT_COSTS, ViewTab } from '../types';
import {
  loadSavedLogos,
  saveSavedLogos,
  loadGallery,
  hasUnlimitedCredits,
  checkDailyQuota,
  incrementDailyUsage,
} from '../utils/storage';
import { playUiSound } from '../utils/audio';
import { NexaLogo } from './NexaLogo';

interface LogoMakerProps {
  currentUser: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
  onOpenSubscription: (reason?: string) => void;
  onSendToChat: (item: GeneratedImageItem) => void;
  onSaveToGallery: (item: GeneratedImageItem) => void;
  soundEffects: boolean;
  themeMode?: 'dark' | 'light';
  onSelectTab?: (tab: ViewTab) => void;
  onUsageChange?: () => void;
}

const LOGO_STYLES = [
  {
    id: 'modern-tech',
    label: 'Modern Tech & Geometric',
    desc: 'Hexagons, neural nodes, isometric vectors',
    badge: 'Trending',
  },
  {
    id: 'minimalist',
    label: 'Minimalist Vector',
    desc: 'Clean line art, negative space, modern flat',
    badge: 'Popular',
  },
  {
    id: 'luxury-monogram',
    label: 'Luxury Monogram & Crest',
    desc: 'Royal shield, gold serif typography, elegant seal',
    badge: 'Executive',
  },
  {
    id: 'mascot-gaming',
    label: 'Mascot & Esports Gaming',
    desc: 'Aggressive predator crest, dynamic angular vector',
    badge: 'Dynamic',
  },
  {
    id: 'vintage-badge',
    label: 'Vintage Heritage Badge',
    desc: 'Circular retro stamp, craft typography, classic seal',
    badge: 'Artisan',
  },
  {
    id: 'abstract-3d',
    label: 'Abstract 3D Glass & Ribbon',
    desc: 'Fluid iridescent depth, dynamic SaaS geometry',
    badge: 'Modern',
  },
  {
    id: 'geometric-vector',
    label: 'Pure Geometric Vector',
    desc: 'Golden ratio curves, mathematical symmetry',
    badge: 'Precision',
  },
  {
    id: 'cyberpunk-neon',
    label: 'Cyberpunk Neon',
    desc: 'Glow vector lines, dark obsidian reflections',
    badge: 'Futuristic',
  },
];

const LAYOUT_FORMS: Array<{
  id: 'stacked' | 'horizontal' | 'badge-crest' | 'emblem-only' | 'wordmark';
  label: string;
  desc: string;
}> = [
  { id: 'stacked', label: 'Stacked Vertical', desc: 'Emblem centered on top, brand text below' },
  { id: 'horizontal', label: 'Horizontal Wide', desc: 'Emblem on left, text on right (SaaS / Nav)' },
  { id: 'badge-crest', label: 'Heritage Badge Crest', desc: 'Circular stamped seal with stars & rings' },
  { id: 'emblem-only', label: 'Emblem / Icon Alone', desc: 'App icon, favicon, avatar (no text)' },
  { id: 'wordmark', label: 'Typographic Wordmark', desc: 'Artistic typography with accent bar' },
];

const FONT_FAMILIES = [
  {
    id: 'sans',
    label: 'Modern Geometric Sans',
    sample: 'Plus Jakarta / Inter',
    cssFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: 'serif',
    label: 'High Luxury Serif',
    sample: 'Cinzel / Playfair',
    cssFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
  },
  {
    id: 'mono',
    label: 'Tech Monospace',
    sample: 'JetBrains / Fira Code',
    cssFamily: "'JetBrains Mono', 'Fira Code', monospace",
  },
  {
    id: 'display',
    label: 'Bold Impact Display',
    sample: 'Impact / Archivo',
    cssFamily: "'Impact', 'Arial Black', sans-serif",
  },
  {
    id: 'modern-slab',
    label: 'Executive Slab Serif',
    sample: 'Rockwell / Serif',
    cssFamily: "'Rockwell', 'Trebuchet MS', serif",
  },
  {
    id: 'futuristic',
    label: 'Futuristic Sci-Fi',
    sample: 'Orbitron / Geometric',
    cssFamily: "'Orbitron', 'Trebuchet MS', sans-serif",
  },
];

const EMBLEM_SHAPES = [
  { id: 'hexagon', label: 'Hexagon Core', icon: Hexagon },
  { id: 'shield', label: 'Royal Shield', icon: Shield },
  { id: 'wings', label: 'Falcon Wings', icon: Sparkles },
  { id: 'infinity', label: 'Infinity Loop', icon: Layers },
  { id: 'diamond', label: 'Diamond Prism', icon: Square },
  { id: 'circle', label: 'Orbital Rings', icon: Circle },
  { id: 'star', label: 'Geometric Star', icon: Star },
  { id: 'flame', label: 'Energy Flame', icon: Flame },
  { id: 'crown', label: 'Majesty Crown', icon: Crown },
  { id: 'leaf', label: 'Eco Leaf & Water', icon: Leaf },
];

const COLOR_PALETTES = [
  { id: 'obsidian-cyan', name: 'Obsidian & Cyan', primary: '#06b6d4', secondary: '#3b82f6', bg: '#080d1a' },
  { id: 'gold-midnight', name: 'Royal Gold & Black', primary: '#fbbf24', secondary: '#f59e0b', bg: '#0a0907' },
  { id: 'cyberpunk-neon', name: 'Cyberpunk Neon', primary: '#ec4899', secondary: '#8b5cf6', bg: '#0c0714' },
  { id: 'monochrome', name: 'Crisp Monochrome', primary: '#ffffff', secondary: '#94a3b8', bg: '#020617' },
  { id: 'emerald-mint', name: 'Emerald & Mint', primary: '#34d399', secondary: '#10b981', bg: '#04130e' },
  { id: 'sunset-coral', name: 'Sunset Coral', primary: '#fb7185', secondary: '#f43f5e', bg: '#120709' },
  { id: 'royal-navy', name: 'Royal Navy', primary: '#60a5fa', secondary: '#1d4ed8', bg: '#070b19' },
];

const CONTAINER_SHAPES = [
  { id: 'none', label: 'Freeform / None (No Frame)', icon: Layers },
  { id: 'rounded-square', label: 'App Squircle', icon: Square },
  { id: 'circle', label: 'Circular Stamp', icon: Circle },
  { id: 'hexagon', label: 'Hexagon Core', icon: Hexagon },
  { id: 'shield', label: 'Heraldic Shield', icon: Shield },
];

const PROMPT_INSPIRATIONS = [
  {
    brand: 'NEXA',
    tagline: 'AI NEURAL PLATFORM',
    prompt: 'futuristic geometric hexagon with interconnected neural nodes and luminous energy prism',
    style: 'modern-tech',
    palette: 'obsidian-cyan',
    shape: 'hexagon',
  },
  {
    brand: 'AURA',
    tagline: 'FINE JEWELRY & WATCHES',
    prompt: 'regal luxury monogram crest with laurel wreath and diamond crown emblem',
    style: 'luxury-monogram',
    palette: 'gold-midnight',
    shape: 'shield',
  },
  {
    brand: 'VORTEX',
    tagline: 'CYBER ESPORTS TEAM',
    prompt: 'aggressive cybernetic wolf mascot with sharp geometric angular armor and glowing visor',
    style: 'mascot-gaming',
    palette: 'cyberpunk-neon',
    shape: 'shield',
  },
  {
    brand: 'KAIZEN',
    tagline: 'CLOUD INTELLIGENCE',
    prompt: 'minimalist origami falcon in flight with sharp aerodynamic geometric wings',
    style: 'minimalist',
    palette: 'monochrome',
    shape: 'wings',
  },
  {
    brand: 'ROAST & CO',
    tagline: 'ARTISAN CRAFT ROASTERS',
    prompt: 'vintage circular coffee badge with steaming cup, wheat branches, and heritage stars',
    style: 'vintage-badge',
    palette: 'gold-midnight',
    shape: 'circle',
  },
  {
    brand: 'SOLARIS',
    tagline: 'NEXT-GEN ELECTRIC CARS',
    prompt: 'sleek aerodynamic electric supercar logo emblem with lightning flow vectors',
    style: 'abstract-3d',
    palette: 'sunset-coral',
    shape: 'flame',
  },
];

type MockupViewMode = 'studio' | 'business-card' | 'app-icon' | 'merchandise';
type ConfigSubTab = 'prompt' | 'photo' | 'layout' | 'font' | 'shape' | 'colors';

export const MOCKUP_MODES: Array<{
  id: MockupViewMode;
  label: string;
  icon: any;
  shortDesc: string;
  badge?: string;
}> = [
  { id: 'studio', label: 'Studio Canvas', icon: Eye, shortDesc: 'Vector canvas & branding mark', badge: 'HD' },
  { id: 'business-card', label: 'Business Card', icon: CreditCard, shortDesc: 'Executive foil print card', badge: 'PRO' },
  { id: 'app-icon', label: 'Mobile App Icon', icon: Smartphone, shortDesc: 'iOS & Android homescreen icon', badge: 'UI' },
  { id: 'merchandise', label: 'Merchandise / Apparel', icon: Shirt, shortDesc: 'Apparel crewneck chest print', badge: 'MERCH' },
];

/**
 * High-Speed Canvas Subject Isolator
 * Isolates the main subject with zero background (100% transparent alpha).
 * Supports Smart Auto detection, White/Light removal, and Black/Dark removal with edge-feathering.
 */
export async function removeImageBackground(
  imageSrc: string,
  threshold = 28,
  smoothing = 6,
  removalMode: 'auto' | 'white' | 'black' = 'auto'
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 1024;
      let w = img.naturalWidth || img.width;
      let h = img.naturalHeight || img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return resolve(imageSrc);

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      // Sample 32 perimeter points around all 4 edges to detect background color
      const edgePoints: Array<[number, number]> = [];
      const steps = 8;
      for (let s = 0; s <= steps; s++) {
        const x = Math.min(w - 1, Math.round((s / steps) * (w - 1)));
        const y = Math.min(h - 1, Math.round((s / steps) * (h - 1)));
        edgePoints.push([x, 0]);
        edgePoints.push([x, h - 1]);
        edgePoints.push([0, y]);
        edgePoints.push([w - 1, y]);
      }

      let bgR = 0;
      let bgG = 0;
      let bgB = 0;
      let count = 0;
      let whiteCount = 0;
      let blackCount = 0;

      for (const [ex, ey] of edgePoints) {
        const idx = (ey * w + ex) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a > 20) {
          bgR += r;
          bgG += g;
          bgB += b;
          count++;
          if (r > 215 && g > 215 && b > 215) whiteCount++;
          if (r < 40 && g < 40 && b < 40) blackCount++;
        }
      }

      if (count > 0) {
        bgR = Math.round(bgR / count);
        bgG = Math.round(bgG / count);
        bgB = Math.round(bgB / count);
      } else {
        bgR = 255;
        bgG = 255;
        bgB = 255;
      }

      // If user chose explicit mode, override detected color
      if (removalMode === 'white' || (removalMode === 'auto' && whiteCount > count * 0.45)) {
        bgR = 255;
        bgG = 255;
        bgB = 255;
      } else if (removalMode === 'black' || (removalMode === 'auto' && blackCount > count * 0.45)) {
        bgR = 0;
        bgG = 0;
        bgB = 0;
      }

      const tolerance = threshold * 3.2;
      const feather = smoothing * 2.5;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        if (a === 0) continue;

        let dist = 0;
        if (removalMode === 'white') {
          // Distance from pure white
          const brightness = (r + g + b) / 3;
          dist = 255 - brightness;
        } else if (removalMode === 'black') {
          // Distance from pure black
          const brightness = (r + g + b) / 3;
          dist = brightness;
        } else {
          // Euclidean color distance from detected perimeter background
          dist = Math.sqrt(
            (r - bgR) ** 2 +
            (g - bgG) ** 2 +
            (b - bgB) ** 2
          );
        }

        if (dist <= tolerance) {
          // Background pixel: make 100% transparent
          data[i + 3] = 0;
        } else if (dist < tolerance + feather) {
          // Feathered smooth anti-aliased edge
          const ratio = (dist - tolerance) / feather;
          data[i + 3] = Math.round(a * ratio);
        }
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(imageSrc);
    img.src = imageSrc;
  });
}

export const LogoMaker: React.FC<LogoMakerProps> = ({
  currentUser,
  onUpdateUser,
  onOpenSubscription,
  onSendToChat,
  onSaveToGallery,
  soundEffects,
  themeMode = 'dark',
  onSelectTab,
  onUsageChange,
}) => {
  const isLight = themeMode === 'light';

  // Active Configuration Sub-Tab & Mobile Responsive View
  const [configSubTab, setConfigSubTab] = useState<ConfigSubTab>('prompt');
  const [mobileActiveTab, setMobileActiveTab] = useState<'preview' | 'editor'>('preview');

  // Form State
  const [brandName, setBrandName] = useState('BRAND');
  const [tagline, setTagline] = useState('CREATIVE STUDIO');
  const [prompt, setPrompt] = useState(
    'futuristic geometric hexagon with interconnected neural nodes and luminous energy prism'
  );
  const [style, setStyle] = useState('modern-tech');
  const [palette, setPalette] = useState('obsidian-cyan');
  const [containerShape, setContainerShape] = useState('none');
  const [backgroundMode, setBackgroundMode] = useState<'transparent' | 'dark' | 'white'>('transparent');

  // Layout Form State
  const [layoutForm, setLayoutForm] = useState<'stacked' | 'horizontal' | 'badge-crest' | 'emblem-only' | 'wordmark'>('stacked');

  // Typography & Font State
  const [fontFamily, setFontFamily] = useState('sans');
  const [fontSize, setFontSize] = useState(72);
  const [letterSpacing, setLetterSpacing] = useState(12);
  const [fontWeight, setFontWeight] = useState('900');
  const [textCase, setTextCase] = useState<'upper' | 'title' | 'lower'>('upper');

  // Shape & Color Customization
  const [emblemShape, setEmblemShape] = useState('hexagon');
  const [customPrimaryColor, setCustomPrimaryColor] = useState('#06b6d4');
  const [customSecondaryColor, setCustomSecondaryColor] = useState('#3b82f6');
  const [useCustomColors, setUseCustomColors] = useState(false);

  // Photo Upload & Background Removal State
  const [uploadedPhotoRaw, setUploadedPhotoRaw] = useState<string | null>(null);
  const [uploadedPhotoIsolated, setUploadedPhotoIsolated] = useState<string | null>(null);
  const [useUploadedPhoto, setUseUploadedPhoto] = useState(false);
  const [removeBackground, setRemoveBackground] = useState(true);
  const [bgRemovalTolerance, setBgRemovalTolerance] = useState(30);
  const [photoFeather, setPhotoFeather] = useState(6);
  const [bgRemovalMode, setBgRemovalMode] = useState<'auto' | 'white' | 'black'>('auto');
  const [photoScale, setPhotoScale] = useState(100);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoDescription, setPhotoDescription] = useState('');
  const [photoToLogoSuccess, setPhotoToLogoSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Preview & Interaction State
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentLogo, setCurrentLogo] = useState<GeneratedLogoItem | null>(null);
  const [savedLogos, setSavedLogos] = useState<GeneratedLogoItem[]>(loadSavedLogos);
  const [mockupMode, setMockupMode] = useState<MockupViewMode>('studio');
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Gallery items for quick selection
  const [galleryItems, setGalleryItems] = useState<GeneratedImageItem[]>([]);

  // Multi-Form Variations Modal / Grid State
  const [variationsModalOpen, setVariationsModalOpen] = useState(false);
  const [formVariations, setFormVariations] = useState<GeneratedLogoItem[]>([]);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState(false);

  // Right side bar, subtabs, export toolbar & slide refs
  const mockupToolbarRef = useRef<HTMLDivElement | null>(null);
  const recentLogosRef = useRef<HTMLDivElement | null>(null);
  const subTabsNavRef = useRef<HTMLDivElement | null>(null);
  const exportToolbarRef = useRef<HTMLDivElement | null>(null);
  const previewSectionRef = useRef<HTMLDivElement | null>(null);
  const editorSectionRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const cutoutDebounceTimer = useRef<any>(null);

  const handleSlideSubTabsLeft = () => {
    if (subTabsNavRef.current) {
      subTabsNavRef.current.scrollBy({ left: -180, behavior: 'smooth' });
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSlideSubTabsRight = () => {
    if (subTabsNavRef.current) {
      subTabsNavRef.current.scrollBy({ left: 180, behavior: 'smooth' });
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSlideExportLeft = () => {
    if (exportToolbarRef.current) {
      exportToolbarRef.current.scrollBy({ left: -220, behavior: 'smooth' });
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSlideExportRight = () => {
    if (exportToolbarRef.current) {
      exportToolbarRef.current.scrollBy({ left: 220, behavior: 'smooth' });
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSlidePrevMockup = () => {
    const currentIndex = MOCKUP_MODES.findIndex((m) => m.id === mockupMode);
    const prevIndex = (currentIndex - 1 + MOCKUP_MODES.length) % MOCKUP_MODES.length;
    setMockupMode(MOCKUP_MODES[prevIndex].id);
    if (soundEffects) playUiSound('click');
  };

  const handleSlideNextMockup = () => {
    const currentIndex = MOCKUP_MODES.findIndex((m) => m.id === mockupMode);
    const nextIndex = (currentIndex + 1) % MOCKUP_MODES.length;
    setMockupMode(MOCKUP_MODES[nextIndex].id);
    if (soundEffects) playUiSound('click');
  };

  const handleSlideToolbarLeft = () => {
    if (mockupToolbarRef.current) {
      mockupToolbarRef.current.scrollBy({ left: -220, behavior: 'smooth' });
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSlideToolbarRight = () => {
    if (mockupToolbarRef.current) {
      mockupToolbarRef.current.scrollBy({ left: 220, behavior: 'smooth' });
      if (soundEffects) playUiSound('click');
    }
  };

  const handleSlideRecentLeft = () => {
    if (recentLogosRef.current) {
      recentLogosRef.current.scrollBy({ left: -180, behavior: 'smooth' });
    }
  };

  const handleSlideRecentRight = () => {
    if (recentLogosRef.current) {
      recentLogosRef.current.scrollBy({ left: 180, behavior: 'smooth' });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleSlideNextMockup();
      } else {
        handleSlidePrevMockup();
      }
    }
    touchStartXRef.current = null;
  };

  const handleSliderToleranceChange = (val: number) => {
    setBgRemovalTolerance(val);
    if (!uploadedPhotoRaw) return;
    if (cutoutDebounceTimer.current) clearTimeout(cutoutDebounceTimer.current);
    cutoutDebounceTimer.current = setTimeout(() => {
      handleRecalculateCutout(val, photoFeather, bgRemovalMode);
    }, 120);
  };

  const handleSliderFeatherChange = (val: number) => {
    setPhotoFeather(val);
    if (!uploadedPhotoRaw) return;
    if (cutoutDebounceTimer.current) clearTimeout(cutoutDebounceTimer.current);
    cutoutDebounceTimer.current = setTimeout(() => {
      handleRecalculateCutout(bgRemovalTolerance, val, bgRemovalMode);
    }, 120);
  };

  // Load initial gallery items
  useEffect(() => {
    const gal = loadGallery();
    setGalleryItems(gal.slice(0, 10));
  }, []);

  // Handle Photo File Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      setUploadedPhotoRaw(dataUrl);
      setIsProcessingPhoto(true);

      if (removeBackground) {
        const isolated = await removeImageBackground(dataUrl, bgRemovalTolerance, photoFeather, bgRemovalMode);
        setUploadedPhotoIsolated(isolated);
      } else {
        setUploadedPhotoIsolated(dataUrl);
      }

      setUseUploadedPhoto(true);
      setIsProcessingPhoto(false);
      if (soundEffects) playUiSound('receive');
    };
    reader.readAsDataURL(file);
  };

  // Re-process background removal on settings change
  const handleRecalculateCutout = async (
    newTolerance = bgRemovalTolerance,
    newFeather = photoFeather,
    newMode = bgRemovalMode
  ) => {
    setBgRemovalTolerance(newTolerance);
    setPhotoFeather(newFeather);
    setBgRemovalMode(newMode);
    if (!uploadedPhotoRaw) return;

    setIsProcessingPhoto(true);
    if (removeBackground) {
      const isolated = await removeImageBackground(uploadedPhotoRaw, newTolerance, newFeather, newMode);
      setUploadedPhotoIsolated(isolated);
    } else {
      setUploadedPhotoIsolated(uploadedPhotoRaw);
    }
    setIsProcessingPhoto(false);
  };

  // Select photo from gallery
  const handleSelectGalleryPhoto = async (url: string) => {
    setUploadedPhotoRaw(url);
    setIsProcessingPhoto(true);

    if (removeBackground) {
      const isolated = await removeImageBackground(url, bgRemovalTolerance, photoFeather, bgRemovalMode);
      setUploadedPhotoIsolated(isolated);
    } else {
      setUploadedPhotoIsolated(url);
    }

    setUseUploadedPhoto(true);
    setIsProcessingPhoto(false);
    if (soundEffects) playUiSound('click');
  };

  // Describe Photo & Image into Logo Generator
  const handleTurnPhotoIntoLogo = async () => {
    // If no photo is loaded yet, select first gallery image or trigger file picker
    if (!uploadedPhotoIsolated) {
      if (galleryItems.length > 0) {
        await handleSelectGalleryPhoto(galleryItems[0].url);
      } else {
        fileInputRef.current?.click();
        return;
      }
    }

    const desc = photoDescription.trim() || prompt.trim() || 'Modern isolated emblem vector logo from custom photo';

    // Extract brand name if user wrote e.g. "brand named X" or "named X"
    const brandMatch = desc.match(/\b(?:brand(?:ed)?|named?|company|called)\s+['"]?([a-zA-Z0-9\s]{2,18})['"]?/i);
    if (brandMatch && brandMatch[1]) {
      const extractedBrand = brandMatch[1].trim();
      if (extractedBrand.length >= 2 && extractedBrand.length <= 18) {
        setBrandName(extractedBrand.toUpperCase());
      }
    }

    // Palette suggestions from prompt keywords
    const lowerDesc = desc.toLowerCase();
    if (lowerDesc.includes('gold') || lowerDesc.includes('yellow') || lowerDesc.includes('royal')) {
      setPalette('gold-luxury');
    } else if (lowerDesc.includes('blue') || lowerDesc.includes('cyan') || lowerDesc.includes('tech')) {
      setPalette('obsidian-cyan');
    } else if (lowerDesc.includes('purple') || lowerDesc.includes('violet') || lowerDesc.includes('cyber')) {
      setPalette('neon-purple');
    } else if (lowerDesc.includes('green') || lowerDesc.includes('emerald') || lowerDesc.includes('nature')) {
      setPalette('emerald-growth');
    } else if (lowerDesc.includes('red') || lowerDesc.includes('crimson') || lowerDesc.includes('fire')) {
      setPalette('sunset-fire');
    }

    setPrompt(desc);
    setUseUploadedPhoto(true);

    if (soundEffects) playUiSound('pop');
    setPhotoToLogoSuccess(true);
    setTimeout(() => setPhotoToLogoSuccess(false), 4000);

    // Auto-generate different layout forms with the photo
    handleGenerateDifferentForms();
  };

  // Client-Side Real-Time SVG Renderer
  const renderClientLogoSvg = (overrideOpts: Partial<GeneratedLogoItem> = {}): string => {
    const bName = overrideOpts.brandName ?? brandName;
    const tLine = overrideOpts.tagline ?? tagline;
    const lForm = overrideOpts.layoutForm ?? layoutForm;
    const fFam = overrideOpts.fontFamily ?? fontFamily;
    const fSize = overrideOpts.fontSize ?? fontSize;
    const lSpacing = overrideOpts.letterSpacing ?? letterSpacing;
    const fWeight = overrideOpts.fontWeight ?? fontWeight;
    const eShape = overrideOpts.emblemShape ?? emblemShape;
    const pal = overrideOpts.palette ?? palette;
    const cShape = overrideOpts.containerShape ?? containerShape;
    const bg = overrideOpts.background ?? backgroundMode;

    const palObj = COLOR_PALETTES.find((p) => p.id === pal) || COLOR_PALETTES[0];
    const grad1 = useCustomColors ? customPrimaryColor : palObj.primary;
    const grad2 = useCustomColors ? customSecondaryColor : palObj.secondary;

    const isHorizontal = lForm === 'horizontal';
    const width = isHorizontal ? 1280 : 1024;
    const height = isHorizontal ? 480 : 1024;

    let processedBrand = bName.trim() || 'BRAND';
    if (textCase === 'upper') processedBrand = processedBrand.toUpperCase();
    else if (textCase === 'lower') processedBrand = processedBrand.toLowerCase();
    else {
      processedBrand = processedBrand.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    }

    let processedTagline = tLine.trim();
    if (textCase === 'upper') processedTagline = processedTagline.toUpperCase();

    const isWhiteBg = bg === 'white';
    const isTrans = bg === 'transparent';
    const actualBg = isTrans ? 'none' : isWhiteBg ? '#ffffff' : palObj.bg;
    const brandTextColor = isWhiteBg ? '#0f172a' : '#ffffff';
    const taglineTextColor = isWhiteBg ? '#64748b' : 'rgba(255,255,255,0.7)';

    const fontFamiliesMap: Record<string, string> = {
      sans: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      serif: "'Cinzel', 'Playfair Display', Georgia, serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace",
      display: "'Impact', 'Arial Black', sans-serif",
      'modern-slab': "'Rockwell', 'Trebuchet MS', serif",
      futuristic: "'Orbitron', 'Trebuchet MS', sans-serif",
    };
    const activeFontCss = fontFamiliesMap[fFam] || fontFamiliesMap['sans'];

    let cx = 512;
    let cy = 410;
    let scale = 1;

    if (isHorizontal) {
      cx = 240;
      cy = 240;
      scale = 0.85;
    } else if (lForm === 'emblem-only') {
      cx = 512;
      cy = 512;
      scale = 1.35;
    } else if (lForm === 'badge-crest') {
      cx = 512;
      cy = 440;
      scale = 0.95;
    } else if (lForm === 'wordmark') {
      cx = 512;
      cy = 340;
      scale = 0.75;
    }

    const initialChar = (processedBrand.charAt(0) || 'B').toUpperCase();
    const secondChar = (processedBrand.charAt(1) || '').toUpperCase();

    // Emblem SVG: If user added a photo with background removed, render it cleanly with transparent background!
    let emblemContent = '';

    if (useUploadedPhoto && uploadedPhotoIsolated) {
      const basePhotoSize = lForm === 'emblem-only' ? 520 : isHorizontal ? 320 : 360;
      const photoSize = Math.round(basePhotoSize * (photoScale / 100));
      emblemContent = `
        <!-- Main Isolated Photo (No Background) -->
        <image
          href="${uploadedPhotoIsolated}"
          x="${cx - photoSize / 2}"
          y="${cy - photoSize / 2}"
          width="${photoSize}"
          height="${photoSize}"
          preserveAspectRatio="xMidYMid meet"
        />
      `;
    } else {
      const eff = eShape.toLowerCase();

      if (eff.includes('shield')) {
        emblemContent = `
          <path d="M${cx - 160},${cy - 80} C${cx - 190},${cy + 80} ${cx - 120},${cy + 190} ${cx},${cy + 220} C${cx + 120},${cy + 190} ${cx + 190},${cy + 80} ${cx + 160},${cy - 80} C${cx + 110},${cy - 120} ${cx},${cy - 100} C${cx - 110},${cy - 120} ${cx - 160},${cy - 80} Z" fill="none" stroke="url(#cGrad)" stroke-width="8" opacity="0.85" />
          <polygon points="${cx},${cy - 160} ${cx + 28},${cy - 100} ${cx + 90},${cy - 120} ${cx + 56},${cy - 65} ${cx + 100},${cy - 30} ${cx + 40},${cy - 20} ${cx},${cy - 60} ${cx - 40},${cy - 20} ${cx - 100},${cy - 30} ${cx - 56},${cy - 65} ${cx - 90},${cy - 120} ${cx - 28},${cy - 100}" fill="url(#cGrad)" />
          <text x="${cx}" y="${cy + 75}" font-family="${activeFontCss}" font-size="150" font-weight="900" fill="url(#cGrad)" text-anchor="middle" letter-spacing="4">
            ${initialChar}${secondChar}
          </text>
          <path d="M${cx - 180},${cy + 100} Q${cx - 220},${cy} ${cx - 150},${cy - 100}" stroke="url(#cGrad)" stroke-width="4" fill="none" stroke-linecap="round" />
          <path d="M${cx + 180},${cy + 100} Q${cx + 220},${cy} ${cx + 150},${cy - 100}" stroke="url(#cGrad)" stroke-width="4" fill="none" stroke-linecap="round" />
        `;
      } else if (eff.includes('wings')) {
        emblemContent = `
          <path d="M${cx},${cy + 120} L${cx - 60},${cy + 40} L${cx - 190},${cy - 80} Q${cx - 120},${cy - 120} ${cx - 40},${cy - 50} L${cx},${cy - 10} L${cx + 40},${cy - 50} Q${cx + 120},${cy - 120} ${cx + 190},${cy - 80} L${cx + 60},${cy + 40} Z" fill="url(#cGrad)" />
          <path d="M${cx - 180},${cy - 30} Q${cx - 110},${cy - 70} ${cx - 30},${cy - 10} L${cx},${cy + 30} L${cx + 30},${cy - 10} Q${cx + 110},${cy - 70} ${cx + 180},${cy - 30} L${cx},${cy + 150} Z" fill="url(#cGradAlt)" opacity="0.3" />
          <circle cx="${cx}" cy="${cy - 30}" r="22" fill="#ffffff" filter="url(#cGlow)" />
        `;
      } else if (eff.includes('infinity')) {
        emblemContent = `
          <path d="M${cx - 80},${cy} C${cx - 160},${cy - 120} ${cx - 220},${cy + 60} ${cx - 140},${cy + 100} C${cx - 70},${cy + 120} ${cx},${cy} ${cx},${cy} C${cx},${cy} ${cx + 70},${cy + 120} ${cx + 140},${cy + 100} C${cx + 220},${cy + 60} ${cx + 160},${cy - 120} ${cx + 80},${cy} C${cx + 20},${cy + 90} ${cx - 20},${cy - 90} ${cx - 80},${cy} Z" fill="none" stroke="url(#cGrad)" stroke-width="26" stroke-linecap="round" />
          <circle cx="${cx}" cy="${cy}" r="26" fill="url(#cGradAlt)" filter="url(#cGlow)" />
        `;
      } else if (eff.includes('diamond')) {
        emblemContent = `
          <polygon points="${cx},${cy - 180} ${cx + 150},${cy - 40} ${cx},${cy + 180} ${cx - 150},${cy - 40}" fill="none" stroke="url(#cGrad)" stroke-width="12" />
          <polygon points="${cx},${cy - 140} ${cx + 110},${cy - 40} ${cx},${cy + 140} ${cx - 110},${cy - 40}" fill="url(#cGradAlt)" opacity="0.2" />
          <line x1="${cx - 150}" y1="${cy - 40}" x2="${cx + 150}" y2="${cy - 40}" stroke="url(#cGrad)" stroke-width="6" />
          <line x1="${cx}" y1="${cy - 180}" x2="${cx}" y2="${cy + 180}" stroke="url(#cGrad)" stroke-width="6" />
          <circle cx="${cx}" cy="${cy - 40}" r="32" fill="#ffffff" filter="url(#cGlow)" />
        `;
      } else if (eff.includes('crown')) {
        emblemContent = `
          <path d="M${cx - 160},${cy + 80} L${cx - 190},${cy - 80} L${cx - 90},${cy - 20} L${cx},${cy - 140} L${cx + 90},${cy - 20} L${cx + 190},${cy - 80} L${cx + 160},${cy + 80} Z" fill="url(#cGrad)" />
          <rect x="${cx - 160}" y="${cy + 95}" width="320" height="24" rx="12" fill="url(#cGradAlt)" />
          <circle cx="${cx - 190}" cy="${cy - 95}" r="14" fill="#ffffff" filter="url(#cGlow)" />
          <circle cx="${cx}" cy="${cy - 155}" r="18" fill="#ffffff" filter="url(#cGlow)" />
          <circle cx="${cx + 190}" cy="${cy - 95}" r="14" fill="#ffffff" filter="url(#cGlow)" />
        `;
      } else if (eff.includes('leaf')) {
        emblemContent = `
          <path d="M${cx},${cy - 180} C${cx + 180},${cy - 120} ${cx + 190},${cy + 90} ${cx},${cy + 180} C${cx - 190},${cy + 90} ${cx - 180},${cy - 120} ${cx},${cy - 180} Z" fill="url(#cGrad)" />
          <path d="M${cx},${cy - 180} C${cx + 10},${cy} ${cx + 10},${cy} ${cx},${cy + 180}" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.6" />
          <circle cx="${cx + 40}" cy="${cy - 30}" r="22" fill="#ffffff" filter="url(#cGlow)" />
        `;
      } else if (eff.includes('flame')) {
        emblemContent = `
          <path d="M${cx},${cy - 180} C${cx + 100},${cy - 80} ${cx + 160},${cy + 40} ${cx + 80},${cy + 150} C${cx},${cy + 220} ${cx - 80},${cy + 150} ${cx - 160},${cy + 40} C${cx - 100},${cy - 80} ${cx},${cy - 180} Z" fill="url(#cGrad)" />
          <path d="M${cx},${cy - 80} C${cx + 50},${cy - 20} ${cx + 60},${cy + 60} ${cx},${cy + 120} C${cx - 60},${cy + 60} ${cx - 50},${cy - 20} ${cx},${cy - 80} Z" fill="url(#cGradAlt)" />
          <circle cx="${cx}" cy="${cy + 60}" r="28" fill="#ffffff" filter="url(#cGlow)" />
        `;
      } else if (eff.includes('circle')) {
        emblemContent = `
          <circle cx="${cx}" cy="${cy}" r="170" fill="none" stroke="url(#cGrad)" stroke-width="14" />
          <ellipse cx="${cx}" cy="${cy}" rx="180" ry="80" fill="none" stroke="url(#cGradAlt)" stroke-width="10" transform="rotate(-30 ${cx} ${cy})" />
          <ellipse cx="${cx}" cy="${cy}" rx="180" ry="80" fill="none" stroke="url(#cGradAlt)" stroke-width="10" transform="rotate(30 ${cx} ${cy})" />
          <circle cx="${cx}" cy="${cy}" r="40" fill="url(#cGrad)" filter="url(#cGlow)" />
          <circle cx="${cx}" cy="${cy}" r="16" fill="#ffffff" />
        `;
      } else if (eff.includes('star')) {
        emblemContent = `
          <polygon points="${cx},${cy - 190} ${cx + 50},${cy - 50} ${cx + 190},${cy} ${cx + 50},${cy + 50} ${cx},${cy + 190} ${cx - 50},${cy + 50} ${cx - 190},${cy} ${cx - 50},${cy - 50}" fill="url(#cGrad)" />
          <polygon points="${cx},${cy - 130} ${cx + 35},${cy - 35} ${cx + 130},${cy} ${cx + 35},${cy + 35} ${cx},${cy + 130} ${cx - 35},${cy + 35} ${cx - 130},${cy} ${cx - 35},${cy - 35}" fill="url(#cGradAlt)" opacity="0.4" />
          <circle cx="${cx}" cy="${cy}" r="32" fill="#ffffff" filter="url(#cGlow)" />
        `;
      } else {
        // Default: Hexagon
        emblemContent = `
          <polygon points="${cx},${cy - 190} ${cx + 165},${cy - 95} ${cx + 165},${cy + 95} ${cx},${cy + 190} ${cx - 165},${cy + 95} ${cx - 165},${cy - 95}" fill="none" stroke="url(#cGrad)" stroke-width="12" stroke-linejoin="round" />
          <polygon points="${cx},${cy - 140} ${cx + 120},${cy - 70} ${cx + 120},${cy + 70} ${cx},${cy + 140} ${cx - 120},${cy + 70} ${cx - 120},${cy - 70}" fill="url(#cGradAlt)" opacity="0.16" />
          <path d="M${cx},${cy - 140} L${cx},${cy + 140}" stroke="url(#cGrad)" stroke-width="6" opacity="0.7" />
          <path d="M${cx - 120},${cy - 70} L${cx + 120},${cy + 70}" stroke="url(#cGrad)" stroke-width="6" opacity="0.7" />
          <path d="M${cx - 120},${cy + 70} L${cx + 120},${cy - 70}" stroke="url(#cGrad)" stroke-width="6" opacity="0.7" />
          <circle cx="${cx}" cy="${cy}" r="45" fill="url(#cGrad)" filter="url(#cGlow)" />
          <polygon points="${cx},${cy - 25} ${cx + 22},${cy + 15} ${cx - 22},${cy + 15}" fill="#ffffff" />
        `;
      }
    }

    // Container Frame
    let containerSvg = '';
    if (cShape === 'rounded-square' && !isHorizontal) {
      containerSvg = `<rect x="72" y="72" width="880" height="880" rx="200" fill="rgba(255,255,255,0.02)" stroke="url(#cGrad)" stroke-width="6" opacity="0.4" />`;
    } else if (cShape === 'circle' && !isHorizontal) {
      containerSvg = `<circle cx="512" cy="512" r="440" fill="rgba(255,255,255,0.02)" stroke="url(#cGrad)" stroke-width="6" opacity="0.4" />`;
    } else if (cShape === 'hexagon' && !isHorizontal) {
      containerSvg = `<polygon points="512,65 910,295 910,755 512,985 114,755 114,295" fill="rgba(255,255,255,0.02)" stroke="url(#cGrad)" stroke-width="6" opacity="0.35" />`;
    } else if (cShape === 'shield' && !isHorizontal) {
      containerSvg = `<path d="M512,70 C760,70 900,160 900,480 C900,750 512,960 512,960 C512,960 124,750 124,480 C124,160 264,70 512,70 Z" fill="rgba(255,255,255,0.02)" stroke="url(#cGrad)" stroke-width="6" opacity="0.35" />`;
    }

    // Typography
    let typographySvg = '';
    if (lForm === 'emblem-only') {
      typographySvg = '';
    } else if (isHorizontal) {
      typographySvg = `
        <g transform="translate(480, 0)">
          <text x="0" y="250" font-family="${activeFontCss}" font-size="${fSize}" font-weight="${fWeight}" fill="${brandTextColor}" letter-spacing="${lSpacing}">
            ${processedBrand}
          </text>
          ${
            processedTagline
              ? `<text x="0" y="315" font-family="${activeFontCss}" font-size="22" font-weight="700" fill="${taglineTextColor}" letter-spacing="${lSpacing + 2}">
                  ${processedTagline}
                </text>`
              : ''
          }
          <line x1="0" y1="${processedTagline ? 345 : 290}" x2="240" y2="${processedTagline ? 345 : 290}" stroke="url(#cGrad)" stroke-width="4" stroke-linecap="round" opacity="0.75" />
        </g>
      `;
    } else if (lForm === 'badge-crest') {
      typographySvg = `
        <circle cx="512" cy="512" r="450" fill="none" stroke="url(#cGrad)" stroke-width="8" stroke-dasharray="12 8" />
        <circle cx="512" cy="512" r="425" fill="none" stroke="url(#cGrad)" stroke-width="4" />
        <text x="512" y="760" font-family="${activeFontCss}" font-size="${fSize * 0.9}" font-weight="${fWeight}" fill="${brandTextColor}" text-anchor="middle" letter-spacing="${lSpacing}">
          ${processedBrand}
        </text>
        ${
          processedTagline
            ? `<text x="512" y="820" font-family="${activeFontCss}" font-size="20" font-weight="700" fill="${taglineTextColor}" text-anchor="middle" letter-spacing="${lSpacing + 4}">
                ★ ${processedTagline} ★
              </text>`
            : ''
        }
      `;
    } else if (lForm === 'wordmark') {
      typographySvg = `
        <text x="512" y="650" font-family="${activeFontCss}" font-size="${fSize * 1.15}" font-weight="${fWeight}" fill="${brandTextColor}" text-anchor="middle" letter-spacing="${lSpacing}">
          ${processedBrand}
        </text>
        ${
          processedTagline
            ? `<text x="512" y="730" font-family="${activeFontCss}" font-size="24" font-weight="700" fill="${taglineTextColor}" text-anchor="middle" letter-spacing="${lSpacing + 6}">
                ${processedTagline}
              </text>`
            : ''
        }
        <line x1="312" y1="${processedTagline ? 775 : 700}" x2="712" y2="${processedTagline ? 775 : 700}" stroke="url(#cGrad)" stroke-width="5" stroke-linecap="round" opacity="0.8" />
      `;
    } else {
      // Stacked
      typographySvg = `
        <text x="512" y="730" font-family="${activeFontCss}" font-size="${fSize}" font-weight="${fWeight}" fill="${brandTextColor}" text-anchor="middle" letter-spacing="${lSpacing}">
          ${processedBrand}
        </text>
        ${
          processedTagline
            ? `<text x="512" y="795" font-family="${activeFontCss}" font-size="22" font-weight="700" fill="${taglineTextColor}" text-anchor="middle" letter-spacing="${lSpacing + 2}">
                ${processedTagline}
              </text>`
            : ''
        }
        <line x1="422" y1="${processedTagline ? 835 : 775}" x2="602" y2="${processedTagline ? 835 : 775}" stroke="url(#cGrad)" stroke-width="4" stroke-linecap="round" opacity="0.75" />
      `;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
      <defs>
        <linearGradient id="cGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${grad1}" />
          <stop offset="100%" stop-color="${grad2}" />
        </linearGradient>
        <linearGradient id="cGradAlt" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="${grad1}" />
        </linearGradient>
        <filter id="cGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="10" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      ${actualBg !== 'none' ? `<rect width="${width}" height="${height}" fill="${actualBg}" />` : ''}
      ${containerSvg}
      <g transform="${scale !== 1 ? `scale(${scale}) translate(${(width * (1 - scale)) / (2 * scale)}, ${(height * (1 - scale)) / (2 * scale)})` : ''}">
        ${emblemContent}
      </g>
      ${typographySvg}
    </svg>`;

    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
  };

  // Synchronize live preview whenever user modifies font, shape, color, layout, or photo
  useEffect(() => {
    const updatedSvg = renderClientLogoSvg();
    const updatedItem: GeneratedLogoItem = {
      id: currentLogo?.id || 'logo_' + Date.now(),
      url: updatedSvg,
      brandName,
      tagline,
      prompt,
      style,
      palette,
      containerShape,
      background: backgroundMode,
      layoutForm,
      fontFamily,
      fontSize,
      letterSpacing,
      fontWeight,
      emblemShape,
      primaryColor: useCustomColors ? customPrimaryColor : undefined,
      secondaryColor: useCustomColors ? customSecondaryColor : undefined,
      photoUrl: useUploadedPhoto && uploadedPhotoIsolated ? uploadedPhotoIsolated : undefined,
      removeBackground,
      timestamp: Date.now(),
      model: useUploadedPhoto ? 'isolated-photo-emblem' : 'vector-studio-live',
    };
    setCurrentLogo(updatedItem);
  }, [
    brandName,
    tagline,
    layoutForm,
    fontFamily,
    fontSize,
    letterSpacing,
    fontWeight,
    textCase,
    emblemShape,
    palette,
    containerShape,
    backgroundMode,
    customPrimaryColor,
    customSecondaryColor,
    useCustomColors,
    uploadedPhotoIsolated,
    useUploadedPhoto,
    photoScale,
    bgRemovalMode,
    photoFeather,
  ]);

  // Initial load
  useEffect(() => {
    const existing = loadSavedLogos();
    if (existing && existing.length > 0) {
      const first = existing[0];
      setCurrentLogo(first);
      if (first.brandName) setBrandName(first.brandName);
      if (first.tagline) setTagline(first.tagline);
      if (first.prompt) setPrompt(first.prompt);
      if (first.layoutForm) setLayoutForm(first.layoutForm);
      if (first.fontFamily) setFontFamily(first.fontFamily);
      if (first.emblemShape) setEmblemShape(first.emblemShape);
      if (first.photoUrl) {
        setUploadedPhotoIsolated(first.photoUrl);
        setUseUploadedPhoto(true);
      }
    }
  }, []);

  const handleSelectInspiration = (item: (typeof PROMPT_INSPIRATIONS)[0]) => {
    setBrandName(item.brand);
    setTagline(item.tagline);
    setPrompt(item.prompt);
    setStyle(item.style);
    setPalette(item.palette);
    setEmblemShape(item.shape);
    if (soundEffects) playUiSound('click');
  };

  // Full AI Generation
  const handleGenerateLogo = async (deductCredits = true) => {
    if (isGenerating) return;

    const quota = checkDailyQuota(currentUser, 'forgeOther');
    if (!quota.allowed) {
      onOpenSubscription(
        'Your 2 free daily uses for extra tools have been completed. Chat and Image Studio stay 100% free — upgrade to Gold or Platinum for unlimited Logo Maker.'
      );
      return;
    }

    if (deductCredits && !hasUnlimitedCredits(currentUser)) {
      const balance = currentUser.credits ?? 50;
      if (balance < CREDIT_COSTS.LOGO_GEN) {
        onOpenSubscription(
          `Logo Maker requires ${CREDIT_COSTS.LOGO_GEN} credits to generate an AI vector logo. (Current Balance: ${balance}). Please upgrade your plan.`
        );
        return;
      }
    }

    setIsGenerating(true);
    if (soundEffects) playUiSound('send');

    try {
      const res = await fetch('/api/generate-logo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: brandName.trim() || 'BRAND',
          tagline: tagline.trim(),
          prompt: prompt.trim() || 'modern geometric tech emblem',
          style,
          palette,
          containerShape,
          background: backgroundMode,
          layoutForm,
          fontFamily,
          fontSize,
          letterSpacing,
          fontWeight,
          emblemShape,
          primaryColor: useCustomColors ? customPrimaryColor : undefined,
          secondaryColor: useCustomColors ? customSecondaryColor : undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const newLogo: GeneratedLogoItem = {
          id: 'logo_' + Date.now(),
          url: data.url || data.dataUrl,
          brandName: data.brandName || brandName,
          tagline: data.tagline || tagline,
          prompt: data.prompt || prompt,
          style: data.style || style,
          palette: data.palette || palette,
          containerShape: data.containerShape || containerShape,
          background: data.background || backgroundMode,
          layoutForm: data.layoutForm || layoutForm,
          fontFamily: data.fontFamily || fontFamily,
          fontSize: data.fontSize || fontSize,
          letterSpacing: data.letterSpacing || letterSpacing,
          fontWeight: data.fontWeight || fontWeight,
          emblemShape: data.emblemShape || emblemShape,
          primaryColor: data.primaryColor || (useCustomColors ? customPrimaryColor : undefined),
          secondaryColor: data.secondaryColor || (useCustomColors ? customSecondaryColor : undefined),
          timestamp: Date.now(),
          model: data.model || 'le-flou-vector-logo-v3',
        };

        setCurrentLogo(newLogo);
        window.setTimeout(() => {
          previewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
        const updatedList = [newLogo, ...savedLogos.filter((l) => l.id !== newLogo.id)].slice(0, 30);
        setSavedLogos(updatedList);
        saveSavedLogos(updatedList);

        if (deductCredits) {
          incrementDailyUsage('forgeOther');
          onUsageChange?.();
        }

        if (deductCredits && !hasUnlimitedCredits(currentUser)) {
          const updatedUser: UserProfile = {
            ...currentUser,
            credits: Math.max(0, (currentUser.credits ?? 50) - CREDIT_COSTS.LOGO_GEN),
            imagesGeneratedCount: (currentUser.imagesGeneratedCount || 0) + 1,
          };
          onUpdateUser(updatedUser);
        }

        if (soundEffects) playUiSound('receive');
      }
    } catch {
      // Fallback already handled on client
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate 4 Different Forms Variations in one click
  const handleGenerateDifferentForms = async () => {
    setIsGeneratingVariations(true);
    if (soundEffects) playUiSound('send');

    try {
      const forms: Array<'stacked' | 'horizontal' | 'badge-crest' | 'emblem-only'> = [
        'stacked',
        'horizontal',
        'badge-crest',
        'emblem-only',
      ];
      const variations = forms.map((form) => {
        const svg = renderClientLogoSvg({ layoutForm: form });
        return {
          id: `var_${form}_${Date.now()}`,
          url: svg,
          brandName,
          tagline,
          prompt,
          style,
          palette,
          containerShape,
          background: backgroundMode,
          layoutForm: form,
          fontFamily,
          fontSize,
          letterSpacing,
          fontWeight,
          emblemShape,
          primaryColor: useCustomColors ? customPrimaryColor : undefined,
          secondaryColor: useCustomColors ? customSecondaryColor : undefined,
          photoUrl: useUploadedPhoto && uploadedPhotoIsolated ? uploadedPhotoIsolated : undefined,
          timestamp: Date.now(),
          model: 'le-flou-form-generator',
        };
      });

      setFormVariations(variations);
      setVariationsModalOpen(true);
      if (soundEffects) playUiSound('receive');
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  // Download high-resolution PNG (Guarantees transparent background if selected)
  const handleDownloadPng = (forceTransparent = false) => {
    if (!currentLogo) return;
    const link = document.createElement('a');
    link.download = `${(currentLogo.brandName || 'logo').toLowerCase().replace(/\s+/g, '_')}_${forceTransparent ? 'isolated_nobg' : currentLogo.layoutForm || 'logo'}.png`;

    const svgUrl = forceTransparent
      ? renderClientLogoSvg({ background: 'transparent' })
      : currentLogo.url;

    if (svgUrl.startsWith('data:image/svg+xml')) {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const isHoriz = currentLogo.layoutForm === 'horizontal';
        canvas.width = isHoriz ? 2560 : 2048;
        canvas.height = isHoriz ? 960 : 2048;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Clear canvas completely so only the main subject and typography are exported
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
      };
      img.src = svgUrl;
    } else {
      link.href = currentLogo.url;
      link.click();
    }
    if (soundEffects) playUiSound('click');
  };

  // Download SVG
  const handleDownloadSvg = () => {
    if (!currentLogo) return;
    if (currentLogo.url.startsWith('data:image/svg+xml;base64,')) {
      const b64 = currentLogo.url.replace('data:image/svg+xml;base64,', '');
      const decoded = decodeURIComponent(escape(atob(b64)));
      const blob = new Blob([decoded], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(currentLogo.brandName || 'logo').toLowerCase().replace(/\s+/g, '_')}_logo.svg`;
      link.click();
      URL.revokeObjectURL(url);
    } else {
      handleDownloadPng();
    }
    if (soundEffects) playUiSound('click');
  };

  // Copy to clipboard
  const handleCopy = async () => {
    if (!currentLogo) return;
    try {
      if (currentLogo.url.startsWith('data:image/svg+xml;base64,')) {
        const b64 = currentLogo.url.replace('data:image/svg+xml;base64,', '');
        const decoded = decodeURIComponent(escape(atob(b64)));
        await navigator.clipboard.writeText(decoded);
      } else {
        await navigator.clipboard.writeText(currentLogo.url);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (soundEffects) playUiSound('click');
    } catch {
      // ignore
    }
  };

  // Save to visual gallery
  const handleAddToGallery = () => {
    if (!currentLogo) return;
    const item: GeneratedImageItem = {
      id: 'gallery_' + currentLogo.id,
      url: currentLogo.url,
      prompt: `Logo for ${currentLogo.brandName}: ${currentLogo.prompt} (${currentLogo.layoutForm || 'stacked'})`,
      aspectRatio: currentLogo.layoutForm === 'horizontal' ? '16:9' : '1:1',
      style: `Vector Logo (${currentLogo.style})`,
      timestamp: Date.now(),
      model: currentLogo.model,
    };
    onSaveToGallery(item);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
    if (soundEffects) playUiSound('click');
  };

  // Send to Chat for Brand Kit Generation
  const handleSendToChat = () => {
    if (!currentLogo) return;
    const item: GeneratedImageItem = {
      id: 'chat_' + currentLogo.id,
      url: currentLogo.url,
      prompt: `Brand Identity Kit & Design Review for "${currentLogo.brandName}" (${currentLogo.tagline || ''}). Concept: ${currentLogo.prompt}, Form: ${currentLogo.layoutForm || 'stacked'}, Font: ${fontFamily}, Shape: ${emblemShape}. Please provide hex color codes, typography guide, and 5 brand slogan ideas.`,
      aspectRatio: currentLogo.layoutForm === 'horizontal' ? '16:9' : '1:1',
      style: currentLogo.style,
      timestamp: Date.now(),
      model: currentLogo.model,
    };
    onSendToChat(item);
    if (soundEffects) playUiSound('send');
  };


  return (
    <div
      className={`flex-1 flex flex-col md:flex-row h-full overflow-y-auto md:overflow-hidden touch-pan-y overscroll-y-contain transition-colors ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-[#070913] text-slate-100'
      }`}
    >
      {/* Hidden File Input for Photo Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Mobile Responsive Device Switcher & Quick Slide Bar (Visible on phone/tablet, hidden on md+) */}
      <div className="md:hidden flex items-center justify-between p-2.5 bg-slate-900/95 border-b border-slate-800/80 sticky top-0 z-40 shrink-0 backdrop-blur-md">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800 w-full shadow-inner">
          <button
            type="button"
            onClick={() => {
              setMobileActiveTab('preview');
              previewSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              if (soundEffects) playUiSound('click');
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mobileActiveTab === 'preview'
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>👁️ Live Preview</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileActiveTab('editor');
              editorSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              if (soundEffects) playUiSound('click');
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mobileActiveTab === 'editor'
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>⚙️ Slide Down to Edit</span>
          </button>
        </div>
      </div>

      {/* Left Configuration & Customization Studio (Scrollable on desktop, slides down below preview on mobile) */}
      <div
        ref={editorSectionRef}
        id="logo-editor-section"
        className={`w-full md:w-[460px] lg:w-[500px] flex-col border-r md:h-full md:overflow-y-auto shrink-0 touch-pan-y flex order-2 md:order-1 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0a0d18] border-slate-900'
        }`}
      >
        {/* Mobile Quick Slide Up Button */}
        <div className="md:hidden flex justify-center pb-1 pt-3 px-4 w-full">
          <button
            type="button"
            onClick={() => {
              previewSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              setMobileActiveTab('preview');
              if (soundEffects) playUiSound('click');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <span>⬆️ Slide Up to Live Preview</span>
          </button>
        </div>

        {/* Header */}
        <div className={`p-4 sm:p-5 border-b ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <NexaLogo size="sm" showText={false} />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-black tracking-tight">Logo Maker</h1>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    VECTOR STUDIO
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Describe photo &amp; image to create logo · Transparent cutouts · Fonts, shapes &amp; colors
                </p>
              </div>
            </div>
          </div>

          {/* Sub-Tabs Navigation with Slide Controls */}
          <div className="flex items-center gap-1 pt-2 pb-0.5 border-t border-slate-800/50">
            <button
              type="button"
              onClick={handleSlideSubTabsLeft}
              className="p-1 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
              title="Slide options left"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div
              ref={subTabsNavRef}
              className="flex-1 flex items-center gap-1 overflow-x-auto scroll-smooth scrollbar-none"
            >
              <button
                onClick={() => {
                  setConfigSubTab('prompt');
                  if (soundEffects) playUiSound('click');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  configSubTab === 'prompt'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Prompt</span>
              </button>

              <button
                onClick={() => {
                  setConfigSubTab('photo');
                  if (soundEffects) playUiSound('click');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  configSubTab === 'photo'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-900'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Add Photo</span>
                {uploadedPhotoIsolated && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>

              <button
                onClick={() => {
                  setConfigSubTab('layout');
                  if (soundEffects) playUiSound('click');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  configSubTab === 'layout'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-900'
                }`}
              >
                <Layout className="w-3.5 h-3.5" />
                <span>Forms</span>
              </button>

              <button
                onClick={() => {
                  setConfigSubTab('font');
                  if (soundEffects) playUiSound('click');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  configSubTab === 'font'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-900'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Edit Font</span>
              </button>

              <button
                onClick={() => {
                  setConfigSubTab('shape');
                  if (soundEffects) playUiSound('click');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  configSubTab === 'shape'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-900'
                }`}
              >
                <Shapes className="w-3.5 h-3.5" />
                <span>Shape</span>
              </button>

              <button
                onClick={() => {
                  setConfigSubTab('colors');
                  if (soundEffects) playUiSound('click');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  configSubTab === 'colors'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-900'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Colours</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSlideSubTabsRight}
              className="p-1 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
              title="Slide options right"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Studio Panel Body */}
        <div className="p-4 sm:p-5 space-y-5">
          {/* TAB: ADD PHOTO (NO BACKGROUND) */}
          {configSubTab === 'photo' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Add Photo (Main Subject Only · No Background)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Upload any image and we automatically isolate the main subject with zero background.
                  </p>
                </div>
              </div>

              {/* Upload Drag & Drop Box */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  isLight
                    ? 'border-amber-400 bg-amber-50/60 hover:bg-amber-100/60'
                    : 'border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10'
                }`}
              >
                <div className="flex flex-col items-center justify-center gap-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Click to Upload Photo / Image
                    </span>
                    <span className="text-[11px] text-slate-400">
                      PNG, JPG, WebP, SVG · Auto-removes background instantly
                    </span>
                  </div>
                </div>
              </div>

              {/* Cutout Processing State */}
              {isProcessingPhoto && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-xs text-amber-300">
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                  <span>Isolating main subject and removing background...</span>
                </div>
              )}

              {/* Isolated Subject Preview & Controls */}
              {uploadedPhotoIsolated && (
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5 text-amber-400" />
                      <span>Isolated Subject (No Background)</span>
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      100% TRANSPARENT
                    </span>
                  </div>

                  {/* Checkerboard transparent preview */}
                  <div className="w-full h-44 rounded-xl bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:12px_12px] bg-slate-950 border border-slate-800 flex items-center justify-center p-3 overflow-hidden">
                    <img
                      src={uploadedPhotoIsolated}
                      alt="Isolated Main Subject"
                      className="max-h-full max-w-full object-contain filter drop-shadow-md"
                    />
                  </div>

                  {/* Background Removal Mode Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-300 block">Removal Mode:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRecalculateCutout(bgRemovalTolerance, photoFeather, 'auto')}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          bgRemovalMode === 'auto'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        ✨ Smart Auto
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRecalculateCutout(bgRemovalTolerance, photoFeather, 'white')}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          bgRemovalMode === 'white'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        ⚪ White BG
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRecalculateCutout(bgRemovalTolerance, photoFeather, 'black')}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          bgRemovalMode === 'black'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        ⚫ Dark BG
                      </button>
                    </div>
                  </div>

                  {/* Tolerance Slider for Background Removal */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-semibold">Cutout Precision</span>
                      <span className="font-mono text-amber-400 font-bold">{bgRemovalTolerance}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSliderToleranceChange(Math.max(10, bgRemovalTolerance - 2))}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                        title="Slide down precision"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={10}
                        max={85}
                        step={2}
                        value={bgRemovalTolerance}
                        onChange={(e) => handleSliderToleranceChange(Number(e.target.value))}
                        className="flex-1 accent-amber-500 cursor-pointer touch-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSliderToleranceChange(Math.min(85, bgRemovalTolerance + 2))}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                        title="Slide up precision"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Edge Smoothing Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-semibold">Edge Smoothing</span>
                      <span className="font-mono text-amber-400 font-bold">{photoFeather}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSliderFeatherChange(Math.max(1, photoFeather - 1))}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                        title="Slide down smoothing"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={1}
                        max={14}
                        step={1}
                        value={photoFeather}
                        onChange={(e) => handleSliderFeatherChange(Number(e.target.value))}
                        className="flex-1 accent-amber-500 cursor-pointer touch-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSliderFeatherChange(Math.min(14, photoFeather + 1))}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                        title="Slide up smoothing"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Photo Emblem Scale Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-semibold">Emblem Subject Scale</span>
                      <span className="font-mono text-amber-400 font-bold">{photoScale}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPhotoScale(Math.max(50, photoScale - 5))}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                        title="Slide scale down"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={50}
                        max={150}
                        step={5}
                        value={photoScale}
                        onChange={(e) => setPhotoScale(Number(e.target.value))}
                        className="flex-1 accent-amber-500 cursor-pointer touch-none"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoScale(Math.min(150, photoScale + 5))}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                        title="Slide scale up"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* One-Click Direct Cutout PNG Download */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!uploadedPhotoIsolated) return;
                      const link = document.createElement('a');
                      link.href = uploadedPhotoIsolated;
                      link.download = `${(brandName || 'subject').toLowerCase().replace(/\s+/g, '_')}_isolated_nobg.png`;
                      link.click();
                      if (soundEffects) playUiSound('click');
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Cutout Photo (No Background PNG)</span>
                  </button>

                  {/* Toggles */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={useUploadedPhoto}
                        onChange={(e) => setUseUploadedPhoto(e.target.checked)}
                        className="accent-amber-500 rounded"
                      />
                      <span>Use As Logo Emblem</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setUploadedPhotoRaw(null);
                        setUploadedPhotoIsolated(null);
                        setUseUploadedPhoto(false);
                        if (soundEffects) playUiSound('click');
                      }}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Photo</span>
                    </button>
                  </div>
                </div>
              )}

              {/* DESCRIBE PHOTO & IMAGE INTO LOGO PANEL */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Describe Photo &amp; Image to Logo
                    </span>
                  </div>
                  {uploadedPhotoIsolated ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      PHOTO ATTACHED
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-400 font-mono">
                      (Upload photo or select gallery image below)
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-300">
                  Describe what logo to create from your photo or image (e.g., &ldquo;Turn this lion into a luxury gold vector tech logo named APEX with modern wings&rdquo;):
                </p>

                <textarea
                  rows={2}
                  value={photoDescription}
                  onChange={(e) => setPhotoDescription(e.target.value)}
                  placeholder="Describe your photo and what kind of logo you want: brand name, style, colors, slogan..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 text-white placeholder-slate-500 outline-none resize-none"
                />

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleTurnPhotoIntoLogo}
                    disabled={isProcessingPhoto || isGenerating}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
                  >
                    <Sparkles className="w-4 h-4 fill-slate-950" />
                    <span>Generate Logo from Photo &amp; Description</span>
                  </button>

                  {!uploadedPhotoIsolated && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5 inline mr-1" />
                      <span>Upload</span>
                    </button>
                  )}
                </div>

                {photoToLogoSuccess && (
                  <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 animate-in fade-in">
                    <Check className="w-3.5 h-3.5" />
                    <span>✨ Vector logo generated from your photo and description! Forms updated.</span>
                  </div>
                )}
              </div>

              {/* Quick Select from Recent Creations Gallery */}
              {galleryItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800/60">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                    Or Select From Recent Gallery Visuals:
                  </span>
                  <div className="grid grid-cols-5 gap-2">
                    {galleryItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectGalleryPhoto(item.url)}
                        className="aspect-square rounded-xl border border-slate-800 hover:border-amber-500 overflow-hidden bg-slate-900 transition-all cursor-pointer group"
                        title={item.prompt}
                      >
                        <img
                          src={item.url}
                          alt="Gallery item"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: PROMPT & BRAND IDENTITY */}
          {configSubTab === 'prompt' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Brand & Company Identity</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Brand Name</label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="e.g., NEXA, AURA, HYDRA"
                      className={`w-full px-3 py-2 text-sm rounded-xl border outline-none font-bold transition-all ${
                        isLight
                          ? 'bg-slate-50 border-slate-300 focus:border-amber-500 focus:bg-white text-slate-900'
                          : 'bg-slate-900/90 border-slate-800 focus:border-amber-500 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Tagline (Optional)</label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="e.g., INTELLIGENT AI"
                      className={`w-full px-3 py-2 text-sm rounded-xl border outline-none font-medium transition-all ${
                        isLight
                          ? 'bg-slate-50 border-slate-300 focus:border-amber-500 focus:bg-white text-slate-900'
                          : 'bg-slate-900/90 border-slate-800 focus:border-amber-500 text-white'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Logo Concept / Prompt */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Logo Concept & Prompt</span>
                  <button
                    type="button"
                    onClick={() => {
                      const random =
                        PROMPT_INSPIRATIONS[Math.floor(Math.random() * PROMPT_INSPIRATIONS.length)];
                      handleSelectInspiration(random);
                    }}
                    className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Dices className="w-3.5 h-3.5" />
                    <span>Random Idea</span>
                  </button>
                </label>

                <textarea
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your logo: e.g., minimalist modern eagle with geometric wings, glowing cyberpunk wolf crest..."
                  className={`w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border outline-none resize-none transition-all ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 focus:border-amber-500 focus:bg-white text-slate-900'
                      : 'bg-slate-900/90 border-slate-800 focus:border-amber-500 text-white'
                  }`}
                />

                {/* Instant Presets */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Preset Inspirations:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PROMPT_INSPIRATIONS.map((insp, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectInspiration(insp)}
                        className={`px-2 py-1 text-[11px] rounded-lg border transition-all cursor-pointer ${
                          brandName === insp.brand
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                            : isLight
                            ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                            : 'bg-slate-900/60 hover:bg-slate-800 border-slate-800 text-slate-300'
                        }`}
                      >
                        {insp.brand} · {insp.style.split('-')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Logo Styles */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Logo Style
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {LOGO_STYLES.map((s) => {
                    const isSelected = style === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setStyle(s.id);
                          if (soundEffects) playUiSound('click');
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                          isSelected
                            ? isLight
                              ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/20'
                              : 'border-amber-500/80 bg-amber-500/10 ring-2 ring-amber-500/30'
                            : isLight
                            ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                            : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-bold truncate pr-1">{s.label}</span>
                          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                            {s.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{s.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FORMS & LAYOUT */}
          {configSubTab === 'layout' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select Logo Form
                </label>
                <button
                  type="button"
                  onClick={handleGenerateDifferentForms}
                  disabled={isGeneratingVariations}
                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>{isGeneratingVariations ? 'Generating...' : 'View 4 Forms at Once'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {LAYOUT_FORMS.map((lf) => {
                  const isSelected = layoutForm === lf.id;
                  return (
                    <button
                      key={lf.id}
                      type="button"
                      onClick={() => {
                        setLayoutForm(lf.id);
                        if (soundEffects) playUiSound('click');
                      }}
                      className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? isLight
                            ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/30'
                            : 'border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/40 text-amber-200'
                          : isLight
                          ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                          : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900 text-slate-300'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold block">{lf.label}</span>
                        <p className="text-[11px] text-slate-400">{lf.desc}</p>
                      </div>
                      <div className="shrink-0">
                        {isSelected ? (
                          <div className="w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center text-slate-950">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-700" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Framing Container */}
              <div className="space-y-2 pt-2 border-t border-slate-800/60">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Outer Framing Shape
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {CONTAINER_SHAPES.map((sh) => {
                    const IconComponent = sh.icon;
                    const isSelected = containerShape === sh.id;
                    return (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => {
                          setContainerShape(sh.id);
                          if (soundEffects) playUiSound('click');
                        }}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 bg-amber-500/15 text-amber-300 font-bold'
                            : isLight
                            ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600'
                            : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900 text-slate-400'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                        <span className="text-[10px] truncate max-w-full">{sh.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EDIT FONT & TYPOGRAPHY */}
          {configSubTab === 'font' && (
            <div className="space-y-4">
              {/* Font Family Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Font Family & Typography Pairing
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {FONT_FAMILIES.map((ff) => {
                    const isSelected = fontFamily === ff.id;
                    return (
                      <button
                        key={ff.id}
                        type="button"
                        onClick={() => {
                          setFontFamily(ff.id);
                          if (soundEffects) playUiSound('click');
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? isLight
                              ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/20'
                              : 'border-amber-500/80 bg-amber-500/10 ring-2 ring-amber-500/30 text-amber-200'
                            : isLight
                            ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                            : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900'
                        }`}
                      >
                        <span className="text-xs font-bold block truncate">{ff.label}</span>
                        <span
                          className="text-xs text-slate-400 mt-1 block truncate"
                          style={{ fontFamily: ff.cssFamily }}
                        >
                          {brandName || 'Sample Logo'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Size Slider */}
              <div className="space-y-1.5 p-3 rounded-xl border border-slate-800/80 bg-slate-900/30">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Brand Font Size</span>
                  <span className="font-mono text-amber-400 font-bold">{fontSize}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFontSize(Math.max(36, fontSize - 2))}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                    title="Slide font size down"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min={36}
                    max={110}
                    step={2}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="flex-1 accent-amber-500 cursor-pointer touch-none"
                  />
                  <button
                    type="button"
                    onClick={() => setFontSize(Math.min(110, fontSize + 2))}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                    title="Slide font size up"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Letter Spacing Slider */}
              <div className="space-y-1.5 p-3 rounded-xl border border-slate-800/80 bg-slate-900/30">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Letter Spacing (Kerning)</span>
                  <span className="font-mono text-amber-400 font-bold">{letterSpacing}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLetterSpacing(Math.max(0, letterSpacing - 2))}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                    title="Slide letter spacing down"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    step={2}
                    value={letterSpacing}
                    onChange={(e) => setLetterSpacing(Number(e.target.value))}
                    className="flex-1 accent-amber-500 cursor-pointer touch-none"
                  />
                  <button
                    type="button"
                    onClick={() => setLetterSpacing(Math.min(28, letterSpacing + 2))}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer select-none"
                    title="Slide letter spacing up"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Text Case & Font Weight */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Text Case</label>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => setTextCase('upper')}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        textCase === 'upper'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      ALL
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextCase('title')}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        textCase === 'title'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Aa
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextCase('lower')}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        textCase === 'lower'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      aa
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Font Weight</label>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => setFontWeight('500')}
                      className={`py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                        fontWeight === '500'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Med
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontWeight('700')}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        fontWeight === '700'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Bold
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontWeight('900')}
                      className={`py-1.5 text-xs font-black rounded-lg border transition-all cursor-pointer ${
                        fontWeight === '900'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Black
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ADD DIFFERENT SHAPES */}
          {configSubTab === 'shape' && (
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Choose Emblem Shape
              </label>

              <div className="grid grid-cols-2 gap-2">
                {EMBLEM_SHAPES.map((sh) => {
                  const IconComp = sh.icon;
                  const isSelected = emblemShape === sh.id && !useUploadedPhoto;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => {
                        setEmblemShape(sh.id);
                        setUseUploadedPhoto(false);
                        if (soundEffects) playUiSound('click');
                      }}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                        isSelected
                          ? isLight
                            ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/30'
                            : 'border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/40 text-amber-200'
                          : isLight
                          ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                          : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900 text-slate-300'
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-black/30 text-amber-400">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-bold block truncate">{sh.label}</span>
                        <span className="text-[10px] text-slate-400">Scalable vector</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: COLOURS & GRADIENTS */}
          {configSubTab === 'colors' && (
            <div className="space-y-4">
              {/* Presets */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Color Harmony Themes
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COLOR_PALETTES.map((p) => {
                    const isSelected = palette === p.id && !useCustomColors;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPalette(p.id);
                          setUseCustomColors(false);
                          if (soundEffects) playUiSound('click');
                        }}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? isLight
                              ? 'border-amber-500 bg-amber-50/80 ring-1 ring-amber-500/40'
                              : 'border-amber-500 bg-amber-500/15 ring-1 ring-amber-500/40'
                            : isLight
                            ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                            : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: p.primary }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: p.secondary }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: p.bg }}
                          />
                        </div>
                        <span className="text-[11px] font-medium block truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Color Pickers */}
              <div className="space-y-3 p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/30">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Custom Gradient Colors</span>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-amber-400">
                    <input
                      type="checkbox"
                      checked={useCustomColors}
                      onChange={(e) => setUseCustomColors(e.target.checked)}
                      className="accent-amber-500 rounded"
                    />
                    <span>Enable Custom</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Primary Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={customPrimaryColor}
                        onChange={(e) => {
                          setCustomPrimaryColor(e.target.value);
                          setUseCustomColors(true);
                        }}
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-700 bg-transparent"
                      />
                      <input
                        type="text"
                        value={customPrimaryColor}
                        onChange={(e) => {
                          setCustomPrimaryColor(e.target.value);
                          setUseCustomColors(true);
                        }}
                        className="w-20 px-2 py-1 text-xs rounded-lg border border-slate-800 bg-slate-900 font-mono text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Secondary Gradient</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={customSecondaryColor}
                        onChange={(e) => {
                          setCustomSecondaryColor(e.target.value);
                          setUseCustomColors(true);
                        }}
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-700 bg-transparent"
                      />
                      <input
                        type="text"
                        value={customSecondaryColor}
                        onChange={(e) => {
                          setCustomSecondaryColor(e.target.value);
                          setUseCustomColors(true);
                        }}
                        className="w-20 px-2 py-1 text-xs rounded-lg border border-slate-800 bg-slate-900 font-mono text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Background Canvas Mode */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Background Mode
                  </label>
                  <span className="text-[10px] text-amber-300 font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30">
                    RECOMMENDED: TRANSPARENT
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setBackgroundMode('transparent')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      backgroundMode === 'transparent'
                        ? 'border-amber-500 bg-amber-500/15 text-amber-300 ring-2 ring-amber-500/40 font-bold'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>No Background (Transparent)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBackgroundMode('dark')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      backgroundMode === 'dark'
                        ? 'border-amber-500 bg-slate-950 text-white ring-1 ring-amber-500/40'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>Obsidian Dark</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBackgroundMode('white')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      backgroundMode === 'white'
                        ? 'border-amber-500 bg-white text-slate-900 ring-1 ring-amber-500/40'
                        : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span>Studio White</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="pt-2 space-y-2">
            <button
              onClick={() => handleGenerateLogo(true)}
              disabled={isGenerating}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Brand Vector Logo...</span>
                </>
              ) : (
                <>
                  <Shapes className="w-4 h-4" />
                  <span>Generate Logo According to Prompt</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-black/30 text-amber-200 ml-1">
                    5 Credits
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Shortcut to Jump to Live Preview */}
          <div className="md:hidden pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileActiveTab('preview');
                if (soundEffects) playUiSound('pop');
              }}
              className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
            >
              <Eye className="w-4 h-4" />
              <span>👁️ View Live Logo &amp; Mockups</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Studio Area: Live Preview & Realistic Mockups (Visible on top on mobile, right side on desktop) */}
      <div
        ref={previewSectionRef}
        id="logo-preview-section"
        className="flex-1 flex-col md:h-full md:overflow-y-auto flex order-1 md:order-2 w-full touch-pan-y"
      >
        {/* Mockup Mode Navigation Toolbar */}
        <div
          className={`px-3 sm:px-6 py-2 sm:py-2.5 border-b flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 shrink-0 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#080b14] border-slate-900'
          }`}
        >
          {/* Mode Switcher with Left/Right Slide Buttons */}
          <div className="flex items-center gap-1.5 min-w-0 max-w-full">
            <button
              type="button"
              onClick={handleSlideToolbarLeft}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
              title="Slide options left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={mockupToolbarRef}
              className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5 scroll-smooth touch-pan-x select-none flex-1 max-w-full"
            >
              {MOCKUP_MODES.map((m, idx) => {
                const IconComponent = m.icon;
                const isSelected = mockupMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      setMockupMode(m.id);
                      if (soundEffects) playUiSound('click');
                    }}
                    className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400 font-black scale-102'
                        : isLight
                        ? 'text-slate-700 hover:bg-slate-100 bg-white border border-slate-200'
                        : 'text-slate-300 hover:bg-slate-800 bg-slate-900/60 border border-slate-800'
                    }`}
                  >
                    <IconComponent className="w-4 h-4 shrink-0" />
                    <span>{m.label}</span>
                    {m.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider ${
                          isSelected
                            ? 'bg-black text-amber-300'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        }`}
                      >
                        {m.badge}
                      </span>
                    )}
                    <span className="text-[10px] opacity-75 font-mono">({idx + 1}/{MOCKUP_MODES.length})</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSlideToolbarRight}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
              title="Slide options right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Export & Utility Actions — With Left/Right Slide Controls so user can slide PNG, SVG, Cutout, Copy, Save, Chat Kit */}
          <div className="flex items-center gap-1 shrink-0 max-w-full">
            <button
              type="button"
              onClick={handleSlideExportLeft}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
              title="Slide PNG, SVG options left"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div
              ref={exportToolbarRef}
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scroll-smooth touch-pan-x select-none flex-1 max-w-full"
            >
              {/* Download Transparent PNG (No Background) button */}
              <button
                onClick={() => handleDownloadPng(true)}
                disabled={!currentLogo}
                className="px-2.5 py-1.5 rounded-lg border border-amber-500/60 bg-amber-500/20 hover:bg-amber-500/30 text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 shadow-xs whitespace-nowrap shrink-0"
                title="Download PNG with 100% Transparent Background (Only Main Subject)"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>PNG (No Background)</span>
              </button>

              <button
                onClick={() => handleDownloadPng(false)}
                disabled={!currentLogo}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                title="Download High-Res PNG"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>

              <button
                onClick={handleDownloadSvg}
                disabled={!currentLogo}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                title="Download Scalable SVG Vector"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>SVG</span>
              </button>

              <button
                onClick={handleCopy}
                disabled={!currentLogo}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                title="Copy SVG to Clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>

              <button
                onClick={handleAddToGallery}
                disabled={!currentLogo}
                className="px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                title="Save to Visual Gallery"
              >
                {savedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Layers className="w-3.5 h-3.5" />}
                <span>{savedSuccess ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={handleSendToChat}
                disabled={!currentLogo}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                title="Send to Multimodal Chat for Brand Guide"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Chat Kit</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSlideExportRight}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
              title="Slide PNG, SVG options right"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mockup Canvas Main View (Slide or Swipe between options) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-8 flex flex-col items-center justify-start md:justify-center relative select-none touch-pan-y overscroll-contain"
        >
          {/* Main Slide Carousel Wrapper */}
          <div className="w-full transition-all duration-300 flex items-center justify-center gap-2 sm:gap-4 my-2 md:my-auto px-1 sm:px-3 max-w-4xl">
            {/* Left Carousel Slide Button — Sits beside card, NEVER overlaps */}
            <button
              type="button"
              onClick={handleSlidePrevMockup}
              className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-900/95 hover:bg-amber-500 hover:text-slate-950 border border-slate-700/80 shadow-2xl flex items-center justify-center text-white transition-all cursor-pointer hover:scale-110 active:scale-95 z-10"
              title="Slide to Previous Option (or swipe right)"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Mockup Card Container */}
            <div className="flex-1 min-w-0 flex items-center justify-center transition-all duration-300 max-w-2xl">
              {(mockupMode === 'studio' || (mockupMode as string) === 'canvas') && (
                <div className="flex flex-col items-center justify-center max-w-2xl w-full">
                  <div
                    className={`relative rounded-3xl p-6 sm:p-10 shadow-2xl transition-all border w-full ${
                      layoutForm === 'horizontal' ? 'aspect-[16/7]' : 'aspect-square'
                    } flex items-center justify-center overflow-hidden ${
                      backgroundMode === 'white'
                        ? 'bg-white border-slate-200'
                        : backgroundMode === 'transparent'
                        ? 'bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] [background-size:16px_16px] bg-slate-950 border-slate-800'
                        : 'bg-[#080d1a] border-slate-800/80 shadow-black/80'
                    }`}
                  >
                    {currentLogo ? (
                      <img
                        src={currentLogo.url}
                        alt={currentLogo.brandName}
                        className="max-h-full max-w-full object-contain filter drop-shadow-xl select-none"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500 gap-3">
                        <Shapes className="w-16 h-16 animate-pulse text-amber-500/50" />
                        <p className="text-xs font-semibold">Ready to customize and generate</p>
                      </div>
                    )}

                    {/* Status Badge — Top right pill so it NEVER overlaps logo graphic */}
                    <div className="absolute top-3 right-3 text-[10px] font-mono tracking-widest text-slate-400 uppercase flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 border border-slate-800/80 backdrop-blur-xs">
                      {useUploadedPhoto ? (
                        <>
                          <Scissors className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">ISOLATED PHOTO (NO BG)</span>
                        </>
                      ) : (
                        <span>{currentLogo?.layoutForm || 'STUDIO CANVAS'}</span>
                      )}
                    </div>
                  </div>

                {/* Logo Meta Details */}
                {currentLogo && (
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400 text-center">
                    <span className="font-bold text-slate-200">{currentLogo.brandName}</span>
                    <span>·</span>
                    <span className="capitalize">{currentLogo.layoutForm || 'stacked'}</span>
                    <span>·</span>
                    <span>{fontFamily}</span>
                    <span>·</span>
                    <span className="text-emerald-400 font-mono text-[11px]">
                      {backgroundMode === 'transparent' ? 'Isolated Transparent (No Background)' : 'High Resolution'}
                    </span>
                  </div>
                )}
              </div>
            )}

          {/* 2. Business Card Mockup (Clean, without hardcoded contact info) */}
          {mockupMode === 'business-card' && (
            <div className="flex flex-col items-center justify-center max-w-2xl w-full">
              <div className="w-full aspect-[1.75/1] rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-black p-8 sm:p-12 shadow-2xl border border-slate-800 relative overflow-hidden flex flex-col justify-between">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.08),transparent_70%)] pointer-events-none" />

                <div className="flex items-start justify-between relative z-10">
                  <div className="w-24 h-24 sm:w-28 sm:h-28">
                    {currentLogo && (
                      <img
                        src={currentLogo.url}
                        alt="Logo Mark"
                        className="w-full h-full object-contain filter drop-shadow-lg"
                      />
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400/80 block">
                      BRAND CREST
                    </span>
                    <p className="text-xs font-bold text-slate-300 uppercase">
                      {currentLogo?.brandName || brandName || 'BRAND'}
                    </p>
                  </div>
                </div>

                <div className="flex items-end justify-between relative z-10 pt-6">
                  <div>
                    <h3 className="text-lg sm:text-2xl font-black tracking-tight text-white">
                      {currentUser.name || 'Brand Creator'}
                    </h3>
                    <p className="text-xs text-amber-400 font-semibold tracking-wide">
                      Founder &amp; Owner · {currentLogo?.brandName || brandName || 'Brand'}
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-slate-400 font-mono space-y-0.5">
                    <p className="text-slate-300 font-bold">{currentUser.name || 'Brand Creator'}</p>
                    <p>www.{(currentLogo?.brandName || brandName || 'brand').toLowerCase().replace(/\s+/g, '')}.com</p>
                    <p className="text-amber-400/90 font-sans text-[10px] font-semibold">Verified Brand Mark</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4 text-center">
                Executive matte black foil business card mockup with embossed brand icon
              </p>
            </div>
          )}

          {/* 3. Mobile App Icon Mockup */}
          {mockupMode === 'app-icon' && (
            <div className="flex flex-col items-center justify-center max-w-md w-full">
              <div className="w-full aspect-[9/16] max-w-[320px] rounded-[42px] bg-slate-950 p-6 border-4 border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 pt-1 font-semibold">
                  <span>9:41</span>
                  <div className="w-16 h-3 bg-black rounded-full" />
                  <span>5G 100%</span>
                </div>

                <div className="flex flex-col items-center justify-center my-auto">
                  <div className="w-28 h-28 rounded-3xl p-3 bg-gradient-to-tr from-slate-900 via-slate-950 to-slate-900 border border-slate-700/80 shadow-2xl shadow-amber-500/10 flex items-center justify-center relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/15 to-transparent pointer-events-none" />
                    {currentLogo && (
                      <img
                        src={currentLogo.url}
                        alt="App Icon"
                        className="w-full h-full object-contain filter drop-shadow-md"
                      />
                    )}
                  </div>
                  <span className="text-xs font-bold text-white mt-2.5 tracking-wide">
                    {currentLogo?.brandName || brandName || 'BRAND'}
                  </span>
                  <span className="text-[10px] text-slate-400">Version 2.6.0</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-around mb-2">
                  <div className="w-8 h-8 rounded-xl bg-white/10" />
                  <div className="w-8 h-8 rounded-xl bg-amber-500/30 border border-amber-400/40" />
                  <div className="w-8 h-8 rounded-xl bg-white/10" />
                  <div className="w-8 h-8 rounded-xl bg-white/10" />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4 text-center">
                iOS &amp; Android homescreen icon presentation mockup
              </p>
            </div>
          )}

          {/* 4. Merchandise Mockup */}
          {mockupMode === 'merchandise' && (
            <div className="flex flex-col items-center justify-center max-w-md w-full">
              <div className="w-full aspect-square rounded-3xl bg-gradient-to-tr from-[#0e111a] via-[#161a26] to-[#0c0e17] p-8 border border-slate-800 shadow-2xl relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.03),transparent_70%)] pointer-events-none" />

                <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-black/30 border border-white/5 backdrop-blur-xs max-w-[220px] w-full text-center">
                  <div className="w-28 h-28">
                    {currentLogo && (
                      <img
                        src={currentLogo.url}
                        alt="Merch Logo"
                        className="w-full h-full object-contain filter drop-shadow-xl"
                      />
                    )}
                  </div>
                  {layoutForm !== 'horizontal' && (
                    <span className="text-xs font-black text-white mt-2 tracking-widest uppercase">
                      {currentLogo?.brandName || brandName || 'BRAND'}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4 text-center">
                Premium dark crewneck / apparel merchandise chest print mockup
              </p>
            </div>
            )}
          </div>

          {/* Right Carousel Slide Button — Sits beside card, NEVER overlaps */}
          <button
            type="button"
            onClick={handleSlideNextMockup}
            className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-900/95 hover:bg-amber-500 hover:text-slate-950 border border-slate-700/80 shadow-2xl flex items-center justify-center text-white transition-all cursor-pointer hover:scale-110 active:scale-95 z-10"
            title="Slide to Next Option (or swipe left)"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

          {/* Carousel Slide Indicators Bar with Active Label */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 mt-4 z-10">
            <button
              type="button"
              onClick={handleSlidePrevMockup}
              className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-xs text-slate-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Slide Prev</span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-slate-900/95 border border-slate-800 shadow-md">
              {MOCKUP_MODES.map((m, idx) => {
                const isActive = mockupMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMockupMode(m.id);
                      if (soundEffects) playUiSound('click');
                    }}
                    className={`h-4 rounded-full transition-all cursor-pointer flex items-center justify-center gap-1 px-1.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 px-2.5 shadow-xs shadow-amber-400/50'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 w-4'
                    }`}
                    title={`Slide to Option ${idx + 1}: ${m.label}`}
                  >
                    {isActive ? (
                      <span className="whitespace-nowrap flex items-center gap-1">
                        <span>{idx + 1}.</span>
                        <span>{m.label}</span>
                      </span>
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSlideNextMockup}
              className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-xs text-slate-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span className="hidden sm:inline">Slide Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile Slide Down Quick Action Button (Allows phone users to effortlessly slide down to Edit Logo) */}
        <div className="md:hidden flex flex-col items-center justify-center p-3 w-full bg-slate-900/60 border-t border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => {
              editorSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              setMobileActiveTab('editor');
              if (soundEffects) playUiSound('click');
            }}
            className="w-full max-w-xs py-3 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>⬇️ Slide Down to Edit Logo (Shapes, Colors, Fonts)</span>
          </button>
          <span className="text-[10px] text-slate-400 mt-1">Scroll or slide down to customize your brand logo</span>
        </div>

        {/* Bottom Drawer: Recent Generated Logos Library */}
        {savedLogos.length > 0 && (
          <div
            className={`border-t p-3 sm:p-4 shrink-0 overflow-hidden ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#090c16] border-slate-900'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Recent Logo Creations ({savedLogos.length})</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 hidden sm:inline">Slide or click to load</span>
                <button
                  type="button"
                  onClick={handleSlideRecentLeft}
                  className="p-1 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Slide recent creations left"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleSlideRecentRight}
                  className="p-1 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Slide recent creations right"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div
              ref={recentLogosRef}
              className="flex items-center gap-2.5 overflow-x-auto pb-1 scroll-smooth"
            >
              {savedLogos.map((lg) => {
                const isActive = currentLogo?.id === lg.id;
                return (
                  <button
                    key={lg.id}
                    onClick={() => {
                      setCurrentLogo(lg);
                      setBrandName(lg.brandName);
                      setTagline(lg.tagline || '');
                      setPrompt(lg.prompt);
                      setStyle(lg.style);
                      setPalette(lg.palette);
                      if (lg.layoutForm) setLayoutForm(lg.layoutForm);
                      if (lg.fontFamily) setFontFamily(lg.fontFamily);
                      if (lg.emblemShape) setEmblemShape(lg.emblemShape);
                      if (lg.photoUrl) {
                        setUploadedPhotoIsolated(lg.photoUrl);
                        setUseUploadedPhoto(true);
                      }
                      if (soundEffects) playUiSound('click');
                    }}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl p-1.5 border shrink-0 transition-all cursor-pointer relative overflow-hidden group ${
                      isActive
                        ? 'border-amber-500 ring-2 ring-amber-500/40 bg-amber-500/10'
                        : isLight
                        ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
                    }`}
                  >
                    <img
                      src={lg.url}
                      alt={lg.brandName}
                      className="w-full h-full object-contain filter drop-shadow-xs"
                    />
                    <div className="absolute inset-x-0 bottom-0 py-0.5 bg-black/70 text-[9px] font-bold text-white text-center truncate">
                      {lg.brandName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4 Forms Variations Modal */}
      {variationsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Grid className="w-5 h-5 text-amber-400" />
                  <span>Choose Your Preferred Logo Form</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Here are 4 distinct layout forms for &quot;{brandName}&quot;. Select any form to apply it to your studio!
                </p>
              </div>
              <button
                onClick={() => setVariationsModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-xs font-bold text-slate-300 hover:text-white"
              >
                Close
              </button>
            </div>

            {/* Grid of 4 Forms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 overflow-y-auto my-auto">
              {formVariations.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/80 transition-all flex flex-col items-center justify-between gap-3 group"
                >
                  <div className="w-full aspect-[4/3] rounded-xl bg-slate-950 border border-slate-800/80 p-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={v.url}
                      alt={v.brandName}
                      className="max-h-full max-w-full object-contain filter drop-shadow-md"
                    />
                  </div>
                  <div className="w-full flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white capitalize block">
                        {v.layoutForm?.replace('-', ' ')} Form
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {v.layoutForm === 'horizontal'
                          ? 'Header / Wide format'
                          : v.layoutForm === 'badge-crest'
                          ? 'Circular seal'
                          : v.layoutForm === 'emblem-only'
                          ? 'App icon format'
                          : 'Standard stacked'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setLayoutForm(v.layoutForm || 'stacked');
                        setCurrentLogo(v);
                        setVariationsModalOpen(false);
                        if (soundEffects) playUiSound('click');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Use This Form
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
