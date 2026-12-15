import { DynamicRouteInfo } from '../types';
import { downloadDeckAsPptx, generateStructuredDeck } from './deckParser';

/**
 * Dynamic Tool & Mode Routing
 * Automatically detects whether the user wants to brainstorm, code, analyze data,
 * look up live facts, or write structured documents — without manual setup.
 */
function isCasualFriendlyPrompt(prompt: string): boolean {
  const clean = prompt.trim();
  if (!clean || clean.length > 220) return false;
  const lower = clean.toLowerCase();

  // Never classify genuine knowledge, coding, math, live news, weather, prices, or generation tasks as casual chat
  if (
    /\b(who is the|what is the|where is|when was|how many|how much|capital of|chief minister|\bcm\b|\bpm\b|prime minister|president|king of|founder|ceo|cto|code|program|script|function|python|javascript|typescript|java|html|css|react|sql|c\+\+|rust|golang|solve|calculate|equation|weather|breaking news|latest news|stock price|share price|bitcoin price|crypto price|gold price|live score|match score|release date|compare specs|search the web|search web|search for|google it|look up|lookup|fact check|verify|explain|define|summarize|translate|generate image|create image|draw a|essay|report|document|presentation|ppt)\b/i.test(
      lower
    )
  ) {
    return false;
  }

  // Greetings, jolly banter, daily check-ins, feelings, personal chat, Tanglish & Hinglish friendly talk
  if (
    /^(h+i+|h+e+l+o+|h+e+y+|y+o+|s+u+p+|vanakkam|namaste|namaskaram|salaam|assalam|hola|bonjour|what'?s\s+up|whats\s+up|wassup|how\s+are\s+you|how\s+r\s+u|hru|how'?s\s+it\s+going|how\s+is\s+your\s+day|hows\s+your\s+day|how\s+was\s+your\s+day|how'?s\s+life|good\s+(morning|afternoon|evening|night)|gm\b|gn\b|haha+|hehe+|lol|lmao|rofl|bro|machan|machi|da\b|dei\b|bhai|yaar|dude|buddy|bestie|friend|kaise\s+ho|kya\s+hal|kya\s+chal|epdi\s+iruka|enna\s+pandra|saptingala|thanks|thank\s+you|thx|ty\b|bye|goodbye|see\s+ya|cya|ok|okay|nice|cool|awesome|super|great|wow|yay|yup|yep|nope|hmm+|are\s+you\s+(happy|real|okay|good|there|awake|free)|do\s+you\s+(like|love|have\s+feelings|watch|play)|can\s+we\s+(be\s+friends|chat|talk)|let'?s\s+(chat|talk|hang)|lets\s+(chat|talk)|chat\s+with\s+me|talk\s+to\s+me|i'?m\s+(bored|happy|sad|tired|hungry|excited|stressed|good|fine|okay)|im\s+(bored|happy|sad|tired|hungry|excited|stressed|good|fine|okay)|i\s+am\s+(feeling|bored|happy|sad|tired|hungry|excited|stressed|good|fine|okay)|tell\s+me\s+a\s+(joke|story)|crack\s+a\s+joke|make\s+me\s+laugh|cheer\s+me\s+up|what\s+are\s+you\s+doing|wyd\b|love\s+you|miss\s+you|i\s+like\s+you|you'?re\s+(cool|awesome|funny|smart|great|the\s+best|my\s+best|my\s+friend)|you\s+are\s+my\s+(best\s+)?friend|who\s+are\s+you|who\s+is\s+your\s+(best\s+)?friend|what'?s\s+your\s+(name|favorite|fav)|what\s+is\s+your\s+(name|favorite|fav)|what\s+should\s+i\s+(eat|watch|do|play)|had\s+(lunch|dinner|breakfast)|wish\s+me\s+luck|why\s+bro|what\s+bro|chill\b|really\??|seriously\??|no\s+way)\b/i.test(
      lower
    )
  ) {
    return true;
  }

  if (
    clean.length <= 120 &&
    /\b(bro|machan|machi|bhai|yaar|buddy|dude|bestie|jolly|chilling|chill|vibe|bored|haha|hehe|lol|lmao|joke|funny|riddle|how are you|whats up|what's up|wyd|how r u|kaise ho|epdi iruka|enna pandra|good morning|good night|vanakkam|namaste|best friend|my friend|feeling happy|feeling sad|had a good day|had a bad day|talk friendly|be friendly|chat friendly)\b/i.test(
      lower
    )
  ) {
    return true;
  }

  return false;
}

