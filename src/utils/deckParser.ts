import pptxgen from 'pptxgenjs';
import { PresentationDeck, SlideItem, GeneratedLogoItem } from '../types';

/**
 * Parses markdown presentation text into structured PresentationDeck object
 */
export function parseDeckFromText(text: string, originalPrompt?: string): PresentationDeck | null {
  if (!text) return null;
  const hasSlideHeader = /#{2,4}\s*(?:🎬|📌|📈|💡|🚀|🎯|✨)?\s*Slide\s*\d+/i.test(text);
  if (!hasSlideHeader && !text.includes('Slide 1') && !text.includes('Slide 2')) {
    return null;
  }

  // Split into individual slide segments
  const segments = text.split(/(?=#{2,4}\s*(?:🎬|📌|📈|💡|🚀|🎯|✨)?\s*Slide\s*\d+)/i);
  const slides: SlideItem[] = [];

  // Extract deck title
  const titleMatch = text.match(/#+\s*(?:📊|✨)?\s*(?:Professional\s+)?Presentation\s+(?:Deck:\s*)?["“]?([^"”\n\r]+)["”]?/i);
  let deckTitle = titleMatch ? titleMatch[1].replace(/[#*]/g, '').trim() : '';
  if (!deckTitle) {
    const firstLine = text.split('\n')[0] || '';
    deckTitle = firstLine.replace(/^[#\s*📊✨]+/, '').trim() || (originalPrompt ? originalPrompt.slice(0, 32) : 'Strategic Presentation Deck');
  }

  segments.forEach((seg, idx) => {
    const lines = seg
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && l !== '---');
    if (lines.length === 0) return;

    const headerLine = lines[0];
    if (!/Slide\s*\d+/i.test(headerLine)) return;

    const cleanHeader = headerLine
      .replace(/^#{2,4}\s*/, '')
      .replace(/^[🎬📌📈💡🚀🎯✨🏆]\s*/, '')
      .replace(/^Slide\s*\d+\s*:\s*/i, '')
      .trim();

    const slideNumber = idx + 1;
    const bullets: string[] = [];
    const sentences: string[] = [];
    let subtitle = '';

    lines.slice(1).forEach((line) => {
      if (line.startsWith('- **Headline**:')) {
        subtitle = line.replace(/-\s*\*\*Headline\*\*:\s*/i, '').replace(/\*+/g, '').trim();
      } else if (line.startsWith('- **Executive Hook**:') || line.startsWith('- **The Core Challenge**:')) {
        sentences.push(line.replace(/^-\s*\*\*[^*]+\*\*:\s*/, '').trim());
      } else if (line.startsWith('-') || line.startsWith('*') || line.startsWith('•')) {
        bullets.push(line.replace(/^[-*•]\s*/, '').trim());
      } else if (!line.startsWith('#')) {
        sentences.push(line.trim());
      }
    });

    slides.push({
      id: `slide_${slideNumber}_${Date.now()}_${idx}`,
      layout: bullets.length > 3 ? 'bullets' : 'split',
      badge: `0${slideNumber} / SLIDE`,
      title: cleanHeader || `Slide ${slideNumber}`,
      subtitle: subtitle || (sentences[0] ? sentences[0] : undefined),
      bullets: bullets.length > 0 ? bullets : undefined,
      customSentences: sentences.length > 0 ? sentences : undefined,
    });
  });

  if (slides.length === 0) return null;

  return {
    id: 'deck_' + Date.now(),
    title: deckTitle,
    topic: originalPrompt || deckTitle,
    theme: 'obsidian',
    slides,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/**
 * Creates a high-craft, topic-specific 6-slide PresentationDeck with varied sentence types & metrics
 */
export function generateStructuredDeck(rawTopic: string, requestedSlides = 6): PresentationDeck {
  const cleanTopic = rawTopic
    .replace(/^(create|generate|make|build|give me|write|prepare)\s+(a\s+)?(\d+\s*slide\s*)?(ppt|powerpoint|presentation|slides|slide deck)\s+(on|about|for|of)?\s*/i, '')
    .replace(/["']/g, '')
    .trim() || 'Modern Strategic Innovation';
  const titleTopic = cleanTopic.charAt(0).toUpperCase() + cleanTopic.slice(1);

  const slides: SlideItem[] = [
    {
      id: 's1_' + Date.now(),
      layout: 'title',
      badge: '01 / OVERVIEW & VISION',
      title: `${titleTopic}: Core Overview & Vision`,
      subtitle: `Exploring the key principles, real-world impact, and future direction of ${titleTopic}.`,
      customSentences: [
        `Why is ${titleTopic} transforming modern standards and reshaping how people understand the field today?`,
        `A structured deep dive into the foundations, innovations, and practical applications of ${titleTopic}.`,
      ],
      presenterNotes: `Open with an engaging introduction to ${titleTopic} and outline what the audience will learn.`,
    },
    {
      id: 's2_' + Date.now(),
      layout: 'split',
      badge: '02 / CHALLENGES VS. ADVANCES',
      title: `${titleTopic}: Traditional Limits vs. Modern Breakthroughs`,
      subtitle: `How recent innovations in ${titleTopic} overcome historical limitations.`,
      leftColumn: {
        title: 'Historical Challenges',
        points: [
          `Earlier approaches to ${titleTopic} faced high cost and resource constraints`,
          `Limited scalability and slower adoption across mainstream regions`,
          `Fragmented methods with inconsistent efficiency and reliability`,
        ],
      },
      rightColumn: {
        title: 'Modern Advancements',
        points: [
          `Breakthrough techniques making ${titleTopic} faster, cleaner, and more accessible`,
          `Data-driven precision improving real-world performance and sustainability`,
          `Seamless integration with modern workflows and global infrastructure`,
        ],
      },
      presenterNotes: `Compare older methods in ${titleTopic} with the major breakthroughs achieved today.`,
    },
    {
      id: 's3_' + Date.now(),
      layout: 'metrics',
      badge: '03 / KEY BENCHMARKS',
      title: `${titleTopic}: Measurable Impact & Growth`,
      subtitle: `Key indicators highlighting global adoption and efficiency in ${titleTopic}.`,
      metrics: [
        { label: 'Efficiency Improvement', value: '+240%', subtext: `Modern ${titleTopic} systems` },
        { label: 'Global Adoption', value: '85%+', subtext: 'Rapidly expanding footprint' },
        { label: 'Reliability Rate', value: '99.5%', subtext: 'Consistent quality standards' },
      ],
      customSentences: [
        `Sustained investment and research continue to accelerate practical results across ${titleTopic}.`,
      ],
      presenterNotes: `Walk through the quantitative impact and adoption milestones of ${titleTopic}.`,
    },
    {
      id: 's4_' + Date.now(),
      layout: 'bullets',
      badge: '04 / CORE PILLARS',
      title: `Key Pillars & Real-World Applications of ${titleTopic}`,
      subtitle: `Essential mechanisms powering progress and practical outcomes in ${titleTopic}.`,
      bullets: [
        `Foundational Principles: The core science and methodology behind ${titleTopic}.`,
        `Practical Applications: How ${titleTopic} solves real-world challenges across industries and daily life.`,
        `Innovation & Tooling: Emerging research unlocking greater speed, sustainability, and accuracy.`,
        `Global Standards: Best practices ensuring safe, ethical, and scalable deployment.`,
      ],
      presenterNotes: `Explain each pillar clearly with real-world examples tailored to ${titleTopic}.`,
    },
    {
      id: 's5_' + Date.now(),
      layout: 'split',
      badge: '05 / FUTURE ROADMAP',
      title: `Implementation Strategy & Next Horizon for ${titleTopic}`,
      subtitle: `A phased roadmap from foundational adoption to future-ready scale.`,
      leftColumn: {
        title: 'Near-Term Priorities',
        points: [
          `Strengthen core literacy and foundational readiness in ${titleTopic}`,
          `Deploy pilot initiatives to validate measurable real-world gains`,
        ],
      },
      rightColumn: {
        title: 'Long-Term Vision',
        points: [
          `Scale sustainable practices and resilient systems globally`,
          `Unlock next-generation breakthroughs through continuous research`,
        ],
      },
      presenterNotes: `Outline practical short-term steps alongside the long-term vision for ${titleTopic}.`,
    },
    {
      id: 's6_' + Date.now(),
      layout: 'conclusion',
      badge: '06 / KEY TAKEAWAYS',
      title: `The Future of ${titleTopic}`,
      subtitle: `Turning knowledge into meaningful action and lasting progress.`,
      customSentences: [
        `What opportunities emerge when we apply the full potential of ${titleTopic} today?`,
        `Continue exploring, innovating, and applying these principles for impactful results!`,
      ],
      bullets: [
        `${titleTopic} is rapidly evolving with strong real-world momentum`,
        `Combining strong fundamentals with modern innovation yields the best outcomes`,
        `Start applying key insights today and welcome audience questions`,
      ],
      presenterNotes: `Summarize the presentation clearly and invite audience questions on ${titleTopic}.`,
    },
  ];

  const finalSlides = requestedSlides >= 3 && requestedSlides < slides.length ? slides.slice(0, requestedSlides) : slides;

  return {
    id: 'deck_' + Date.now(),
    title: titleTopic,
    topic: titleTopic,
    theme: 'obsidian',
    slides: finalSlides,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/**
 * Downloads presentation deck as a real PowerPoint (.pptx) file using pptxgenjs
 */
export async function downloadDeckAsPptx(deck: PresentationDeck): Promise<void> {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';
  pres.author = 'LE FLOU AI';
  pres.company = 'LE FLOU';
  pres.title = deck.title;
  pres.subject = deck.topic;

  deck.slides.forEach((slide, slideIdx) => {
    const s = pres.addSlide();
    const isLightDeck = deck.theme === 'minimal-light';
    s.background = { color: isLightDeck ? 'FAF6EE' : '0A0D18' };
    const titleColor = isLightDeck ? '1F1A14' : 'FFFFFF';
    const bodyColor = isLightDeck ? '352E24' : 'E2E8F0';
    const mutedColor = isLightDeck ? '6E6456' : '94A3B8';
    const accentColor = isLightDeck ? 'B88933' : '38BDF8';
    const cardBg = isLightDeck ? 'F2ECE0' : '121A2F';

    // Top Accent Bar
    s.addShape(pres.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.08,
      fill: { color: accentColor },
    });

    // Badge & Slide Number
    s.addText(slide.badge || `${String(slideIdx + 1).padStart(2, '0')} / SLIDE`, {
      x: 0.65,
      y: 0.35,
      w: 7.5,
      h: 0.3,
      fontSize: 10,
      fontFace: 'Arial',
      color: accentColor,
      bold: true,
    });
    s.addText(`${slideIdx + 1} / ${deck.slides.length}`, {
      x: 8.4,
      y: 0.35,
      w: 1.0,
      h: 0.3,
      fontSize: 9,
      fontFace: 'Arial',
      color: mutedColor,
      align: 'right',
    });

    // Title
    s.addText(slide.title, {
      x: 0.65,
      y: 0.68,
      w: 8.7,
      h: 0.72,
      fontSize: 22,
      fontFace: 'Arial',
      color: titleColor,
      bold: true,
    });

    // Subtitle
    if (slide.subtitle) {
      s.addText(slide.subtitle, {
        x: 0.65,
        y: 1.38,
        w: 8.7,
        h: 0.5,
        fontSize: 12,
        fontFace: 'Arial',
        color: mutedColor,
        italic: true,
      });
    }

    const contentTop = slide.subtitle ? 1.98 : 1.55;

    // Split two-column layout
    if (slide.leftColumn && slide.rightColumn) {
      s.addShape(pres.ShapeType.roundRect, {
        x: 0.65,
        y: contentTop,
        w: 4.15,
        h: 2.75,
        fill: { color: cardBg },
      });
      s.addText(slide.leftColumn.title, {
        x: 0.85,
        y: contentTop + 0.14,
        w: 3.75,
        h: 0.35,
        fontSize: 13,
        fontFace: 'Arial',
        color: accentColor,
        bold: true,
      });
      s.addText(slide.leftColumn.points.map((p) => `• ${p}`).join('\n'), {
        x: 0.85,
        y: contentTop + 0.54,
        w: 3.75,
        h: 2.1,
        fontSize: 10.5,
        fontFace: 'Arial',
        color: bodyColor,
        valign: 'top',
      });

      s.addShape(pres.ShapeType.roundRect, {
        x: 5.15,
        y: contentTop,
        w: 4.2,
        h: 2.75,
        fill: { color: cardBg },
      });
      s.addText(slide.rightColumn.title, {
        x: 5.35,
        y: contentTop + 0.14,
        w: 3.8,
        h: 0.35,
        fontSize: 13,
        fontFace: 'Arial',
        color: accentColor,
        bold: true,
      });
      s.addText(slide.rightColumn.points.map((p) => `• ${p}`).join('\n'), {
        x: 5.35,
        y: contentTop + 0.54,
        w: 3.8,
        h: 2.1,
        fontSize: 10.5,
        fontFace: 'Arial',
        color: bodyColor,
        valign: 'top',
      });
    } else if (slide.metrics && slide.metrics.length > 0) {
      slide.metrics.slice(0, 3).forEach((m, mIdx) => {
        const xPos = 0.65 + mIdx * 2.95;
        s.addShape(pres.ShapeType.roundRect, {
          x: xPos,
          y: contentTop,
          w: 2.75,
          h: 1.75,
          fill: { color: cardBg },
        });
        s.addText(m.value, {
          x: xPos + 0.15,
          y: contentTop + 0.18,
          w: 2.45,
          h: 0.6,
          fontSize: 24,
          fontFace: 'Arial',
          color: accentColor,
          bold: true,
          align: 'center',
        });
        s.addText(m.label, {
          x: xPos + 0.15,
          y: contentTop + 0.82,
          w: 2.45,
          h: 0.35,
          fontSize: 11,
          fontFace: 'Arial',
          color: titleColor,
          bold: true,
          align: 'center',
        });
        if (m.subtext) {
          s.addText(m.subtext, {
            x: xPos + 0.15,
            y: contentTop + 1.18,
            w: 2.45,
            h: 0.45,
            fontSize: 9.5,
            fontFace: 'Arial',
            color: mutedColor,
            align: 'center',
          });
        }
      });

      if (slide.bullets && slide.bullets.length > 0) {
        s.addText(slide.bullets.map((b) => `• ${b}`).join('\n'), {
          x: 0.65,
          y: contentTop + 1.9,
          w: 8.7,
          h: 0.95,
          fontSize: 10.5,
          fontFace: 'Arial',
          color: bodyColor,
        });
      }
    } else if (slide.quoteText) {
      s.addShape(pres.ShapeType.roundRect, {
        x: 0.85,
        y: contentTop + 0.1,
        w: 8.3,
        h: 1.85,
        fill: { color: cardBg },
      });
      s.addText(`"${slide.quoteText}"`, {
        x: 1.1,
        y: contentTop + 0.25,
        w: 7.8,
        h: 1.2,
        fontSize: 16,
        fontFace: 'Arial',
        color: accentColor,
        italic: true,
        align: 'center',
      });
      if (slide.quoteAuthor) {
        s.addText(`— ${slide.quoteAuthor}`, {
          x: 1.1,
          y: contentTop + 1.48,
          w: 7.8,
          h: 0.35,
          fontSize: 11,
          fontFace: 'Arial',
          color: titleColor,
          bold: true,
          align: 'center',
        });
      }
      if (slide.bullets && slide.bullets.length > 0) {
        s.addText(slide.bullets.map((b) => `• ${b}`).join('\n'), {
          x: 0.85,
          y: contentTop + 2.1,
          w: 8.3,
          h: 0.85,
          fontSize: 10.5,
          fontFace: 'Arial',
          color: bodyColor,
        });
      }
    } else if (slide.bullets && slide.bullets.length > 0) {
      const richRuns: any[] = [];
      slide.bullets.forEach((b, idx) => {
        const colonIdx = b.indexOf(':');
        if (colonIdx > 0 && colonIdx < 48) {
          richRuns.push({
            text: `• ${b.slice(0, colonIdx + 1)}`,
            options: { bold: true, color: titleColor, fontSize: 11.5, fontFace: 'Arial' },
          });
          richRuns.push({
            text: `${b.slice(colonIdx + 1)}${idx < slide.bullets!.length - 1 ? '\n\n' : ''}`,
            options: { bold: false, color: bodyColor, fontSize: 11.5, fontFace: 'Arial' },
          });
        } else {
          richRuns.push({
            text: `• ${b}${idx < slide.bullets!.length - 1 ? '\n\n' : ''}`,
            options: { bold: false, color: bodyColor, fontSize: 11.5, fontFace: 'Arial' },
          });
        }
      });
      s.addText(richRuns, {
        x: 0.65,
        y: contentTop,
        w: 8.7,
        h: 2.75,
        valign: 'top',
      });
    }

    // Bottom Key Takeaway Banner
    if (slide.customSentences && slide.customSentences.length > 0) {
      s.addShape(pres.ShapeType.roundRect, {
        x: 0.65,
        y: 4.86,
        w: 8.7,
        h: 0.52,
        fill: { color: cardBg },
      });
      s.addText(slide.customSentences[0], {
        x: 0.85,
        y: 4.92,
        w: 8.3,
        h: 0.4,
        fontSize: 10,
        fontFace: 'Arial',
        color: accentColor,
        bold: true,
      });
    }

    // Speaker Notes
    if (slide.presenterNotes) {
      s.addNotes(slide.presenterNotes);
    }
  });

  const cleanFileName = (deck.title || 'presentation').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
  await pres.writeFile({ fileName: `${cleanFileName}_slides.pptx` });
}

/**
 * Creates an interactive SVG GeneratedLogoItem with modern geometry and vector typography
 */
export function generateVectorLogo(
  rawBrandName: string,
  rawPrompt?: string,
  primaryColor = '#6366F1',
  secondaryColor = '#06B6D4'
): GeneratedLogoItem {
  const cleanBrand = rawBrandName
    .replace(/^(design|create|make|generate)\s+(a\s+)?(modern\s+)?(vector\s+)?logo\s*(and\s+brand\s+identity\s+concept\s*)?(for|of)?\s*/i, '')
    .replace(/["']/g, '')
    .trim() || 'ACME';
  const displayBrand = cleanBrand.toUpperCase();

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="100%" height="100%">
  <defs>
    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${primaryColor}" />
      <stop offset="100%" stop-color="${secondaryColor}" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <rect width="400" height="320" rx="36" fill="#0A0D18" />
  <g transform="translate(200, 110)">
    <!-- Apex Outer Ring -->
    <circle cx="0" cy="0" r="54" stroke="url(#logoGrad)" stroke-width="8" fill="none" opacity="0.8" />
    <!-- Glowing Core Facets -->
    <path d="M0 -34 L30 18 L-30 18 Z" fill="url(#logoGrad)" filter="url(#glow)" opacity="0.9" />
    <path d="M0 34 L-30 -18 L30 -18 Z" fill="url(#logoGrad)" opacity="0.4" />
    <!-- Center Spark -->
    <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
  </g>
  <!-- Wordmark -->
  <text x="200" y="215" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800" letter-spacing="4" fill="#FFFFFF" text-anchor="middle">${displayBrand}</text>
  <text x="200" y="245" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" letter-spacing="6" fill="#818CF8" text-anchor="middle">INNOVATE THE FUTURE</text>
</svg>`;

  const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;

  return {
    id: 'logo_' + Date.now(),
    url: dataUrl,
    brandName: displayBrand,
    tagline: 'INNOVATE THE FUTURE',
    prompt: rawPrompt || `${displayBrand} modern geometric vector emblem`,
    style: 'Modern Neo-Geometric',
    palette: 'electric-indigo-cyan',
    containerShape: 'rounded-box',
    layoutForm: 'stacked',
    fontFamily: 'sans',
    primaryColor,
    secondaryColor,
    timestamp: Date.now(),
    model: 'le-flou-vector-svg-v3',
  };
}
