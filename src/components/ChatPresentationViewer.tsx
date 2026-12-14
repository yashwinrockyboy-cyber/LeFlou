import React, { useState } from 'react';
import { PresentationDeck, SlideItem } from '../types';
import {
  Presentation,
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Sparkles,
  ExternalLink,
  Volume2,
  VolumeX,
  Play,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import pptxgen from 'pptxgenjs';
import { speakText, stopSpeech } from '../utils/audio';

interface ChatPresentationViewerProps {
  deck: PresentationDeck;
  isLight?: boolean;
  onOpenPptMaker?: (topic?: string) => void;
}

export const ChatPresentationViewer: React.FC<ChatPresentationViewerProps> = ({
  deck,
  isLight = false,
  onOpenPptMaker,
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const slides = deck.slides || [];
  const currentSlide: SlideItem | undefined = slides[currentSlideIndex];

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
      stopSpeech();
      setIsSpeaking(false);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1);
      stopSpeech();
      setIsSpeaking(false);
    }
  };

  const handleSpeakCurrentSlide = () => {
    if (!currentSlide) return;
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = `${currentSlide.title}. ${currentSlide.subtitle || ''}. ${
      currentSlide.bullets ? currentSlide.bullets.join('. ') : ''
    } ${currentSlide.customSentences ? currentSlide.customSentences.join('. ') : ''}`;

    setIsSpeaking(true);
    speakText(
      textToSpeak,
      'Kore',
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
      true
    );
  };

  const handleExportPptx = async () => {
    try {
      setIsExporting(true);
      const pres = new pptxgen();
      pres.layout = 'LAYOUT_16x9';

      slides.forEach((slide, idx) => {
        const pptSlide = pres.addSlide();
        pptSlide.background = { color: '0d1117' };

        // Badge
        pptSlide.addText(slide.badge || `SLIDE ${idx + 1}`, {
          x: 0.8,
          y: 0.5,
          w: 8.4,
          h: 0.4,
          fontSize: 11,
          fontFace: 'Arial',
          color: '6366f1',
          bold: true,
        });

        // Title
        pptSlide.addText(slide.title, {
          x: 0.8,
          y: 0.9,
          w: 8.4,
          h: 1.0,
          fontSize: 24,
          fontFace: 'Arial',
          color: 'ffffff',
          bold: true,
        });

        // Subtitle / Hook
        if (slide.subtitle) {
          pptSlide.addText(slide.subtitle, {
            x: 0.8,
            y: 1.8,
            w: 8.4,
            h: 0.6,
            fontSize: 14,
            fontFace: 'Arial',
            color: '94a3b8',
            italic: true,
          });
        }

        // Bullets or split
        let contentY = slide.subtitle ? 2.5 : 2.0;
        if (slide.bullets && slide.bullets.length > 0) {
          const bulletItems = slide.bullets.map((b) => ({
            text: b.replace(/^-\s*/, ''),
            options: { fontSize: 13, color: 'e2e8f0', breakLine: true },
          }));
          pptSlide.addText(bulletItems as any, {
            x: 0.8,
            y: contentY,
            w: 8.4,
            h: 3.5,
            bullet: true,
            lineSpacing: 26,
          });
        } else if (slide.customSentences && slide.customSentences.length > 0) {
          const sentenceItems = slide.customSentences.map((s) => ({
            text: s,
            options: { fontSize: 14, color: 'e2e8f0', breakLine: true },
          }));
          pptSlide.addText(sentenceItems as any, {
            x: 0.8,
            y: contentY,
            w: 8.4,
            h: 3.5,
            lineSpacing: 28,
          });
        }
      });

      const cleanFileName = (deck.title || 'Presentation')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '_')
        .slice(0, 30);
      await pres.writeFile({ fileName: `${cleanFileName}.pptx` });
    } catch (err) {
      console.error('PPTX export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  if (!currentSlide || slides.length === 0) return null;

  return (
    <>
      <div
        className={`my-3 rounded-2xl border overflow-hidden shadow-xl transition-all ${
          isLight
            ? 'bg-slate-900 border-indigo-200 text-white shadow-indigo-500/10'
            : 'bg-[#0b0e17] border-indigo-500/30 text-white shadow-[0_8px_30px_rgba(79,70,229,0.2)]'
        }`}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-indigo-950/40 border-b border-indigo-500/20 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Presentation className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                <span>{deck.title || 'Interactive Presentation Deck'}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
                  {slides.length} Slides
                </span>
              </div>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleSpeakCurrentSlide}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer text-xs ${
                isSpeaking
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10'
              }`}
              title={isSpeaking ? 'Stop voice' : 'Listen to slide with voice'}
            >
              {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleExportPptx}
              disabled={isExporting}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer text-xs flex items-center gap-1"
              title="Download PowerPoint Presentation (.pptx)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px] font-medium">PPTX</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
              title="Present Fullscreen Slideshow"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            {onOpenPptMaker && (
              <button
                type="button"
                onClick={() => onOpenPptMaker(deck.topic || deck.title)}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] shadow-sm transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                title="Open in Full PPT Studio to customize slides, layouts & images"
              >
                <span>Edit in Studio</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Slide Stage / Canvas */}
        <div className="relative p-5 sm:p-7 min-h-[260px] sm:min-h-[300px] flex flex-col justify-between bg-gradient-to-br from-[#0e1222] via-[#090c15] to-[#121629]">
          {/* Slide Background Subtle Accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Slide Header */}
          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-md border border-indigo-500/20">
                {currentSlide.badge || `Slide ${currentSlideIndex + 1} / ${slides.length}`}
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {currentSlide.layout.toUpperCase()} LAYOUT
              </span>
            </div>

            <h3 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white leading-snug">
              {currentSlide.title}
            </h3>

            {currentSlide.subtitle && (
              <p className="text-xs sm:text-sm text-indigo-200/90 italic font-medium leading-relaxed">
                {currentSlide.subtitle}
              </p>
            )}
          </div>

          {/* Slide Body Content with Varied Sentence Structure Tags */}
          <div className="relative z-10 my-4 space-y-2.5 text-xs sm:text-sm text-slate-200">
            {/* Split layout */}
            {currentSlide.leftColumn && currentSlide.rightColumn ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-xs font-bold text-rose-300 mb-1.5">
                    {currentSlide.leftColumn.title}
                  </div>
                  <ul className="space-y-1 text-slate-300 text-xs">
                    {currentSlide.leftColumn.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-rose-400">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                  <div className="text-xs font-bold text-indigo-300 mb-1.5">
                    {currentSlide.rightColumn.title}
                  </div>
                  <ul className="space-y-1 text-slate-200 text-xs">
                    {currentSlide.rightColumn.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-indigo-400">✓</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : currentSlide.metrics && currentSlide.metrics.length > 0 ? (
              /* Metrics grid */
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                {currentSlide.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-center text-center"
                  >
                    <div className="text-xl sm:text-2xl font-black text-indigo-300 tracking-tight font-mono">
                      {m.value}
                    </div>
                    <div className="text-xs font-semibold text-white mt-0.5">{m.label}</div>
                    {m.subtext && <div className="text-[10px] text-slate-400 mt-0.5">{m.subtext}</div>}
                  </div>
                ))}
              </div>
            ) : currentSlide.bullets && currentSlide.bullets.length > 0 ? (
              /* Bullet points */
              <div className="space-y-2 pt-1">
                {currentSlide.bullets.map((bullet, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2 rounded-lg bg-white/[0.03] border border-white/5 hover:border-indigo-500/20 transition-colors"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                    <span className="leading-relaxed text-slate-200">
                      {bullet.replace(/^[-•*]\s*/, '')}
                    </span>
                  </div>
                ))}
              </div>
            ) : currentSlide.customSentences && currentSlide.customSentences.length > 0 ? (
              /* Varied sentence statements */
              <div className="space-y-2 pt-1">
                {currentSlide.customSentences.map((sentence, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white/[0.04] border border-white/5 text-slate-100 leading-relaxed flex items-start gap-2"
                  >
                    <span className="text-indigo-400 font-bold shrink-0">✦</span>
                    <span>{sentence}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Slide Footer / Progress Navigation Bar */}
          <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/10 text-xs">
            {/* Slide Dots Indicator */}
            <div className="flex items-center gap-1.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentSlideIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === currentSlideIndex
                      ? 'w-6 bg-indigo-400'
                      : 'w-1.5 bg-white/20 hover:bg-white/40'
                  }`}
                  title={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            {/* Prev / Next Controls */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-2">
                {currentSlideIndex + 1} / {slides.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentSlideIndex === 0}
                className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-white transition-colors cursor-pointer"
                title="Previous Slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={currentSlideIndex === slides.length - 1}
                className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-white transition-colors cursor-pointer"
                title="Next Slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Presentation Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-6 sm:p-12 animate-in fade-in duration-200 select-none">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/20 px-3 py-1 rounded-full">
                {deck.title}
              </span>
              <span className="text-xs text-slate-400">
                Slide {currentSlideIndex + 1} of {slides.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSpeakCurrentSlide}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Listen to Slide Voice"
              >
                {isSpeaking ? <VolumeX className="w-5 h-5 text-amber-400" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Exit Fullscreen"
              >
                <Minimize2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Slide Center Stage */}
          <div className="max-w-4xl mx-auto w-full my-auto space-y-6">
            <span className="text-xs font-mono font-bold tracking-widest uppercase text-indigo-400">
              {currentSlide.badge || `Slide ${currentSlideIndex + 1}`}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {currentSlide.title}
            </h1>
            {currentSlide.subtitle && (
              <p className="text-lg sm:text-xl text-indigo-200 italic font-medium leading-relaxed">
                {currentSlide.subtitle}
              </p>
            )}

            {currentSlide.bullets && (
              <div className="space-y-3 pt-4">
                {currentSlide.bullets.map((b, i) => (
                  <div key={i} className="flex items-start gap-3 text-base sm:text-lg text-slate-200">
                    <span className="text-indigo-400 mt-1 font-bold">▶</span>
                    <span>{b.replace(/^[-•*]\s*/, '')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Fullscreen Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-20 text-white font-semibold text-sm cursor-pointer"
            >
              ← Previous Slide
            </button>
            <div className="flex gap-2">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i === currentSlideIndex ? 'w-8 bg-indigo-400' : 'w-2 bg-white/30'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              disabled={currentSlideIndex === slides.length - 1}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 text-white font-semibold text-sm cursor-pointer shadow-lg"
            >
              Next Slide →
            </button>
          </div>
        </div>
      )}
    </>
  );
};