export function detectDynamicRoute(prompt: string): DynamicRouteInfo {
  const lower = prompt.toLowerCase().trim();

  // 0. Casual / Jolly Friendly Chat — NEVER auto-trigger web search!
  if (isCasualFriendlyPrompt(prompt)) {
    return {
      id: 'jolly-chat',
      label: 'Friendly Chat',
      systemHint: '',
      enableWebSearch: false,
      enableDeepThinking: false,
    };
  }

  // 1. Live Fact Lookup & Current Info (ONLY when genuine live/real-time web info is clearly needed)
  if (
    /\b(latest news|breaking news|today'?s news|current news|weather in|weather today|weather forecast|stock price|share price|bitcoin price|btc price|crypto price|gold price|live score|match score|cricket score|who won the|release date of|trending news|search the web|search web|search google|search for|look up|lookup|fact check)\b/i.test(
      lower
    )
  ) {
    return {
      id: 'fact-lookup',
      label: 'Fact Lookup & Web Search',
      systemHint:
        'Dynamic Mode: Fact Lookup. Provide verified, accurate, up-to-date answers with crisp key facts, dates, and structured comparisons.',
      enableWebSearch: true,
      enableDeepThinking: false,
    };
  }

  // 2. Code, Python, Scripts & Debugging
  if (
    /\b(python|script|code|function|class|algorithm|debug|bug|error|traceback|sql|java|c\+\+|rust|golang|bash|regex|api|json|refactor|automate|pandas|numpy|fastapi|flask|html|css|react|typescript|javascript)\b/i.test(
      lower
    )
  ) {
    return {
      id: 'code',
      label: 'Code & Engineering',
      systemHint:
        'Dynamic Mode: Software Engineering. Return clean, production-ready, well-commented code with clear usage steps and edge-case notes.',
      enableWebSearch: false,
      enableDeepThinking: true,
    };
  }

  // 3. Data Analysis, Metrics, Tables & Spreadsheets
  if (
    /\b(analyze|analysis|dataset|csv|excel|spreadsheet|table|chart|graph|kpi|metrics|forecast|roi|revenue|statistics|average|percentage|breakdown|compare data|trend)\b/i.test(
      lower
    )
  ) {
    return {
      id: 'data-analysis',
      label: 'Data Analysis & Insights',
      systemHint:
        'Dynamic Mode: Data Analyst. Present quantitative takeaways, a clean Markdown data table suitable for spreadsheet/chart export, and clear recommendations.',
      enableWebSearch: false,
      enableDeepThinking: true,
    };
  }

  // 4. Brainstorming & Ideation
  if (
    /\b(brainstorm|ideas|concept|startup|campaign|names|tagline|creative|innovate|strategy|pitch|suggest|options|what if|invent)\b/i.test(
      lower
    )
  ) {
    return {
      id: 'brainstorm',
      label: 'Brainstorm & Strategy',
      systemHint:
        'Dynamic Mode: Creative Strategist. Generate bold, distinct, structured ideas grouped by angle, highlighting top picks and practical next steps.',
      enableWebSearch: false,
      enableDeepThinking: false,
    };
  }

  // 5. Writing, Editing & Documents
  if (
    /\b(write|draft|email|essay|letter|proposal|report|blog|article|speech|rewrite|polish|summarize|outline|plan|roadmap)\b/i.test(
      lower
    )
  ) {
    return {
      id: 'writing',
      label: 'Co-Writing & Drafting',
      systemHint:
        'Dynamic Mode: Editorial Co-Writer. Produce polished, natural, well-structured writing ready to refine or export immediately.',
      enableWebSearch: false,
      enableDeepThinking: false,
    };
  }

  return {
    id: 'general',
    label: 'Friendly Assistant',
    systemHint:
      'Chat warmly and naturally like a helpful friend with emojis. Keep casual replies short and fun; give clear detail only when the question actually calls for it.',
    enableWebSearch: false,
    enableDeepThinking: false,
  };
}

/**
 * Proactive Follow-ups
 * Suggests 3 logical, context-aware next steps after substantive assistant responses.
 */
export function buildProactiveFollowUps(
  userPrompt: string,
  assistantReply: string,
  routeId: string
): string[] {
  if (routeId === 'jolly-chat' || isCasualFriendlyPrompt(userPrompt)) {
    return [];
  }

  const topic = userPrompt
    .replace(/[?!.]+$/g, '')
    .trim()
    .slice(0, 48);

  if (routeId === 'code') {
    return [
      'Add unit tests and error handling to this code',
      'Explain how this works step by step',
      'Optimize performance and memory usage',
    ];
  }

  if (routeId === 'data-analysis') {
    return [
      'Convert this breakdown into a clean CSV table',
      'Highlight the top 3 risks and opportunities',
      'Turn these findings into an executive summary',
    ];
  }

  if (routeId === 'brainstorm') {
    return [
      'Expand the strongest idea into an action roadmap',
      'Create a structured pitch outline for the top pick',
      'Compare pros, cons, and effort for each option',
    ];
  }

  if (routeId === 'fact-lookup') {
    return [
      `Summarize the key takeaways on ${topic || 'this topic'}`,
      'Compare this against the top alternatives',
      'Give me a quick 5-point briefing I can share',
    ];
  }

  if (assistantReply.includes('```')) {
    return [
      'Open and refine this code with edge-case tests',
      'Show a real-world example using this script',
      'Explain each part simply',
    ];
  }

  return [
    'Turn this into an actionable step-by-step checklist',
    'Give me a shorter executive version',
    'Go deeper with real-world examples',
  ];
}

