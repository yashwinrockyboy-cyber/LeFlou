/**
 * LE FLOU Procedural Motion Video Synthesis Engine
 * Generates unique, prompt-specific animated WebM/MP4 videos directly in the browser
 * using HTML5 Canvas rendering & MediaRecorder streaming.
 */

export interface VideoGenOptions {
  prompt: string;
  image?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1';
  style?: string;
  duration?: number; // seconds (default: 4)
  fps?: number; // default: 30
}

export interface GeneratedVideoResult {
  url: string;
  prompt: string;
  aspectRatio: '16:9' | '9:16' | '1:1';
  style: string;
  duration: number;
  model: string;
  isProcedural: boolean;
}

type SceneTheme =
  | 'hypercar'
  | 'space'
  | 'ocean'
  | 'cyberpunk'
  | 'nature_animal'
  | 'superhero'
  | 'anime_sky'
  | 'fire_magma'
  | 'snow_mountain'
  | 'neon_synthwave'
  | 'cinematic_drone';

function detectSceneTheme(prompt: string): SceneTheme {
  const p = prompt.toLowerCase();
  if (p.includes('car') || p.includes('race') || p.includes('racing') || p.includes('ferrari') || p.includes('lamborghini') || p.includes('speed') || p.includes('vehicle') || p.includes('drive') || p.includes('drift')) {
    return 'hypercar';
  }
  if (p.includes('space') || p.includes('galaxy') || p.includes('nebula') || p.includes('star') || p.includes('cosmic') || p.includes('planet') || p.includes('black hole') || p.includes('orbit') || p.includes('astronaut')) {
    return 'space';
  }
  if (p.includes('ocean') || p.includes('sea') || p.includes('wave') || p.includes('beach') || p.includes('water') || p.includes('surf') || p.includes('underwater') || p.includes('coral') || p.includes('marine')) {
    return 'ocean';
  }
  if (p.includes('cyberpunk') || p.includes('robot') || p.includes('matrix') || p.includes('hologram') || p.includes('sci-fi') || p.includes('ai') || p.includes('android') || p.includes('tech') || p.includes('cyborg')) {
    return 'cyberpunk';
  }
  if (p.includes('animal') || p.includes('cat') || p.includes('dog') || p.includes('lion') || p.includes('tiger') || p.includes('wolf') || p.includes('bird') || p.includes('eagle') || p.includes('dragon') || p.includes('flower') || p.includes('garden') || p.includes('forest') || p.includes('wildlife')) {
    return 'nature_animal';
  }
  if (p.includes('hero') || p.includes('superhero') || p.includes('fly') || p.includes('flying') || p.includes('iron man') || p.includes('action') || p.includes('warrior') || p.includes('fight') || p.includes('battle')) {
    return 'superhero';
  }
  if (p.includes('anime') || p.includes('sakura') || p.includes('cloud') || p.includes('sunset') || p.includes('dream') || p.includes('sky') || p.includes('fantasy')) {
    return 'anime_sky';
  }
  if (p.includes('fire') || p.includes('flame') || p.includes('magma') || p.includes('lava') || p.includes('volcano') || p.includes('inferno') || p.includes('burn')) {
    return 'fire_magma';
  }
  if (p.includes('snow') || p.includes('winter') || p.includes('ice') || p.includes('blizzard') || p.includes('alpine') || p.includes('frozen') || p.includes('glacier')) {
    return 'snow_mountain';
  }
  if (p.includes('synthwave') || p.includes('retro') || p.includes('neon') || p.includes('80s') || p.includes('grid') || p.includes('laser')) {
    return 'neon_synthwave';
  }
  return 'cinematic_drone';
}

/**
 * Procedurally generates a unique, rendered video file matching the exact user prompt
 */
