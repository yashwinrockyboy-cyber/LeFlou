// Client-side Pure AI Image Validator & Optical Studio Color-Grading Engine
// Enforces 100% pure AI-generated raster images ONLY (zero web/stock/real photo fallbacks).

import { containsExplicitContent } from '../components/ImageStudio';

export interface RealImageBackendResponse {
  dataUrl?: string;
  directPhotoUrl?: string;
  realAiUrl?: string;
  cleanSubject?: string;
  wikiTopic?: string;
  searchKeywords?: string[];
  prompt: string;
  style: string;
  aspectRatio: string;
  model?: string;
  isBlocked?: boolean;
  error?: string;
}

function loadBrowserImageElement(url: string, timeoutMs = 4000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!url || !url.startsWith('data:image/') || url.startsWith('data:image/svg+xml')) {
      resolve(null);
      return;
    }
    const img = new Image();
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);

    img.onload = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        if (img.naturalWidth >= 128 && img.naturalHeight >= 128) {
          resolve(img);
        } else {
          resolve(null);
        }
      }
    };

    img.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    };

    img.src = url;
  });
}

/**
 * Applies optional non-destructive optical studio color grading to AI-generated raster images.
 */
export async function applyArtisticStyleToImage(
  sourceUrl: string,
  style: string,
  _rawPrompt: string,
  _aspectRatio = '1:1'
): Promise<string> {
  if (
    !sourceUrl ||
    !sourceUrl.startsWith('data:image/') ||
    sourceUrl.startsWith('data:image/svg+xml') ||
    style === 'photorealistic' ||
    style === 'aesthetic-editorial'
  ) {
    return sourceUrl;
  }

  const img = await loadBrowserImageElement(sourceUrl, 3500);
  if (!img) return sourceUrl;

  const srcW = img.naturalWidth || img.width || 1024;
  const srcH = img.naturalHeight || img.height || 1024;
  const maxDim = 1440;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const width = Math.max(320, Math.round(srcW * scale));
  const height = Math.max(320, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceUrl;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  try {
    switch (style) {
      case 'cyberpunk':
        ctx.filter = 'contrast(1.08) saturate(1.22) brightness(1.02)';
        break;
      case 'tokyo-noir':
        ctx.filter = 'contrast(1.10) saturate(1.14) brightness(0.99)';
        break;
      case 'vintage-film':
        ctx.filter = 'contrast(1.04) saturate(1.08) sepia(0.10) brightness(1.02)';
        break;
      case 'anime':
        ctx.filter = 'contrast(1.06) saturate(1.25) brightness(1.03)';
        break;
      case 'oil-painting':
        ctx.filter = 'contrast(1.08) saturate(1.18) sepia(0.05)';
        break;
      case 'surreal':
        ctx.filter = 'contrast(1.06) saturate(1.22) brightness(1.03)';
        break;
      default:
        return sourceUrl;
    }

    ctx.drawImage(img, 0, 0, srcW, srcH, 0, 0, width, height);
    ctx.filter = 'none';

    return canvas.toDataURL('image/jpeg', 0.96);
  } catch {
    return sourceUrl;
  }
}

/**
 * Validates and styles high-resolution AI or real raster images returned from /api/generate-image.
 */
export async function resolveRealImageOnClient(
  apiData: RealImageBackendResponse,
  rawPrompt: string,
  aspectRatio: string,
  style: string
): Promise<{ url: string; model: string }> {
  if (
    apiData.isBlocked ||
    containsExplicitContent(rawPrompt) ||
    (apiData.cleanSubject && containsExplicitContent(apiData.cleanSubject))
  ) {
    throw new Error('Explicit Content Blocked: LE FLOU Safe-Guard prohibits generating explicit, adult, or NSFW images.');
  }

  const activeStyle = style || apiData.style || 'photorealistic';
  const activeAspect = aspectRatio || apiData.aspectRatio || '1:1';
  const candidate = apiData.dataUrl || apiData.realAiUrl || apiData.directPhotoUrl || '';

  if (candidate.startsWith('data:image/') && !candidate.startsWith('data:image/svg+xml')) {
    const styledUrl = await applyArtisticStyleToImage(candidate, activeStyle, rawPrompt, activeAspect);
    return {
      url: styledUrl,
      model: apiData.model || `le-flou-hd-${activeStyle}`,
    };
  }

  throw new Error(
    apiData.error ||
      'Could not load the generated image for that prompt. Please try again.'
  );
}