// --- RICH OUTPUT EXPORTERS ---

export interface ChartDatum {
  label: string;
  value: number;
}

/**
 * Extracts structured tabular rows from Markdown text or generates a clean 2-column summary table.
 */
export function extractRowsForSpreadsheet(text: string, fallbackTitle = 'LE FLOU Export'): string[][] {
  const lines = text.split('\n').map((l) => l.trim());
  const mdTableLines = lines.filter((l) => l.startsWith('|') && l.endsWith('|'));

  if (mdTableLines.length >= 2) {
    const parsed = mdTableLines
      .filter((l) => !/^\|[\s:-]+\|$/.test(l))
      .map((l) =>
        l
          .slice(1, -1)
          .split('|')
          .map((cell) => cell.replace(/\*\*/g, '').trim())
      );
    if (parsed.length >= 2) return parsed;
  }

  // Fallback: turn bullet lines or key: value lines into structured spreadsheet rows
  const rows: string[][] = [['Section / Item', 'Details']];
  let currentHeading = fallbackTitle;

  for (const line of lines) {
    if (!line || line.startsWith('```')) continue;
    if (/^#{1,4}\s+/.test(line)) {
      currentHeading = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '').trim();
    } else if (/^[-*•\d.)]+\s+/.test(line)) {
      const clean = line.replace(/^[-*•\d.)]+\s+/, '').replace(/\*\*/g, '').trim();
      const colonIdx = clean.indexOf(':');
      if (colonIdx > 1 && colonIdx < 45) {
        rows.push([clean.slice(0, colonIdx).trim(), clean.slice(colonIdx + 1).trim()]);
      } else if (clean.length > 3) {
        rows.push([currentHeading, clean]);
      }
    }
  }

  if (rows.length === 1) {
    const paragraphs = text
      .split(/\n\n+/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 12);
    paragraphs.forEach((p, idx) => rows.push([`Row ${idx + 1}`, p]));
  }

  return rows;
}

export function downloadAsCsvSpreadsheet(text: string, filenameBase = 'le_flou_sheet'): void {
  const rows = extractRowsForSpreadsheet(text, filenameBase);
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenameBase.replace(/[^a-z0-9_-]/gi, '_').toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadAsCleanMarkdown(text: string, filenameBase = 'le_flou_document'): void {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenameBase.replace(/[^a-z0-9_-]/gi, '_').toLowerCase()}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadTextAsPptxDeck(text: string, title = 'LE FLOU Deck'): Promise<void> {
  const deck = generateStructuredDeck(title, 6);
  const lines = text
    .split('\n')
    .map((l) => l.replace(/^[-*•#>\s]+/, '').replace(/\*\*/g, '').trim())
    .filter((l) => l.length > 6 && !l.startsWith('```'));

  if (lines.length >= 4 && deck.slides.length >= 3) {
    deck.slides[1].bullets = lines.slice(0, 4);
    deck.slides[2].bullets = lines.slice(4, 8).length > 0 ? lines.slice(4, 8) : lines.slice(0, 4);
  }
  await downloadDeckAsPptx(deck);
}

export function extractChartDataFromText(text: string): ChartDatum[] {
  const results: ChartDatum[] = [];
  const lines = text.split('\n');

  for (const raw of lines) {
    const line = raw.replace(/\*\*/g, '').trim();
    // Match "| Label | 45 |" or "Label: 45%" or "- Label - 120"
    const pipeMatch = line.match(/^\|\s*([^|]{2,28}?)\s*\|\s*[$€₹]?\s*(-?\d+(?:\.\d+)?)\s*%?\s*\|/);
    if (pipeMatch) {
      const val = parseFloat(pipeMatch[2]);
      if (!isNaN(val)) {
        results.push({ label: pipeMatch[1].trim(), value: Math.abs(val) });
        continue;
      }
    }
    const kvMatch = line.match(/^[-*•\d.)\s]*([A-Za-z][A-Za-z0-9\s/&+-]{1,24})[:–-]\s*[$€₹]?\s*(-?\d+(?:\.\d+)?)\s*%?/);
    if (kvMatch) {
      const val = parseFloat(kvMatch[2]);
      if (!isNaN(val)) {
        results.push({ label: kvMatch[1].trim(), value: Math.abs(val) });
      }
    }
  }

  if (results.length >= 2) {
    return results.slice(0, 8);
  }

  return [
    { label: 'Q1', value: 42 },
    { label: 'Q2', value: 58 },
    { label: 'Q3', value: 74 },
    { label: 'Q4', value: 91 },
  ];
}