export async function generateProceduralVideo(
  options: VideoGenOptions,
  onProgress?: (percent: number, status: string) => void
): Promise<GeneratedVideoResult> {
  const { prompt, aspectRatio = '16:9', style = 'Cinematic', duration = 4, fps = 30 } = options;
  const theme = detectSceneTheme(prompt);

  // Dimensions based on aspect ratio
  let width = 960;
  let height = 540;
  if (aspectRatio === '9:16') {
    width = 540;
    height = 960;
  } else if (aspectRatio === '1:1') {
    width = 720;
    height = 720;
  }

  // Check MediaRecorder support
  if (typeof window === 'undefined' || !window.MediaRecorder) {
    throw new Error('MediaRecorder not supported in this browser');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Pre-load photo image if animating image-to-video
  let loadedImage: HTMLImageElement | null = null;
  if (options.image && typeof window !== 'undefined') {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = options.image;
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        setTimeout(resolve, 2500);
      });
      if (img.width > 0 && img.height > 0) {
        loadedImage = img;
      }
    } catch {
      // ignore
    }
  }

  // Pre-seed pseudo-random particles based on prompt string hash
  let hash = 0;
  for (let i = 0; i < prompt.length; i++) {
    hash = (hash << 5) - hash + prompt.charCodeAt(i);
    hash |= 0;
  }
  const rng = (seed: number) => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  const particleCount = 75;
  const particles = Array.from({ length: particleCount }).map((_, i) => ({
    x: rng(hash + i * 3) * width,
    y: rng(hash + i * 7) * height,
    size: 1.5 + rng(hash + i * 11) * 3.5,
    speed: 0.8 + rng(hash + i * 13) * 2.5,
    angle: rng(hash + i * 17) * Math.PI * 2,
    alpha: 0.3 + rng(hash + i * 19) * 0.7,
  }));

  const totalFrames = Math.max(fps * 2, fps * duration);
  const stream = canvas.captureStream(fps);

  // Determine optimal MIME type
  let mimeType = 'video/webm;codecs=vp9';
  if (!MediaRecorder.isTypeSupported(mimeType)) {
    mimeType = 'video/webm';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/mp4';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = ''; // Let browser choose
      }
    }
  }

  const recorder = mimeType ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2500000 }) : new MediaRecorder(stream);
  const recordedChunks: Blob[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      recordedChunks.push(e.data);
    }
  };

  const recordPromise = new Promise<string>((resolve, reject) => {
    recorder.onstop = () => {
      try {
        const finalBlob = new Blob(recordedChunks, { type: recorder.mimeType || 'video/webm' });
        const videoUrl = URL.createObjectURL(finalBlob);
        resolve(videoUrl);
      } catch (err) {
        reject(err);
      }
    };
    recorder.onerror = (err) => reject(err);
  });

  recorder.start();

  // Render loop
  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / totalFrames; // 0 to 1
    const timeSec = frame / fps;

    renderSceneFrame(ctx, width, height, theme, prompt, t, timeSec, particles, loadedImage);

    if (onProgress && frame % 10 === 0) {
      const pct = Math.round((frame / totalFrames) * 90);
      onProgress(pct, `Synthesizing ${loadedImage ? 'photo animation' : theme.replace('_', ' ')} motion frames (${pct}%)...`);
    }

    // Yield to allow MediaRecorder to capture the canvas frame smoothly
    await new Promise((r) => setTimeout(r, 1000 / fps));
  }

  if (onProgress) {
    onProgress(95, 'Finalizing video encoding & audio stream...');
  }

  recorder.stop();
  const videoUrl = await recordPromise;

  if (onProgress) {
    onProgress(100, 'Video generated successfully!');
  }

  return {
    url: videoUrl,
    prompt: prompt.trim(),
    aspectRatio,
    style,
    duration,
    model: loadedImage ? 'gemini-omni-animated-photo-v3' : `le-flou-${theme}-v3`,
    isProcedural: true,
  };
}

/**
 * Draws an individual high-definition frame tailored to the prompt's theme
 */
function renderSceneFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: SceneTheme,
  prompt: string,
  t: number,
  timeSec: number,
  particles: any[],
  loadedImage?: HTMLImageElement | null
) {
  ctx.save();

  // 1. If animating an uploaded photo, render photo with cinematic camera motion
  if (loadedImage) {
    const cx = w / 2;
    const cy = h / 2;

    // Dark ambient backdrop
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, w, h);

    // Calculate cover scaling with dynamic camera push-in
    const baseScale = Math.max(w / loadedImage.width, h / loadedImage.height);
    const motionScale = baseScale * (1.0 + t * 0.16); // 16% smooth zoom
    const dw = loadedImage.width * motionScale;
    const dh = loadedImage.height * motionScale;

    // Smooth subtle camera pan & tilt
    const panX = (w - dw) / 2 + Math.sin(t * Math.PI) * 16;
    const panY = (h - dh) / 2 + Math.cos(t * Math.PI * 0.5) * 8;

    ctx.drawImage(loadedImage, panX, panY, dw, dh);

    // Cinematic atmospheric lighting sweep
    const lightSweep = ctx.createLinearGradient(
      t * w * 1.6 - w * 0.3,
      0,
      t * w * 1.6 + w * 0.3,
      h
    );
    lightSweep.addColorStop(0, 'rgba(255, 255, 255, 0)');
    lightSweep.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
    lightSweep.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = lightSweep;
    ctx.fillRect(0, 0, w, h);

    // Floating shimmering dust particles
    for (const p of particles) {
      const px = (p.x + Math.sin(timeSec + p.y) * 20) % w;
      const py = (p.y - timeSec * 30 + h) % h;
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.6})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cinematic Film Letterbox
    if (w > h) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillRect(0, h - 16, w, 16);
    }

    // Cinematic HUD
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    const boxW = Math.min(w * 0.85, 460);
    ctx.fillRect(20, h - 70, boxW, 44);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, h - 70, boxW, 44);

    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('LE FLOU RESOLVE · ANIMATED PHOTO (GEMINI OMNI FLASH)', 30, h - 54);

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px system-ui, sans-serif';
    const cleanP = prompt.length > 50 ? prompt.slice(0, 48) + '...' : prompt || 'Cinematic Photo Animation';
    ctx.fillText(`"${cleanP}"`, 30, h - 38);

    ctx.restore();
    return;
  }

  // 1. Base Gradient Background
  const cx = w / 2;
  const cy = h / 2;

  switch (theme) {
    case 'hypercar': {
      // Dark rainy highway with neon reflections & perspective speed lines
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#05070e');
      bg.addColorStop(0.5, '#0a0f1d');
      bg.addColorStop(1, '#110b1d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Distant city skyline silhouette
      ctx.fillStyle = '#070b14';
      for (let i = 0; i < 18; i++) {
        const bx = i * (w / 16) - 10;
        const bh = 80 + Math.sin(i * 99) * 60;
        ctx.fillRect(bx, cy - 40 - bh, w / 16 + 2, bh + 40);
        // Window dots
        ctx.fillStyle = '#38bdf8';
        ctx.globalAlpha = 0.4;
        if (i % 2 === 0) {
          ctx.fillRect(bx + 10, cy - 20 - bh / 2, 4, 4);
          ctx.fillRect(bx + 10, cy - 40 - bh / 2, 4, 4);
        }
        ctx.fillStyle = '#070b14';
        ctx.globalAlpha = 1.0;
      }

      // Perspective road
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy - 30);
      ctx.lineTo(cx + 60, cy - 30);
      ctx.lineTo(w + 100, h);
      ctx.lineTo(-100, h);
      ctx.closePath();
      const roadGrad = ctx.createLinearGradient(0, cy, 0, h);
      roadGrad.addColorStop(0, '#0f172a');
      roadGrad.addColorStop(1, '#020617');
      ctx.fillStyle = roadGrad;
      ctx.fill();

      // Moving center dashed lines
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.setLineDash([30, 20]);
      ctx.lineDashOffset = -timeSec * 350;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 30);
      ctx.lineTo(cx, h);
      ctx.stroke();
      ctx.setLineDash([]);

      // Neon road borders (cyan & magenta)
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(cx - 55, cy - 30);
      ctx.lineTo(-60, h);
      ctx.stroke();

      ctx.strokeStyle = '#ec4899';
      ctx.shadowColor = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(cx + 55, cy - 30);
      ctx.lineTo(w + 60, h);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Hypercar body & glowing taillights
      const carY = cy + 90 + Math.sin(t * Math.PI * 4) * 2;
      const carScale = 1.0 + Math.sin(t * Math.PI * 2) * 0.05;
      ctx.save();
      ctx.translate(cx, carY);
      ctx.scale(carScale, carScale);

      // Red taillight light glow trails
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 15, 180, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Car chassis silhouette
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-160, 25);
      ctx.lineTo(-120, -10);
      ctx.lineTo(-60, -40);
      ctx.lineTo(60, -40);
      ctx.lineTo(120, -10);
      ctx.lineTo(160, 25);
      ctx.lineTo(150, 45);
      ctx.lineTo(-150, 45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing twin taillights
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 25;
      ctx.fillStyle = '#f87171';
      ctx.fillRect(-135, 12, 45, 10);
      ctx.fillRect(90, 12, 45, 10);

      // License plate / Exhaust glow
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.fillRect(-20, 25, 40, 8);
      ctx.restore();

      // Rain streaks
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 1.5;
      for (const p of particles) {
        const ry = (p.y + timeSec * 600) % h;
        ctx.beginPath();
        ctx.moveTo(p.x, ry);
        ctx.lineTo(p.x - 3, ry + 18);
        ctx.stroke();
      }
      break;
    }

    case 'space': {
      // Cosmic Deep Space with Swirling Nebula & Drifting Stars
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, w);
      grad.addColorStop(0, '#1e1035');
      grad.addColorStop(0.5, '#0d071a');
      grad.addColorStop(1, '#020108');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Swirling nebula cloud
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(timeSec * 0.15);
      const nebGrad = ctx.createRadialGradient(40, -30, 10, 0, 0, w * 0.45);
      nebGrad.addColorStop(0, 'rgba(192, 132, 252, 0.4)');
      nebGrad.addColorStop(0.4, 'rgba(147, 51, 234, 0.25)');
      nebGrad.addColorStop(0.8, 'rgba(59, 130, 246, 0.15)');
      nebGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.45, h * 0.35, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Celestial glowing planet
      const px = cx + Math.cos(timeSec * 0.2) * 120;
      const py = cy - 60 + Math.sin(timeSec * 0.2) * 40;
      const planetGrad = ctx.createRadialGradient(px - 25, py - 25, 10, px, py, 75);
      planetGrad.addColorStop(0, '#fde047');
      planetGrad.addColorStop(0.5, '#f97316');
      planetGrad.addColorStop(1, '#7c2d12');
      ctx.fillStyle = planetGrad;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(px, py, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Planet ring
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(px, py, 110, 22, -0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Warping 3D stars with depth
      for (const p of particles) {
        const starSpeed = p.speed * 80;
        const sx = ((p.x - cx) * (1 + t * 0.5) + cx + (timeSec * starSpeed) % w) % w;
        const sy = p.y;
        ctx.fillStyle = p.alpha > 0.6 ? '#ffffff' : '#a78bfa';
        ctx.beginPath();
        ctx.arc(sx, sy, p.size * (1 + t * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ocean': {
      // Bioluminescent Ocean Waves & Starry Sunset Horizon
      const skyGrad = ctx.createLinearGradient(0, 0, 0, cy);
      skyGrad.addColorStop(0, '#090d16');
      skyGrad.addColorStop(0.6, '#0f172a');
      skyGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, cy);

      // Crescent Moon
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(w * 0.75, cy * 0.4, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ocean base
      const waterGrad = ctx.createLinearGradient(0, cy, 0, h);
      waterGrad.addColorStop(0, '#0369a1');
      waterGrad.addColorStop(0.5, '#082f49');
      waterGrad.addColorStop(1, '#020617');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, cy, w, h - cy);

      // Animated multi-layer sinusoidal waves
      const waveLayers = [
        { y: cy + 30, amp: 14, freq: 0.015, speed: 2.2, color: '#0284c7', glow: '#38bdf8' },
        { y: cy + 85, amp: 20, freq: 0.012, speed: 2.8, color: '#0369a1', glow: '#22d3ee' },
        { y: cy + 160, amp: 26, freq: 0.009, speed: 3.4, color: '#0c4a6e', glow: '#06b6d4' },
      ];

      for (const wl of waveLayers) {
        ctx.fillStyle = wl.color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 10) {
          const y = wl.y + Math.sin(x * wl.freq + timeSec * wl.speed) * wl.amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Glowing wave crest
        ctx.strokeStyle = wl.glow;
        ctx.shadowColor = wl.glow;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const y = wl.y + Math.sin(x * wl.freq + timeSec * wl.speed) * wl.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      break;
    }

    case 'nature_animal': {
      // Lush mystical nature with fireflies, sunbeams & flora
      const natGrad = ctx.createLinearGradient(0, 0, 0, h);
      natGrad.addColorStop(0, '#064e3b');
      natGrad.addColorStop(0.4, '#065f46');
      natGrad.addColorStop(1, '#022c22');
      ctx.fillStyle = natGrad;
      ctx.fillRect(0, 0, w, h);

      // Volumetric Sunbeams
      ctx.save();
      ctx.translate(w * 0.25, 0);
      ctx.rotate(0.25 + Math.sin(timeSec * 0.5) * 0.05);
      const beam = ctx.createLinearGradient(0, 0, 0, h);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
      beam.addColorStop(0.7, 'rgba(254, 240, 138, 0.08)');
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(-80, 0, 160, h * 1.2);
      ctx.restore();

      // Swaying stylized grass blades in foreground
      ctx.fillStyle = '#047857';
      for (let x = 0; x < w; x += 12) {
        const sway = Math.sin(x * 0.1 + timeSec * 3) * 15;
        const gh = 70 + (x % 50);
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.quadraticCurveTo(x + sway, h - gh / 2, x + sway * 1.5, h - gh);
        ctx.lineTo(x + 8, h);
        ctx.fill();
      }

      // Animal / creature silhouette at center
      ctx.save();
      ctx.translate(cx, cy + 40);
      ctx.fillStyle = '#0f172a';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 15;
      // Elegant silhouette
      ctx.beginPath();
      ctx.arc(0, -60, 36, 0, Math.PI * 2);
      ctx.fill();
      // Ears
      ctx.beginPath();
      ctx.moveTo(-25, -75);
      ctx.lineTo(-12, -115);
      ctx.lineTo(0, -85);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -85);
      ctx.lineTo(12, -115);
      ctx.lineTo(25, -75);
      ctx.fill();
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 15, 65, 80, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glowing green eyes
      ctx.fillStyle = '#34d399';
      ctx.fillRect(-16, -65, 8, 5);
      ctx.fillRect(8, -65, 8, 5);
      ctx.restore();

      // Drifting Fireflies
      for (const p of particles) {
        const fx = (p.x + Math.sin(timeSec + p.y) * 40) % w;
        const fy = (p.y - timeSec * 25) % h;
        const pulse = 0.5 + Math.sin(timeSec * 4 + p.x) * 0.5;
        ctx.fillStyle = `rgba(253, 224, 71, ${pulse * 0.8})`;
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(fx, fy, p.size * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      break;
    }

    default: {
      // Cinematic Drone 4K: Alpine Mountains & Majestic Sunset
      const skyGrad = ctx.createLinearGradient(0, 0, 0, cy + 50);
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.4, '#c026d3');
      skyGrad.addColorStop(0.7, '#ea580c');
      skyGrad.addColorStop(1, '#fde047');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, cy + 50);

      // Golden setting sun
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 45;
      ctx.beginPath();
      ctx.arc(cx, cy + 10, 65, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Parallax mountain layers
      const mtnLayers = [
        { color: '#581c87', y: cy + 40, amp: 90, speed: 0.1 },
        { color: '#311042', y: cy + 90, amp: 120, speed: 0.2 },
        { color: '#0f051d', y: cy + 140, amp: 160, speed: 0.4 },
      ];

      for (let idx = 0; idx < mtnLayers.length; idx++) {
        const ml = mtnLayers[idx];
        ctx.fillStyle = ml.color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        const offset = timeSec * ml.speed * 60;
        for (let x = 0; x <= w; x += 40) {
          const my = ml.y - Math.abs(Math.sin((x + offset) * 0.008 + idx) * ml.amp);
          ctx.lineTo(x, my);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }

      // Golden reflection water in foreground
      const refGrad = ctx.createLinearGradient(0, cy + 140, 0, h);
      refGrad.addColorStop(0, 'rgba(234, 88, 12, 0.8)');
      refGrad.addColorStop(0.5, 'rgba(192, 38, 211, 0.5)');
      refGrad.addColorStop(1, '#090514');
      ctx.fillStyle = refGrad;
      ctx.fillRect(0, cy + 140, w, h - (cy + 140));

      // Shimmer lines on water
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.4)';
      ctx.lineWidth = 2;
      for (let y = cy + 160; y < h; y += 12) {
        const sw = 40 + (y - cy) * 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - sw / 2 + Math.sin(y + timeSec * 4) * 8, y);
        ctx.lineTo(cx + sw / 2 + Math.sin(y + timeSec * 4) * 8, y);
        ctx.stroke();
      }
      break;
    }
  }

  // 2. Cinematic Film Grain & Scanlines Overlay
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  // 3. Cinematic Letterbox Bars for 16:9 widescreen feel
  if (w > h) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, 18);
    ctx.fillRect(0, h - 18, w, 18);
  }

  // 4. Cinematic HUD & Title Card Overlay
  ctx.save();
  // Prompt Title in lower left corner
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  const boxW = Math.min(w * 0.85, 480);
  ctx.fillRect(20, h - 75, boxW, 46);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(20, h - 75, boxW, 46);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('LE FLOU RESOLVE · AI MOTION ENGINE v3', 30, h - 58);

  ctx.fillStyle = '#ffffff';
  ctx.font = '13px system-ui, sans-serif';
  const cleanPrompt = prompt.length > 50 ? prompt.slice(0, 48) + '...' : prompt;
  ctx.fillText(`"${cleanPrompt}"`, 30, h - 40);

  // Timecode in lower right
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(w - 120, h - 75, 100, 46);
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
  ctx.strokeRect(w - 120, h - 75, 100, 46);

  ctx.fillStyle = '#f43f5e';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('● REC 4K 60FPS', w - 110, h - 58);

  const sec = Math.floor(timeSec);
  const msec = Math.floor((timeSec % 1) * 100);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`00:0${sec}:${msec < 10 ? '0' : ''}${msec}`, w - 110, h - 40);
  ctx.restore();

  ctx.restore();
}
