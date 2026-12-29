// Speech synthesis, LaTeX-to-speech conversion, and Web Speech Recognition utilities

const DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

const NUMBER_WORD_MAP: Record<string, string> = {
  '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four',
  '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine',
  '10': 'ten', '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen',
  '15': 'fifteen', '16': 'sixteen', '17': 'seventeen', '18': 'eighteen', '19': 'nineteen',
};

const TENS_WORDS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(nStr: string): string {
  if (NUMBER_WORD_MAP[nStr]) return NUMBER_WORD_MAP[nStr];
  const n = parseInt(nStr, 10);
  if (Number.isNaN(n)) return nStr;
  if (n >= 20 && n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? TENS_WORDS[t] : `${TENS_WORDS[t]}-${DIGIT_WORDS[u]}`;
  }
  return nStr;
}

function speakDecimal(numStr: string): string {
  const normalized = numStr.replace('{,}', '.').replace(',', '.');
  const [whole, frac] = normalized.split('.');
  if (!frac) return intToWords(whole);
  if (frac.length === 1) return `${intToWords(whole)} point ${DIGIT_WORDS[parseInt(frac, 10)] ?? frac}`;
  const fracWords = frac
    .split('')
    .map((d) => DIGIT_WORDS[parseInt(d, 10)] ?? d)
    .join(' ');
  return `${intToWords(whole)} point ${fracWords}`;
}

function extractBraceGroup(str: string, startIdx: number): [string, number] {
  if (str[startIdx] !== '{') {
    return [str[startIdx] ?? '', startIdx + 1];
  }
  let depth = 0;
  let i = startIdx;
  while (i < str.length) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) return [str.slice(startIdx + 1, i), i + 1];
    }
    i++;
  }
  return [str.slice(startIdx + 1), str.length];
}

function replaceCommand1(input: string, cmd: string, replacer: (arg: string) => string): string {
  const token = `\\${cmd}`;
  let out = '';
  let i = 0;
  while (i < input.length) {
    const idx = input.indexOf(token, i);
    if (idx === -1) {
      out += input.slice(i);
      break;
    }
    const nextChar = input[idx + token.length];
    if (nextChar && /[a-zA-Z]/.test(nextChar)) {
      out += input.slice(i, idx + token.length);
      i = idx + token.length;
      continue;
    }
    out += input.slice(i, idx);
    let j = idx + token.length;
    while (j < input.length && input[j] === ' ') j++;
    const [arg, end] = extractBraceGroup(input, j);
    out += replacer(arg);
    i = end;
  }
  return out;
}

function replaceCommand2(input: string, cmd: string, replacer: (a: string, b: string) => string): string {
  const token = `\\${cmd}`;
  let out = '';
  let i = 0;
  while (i < input.length) {
    const idx = input.indexOf(token, i);
    if (idx === -1) {
      out += input.slice(i);
      break;
    }
    const nextChar = input[idx + token.length];
    if (nextChar && /[a-zA-Z]/.test(nextChar)) {
      out += input.slice(i, idx + token.length);
      i = idx + token.length;
      continue;
    }
    out += input.slice(i, idx);
    let j = idx + token.length;
    while (j < input.length && input[j] === ' ') j++;
    const [a, endA] = extractBraceGroup(input, j);
    let k = endA;
    while (k < input.length && input[k] === ' ') k++;
    const [b, endB] = extractBraceGroup(input, k);
    out += replacer(a, b);
    i = endB;
  }
  return out;
}

/**
 * Convert a LaTeX math expression into clear, natural English speech.
 * Supports Grade 10 coordinate geometry & circles notation as well as
 * intervals, decimals, units, piecewise expressions, and sets.
 */
export function latexToSpeech(rawTex: string): string {
  let s = rawTex.trim();

  // Strip display/sizing wrappers
  s = s.replace(/\\left\s*/g, '').replace(/\\right\s*/g, '');
  s = s.replace(/\\,|\\;|\\:|\\!|\\quad|\\qquad/g, ' ');

  // Piecewise cases
  if (/\\begin\{cases\}|\\cases/.test(s)) {
    s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body: string) => {
      const lines = body
        .split('\\\\')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [expr, cond] = line.split('&').map((p) => p.trim());
          return cond ? `${latexToSpeech(expr)}, if ${latexToSpeech(cond)}` : latexToSpeech(expr);
        });
      return `defined piecewise: ${lines.join('; ')}`;
    });
  }

  // Units (before generic \text)
  s = s.replace(/\\mu\s*\\text\{g\/m\}\^3/g, ' micrograms per cubic meter ');
  s = s.replace(/\\text\{kWh\}/g, ' kilowatt hours ');
  s = s.replace(/\\text\{m\/s\}/g, ' meters per second ');
  s = s.replace(/\\text\{m\}\^2/g, ' square meters ');
  s = s.replace(/\\text\{km\}/g, ' kilometers ');
  s = s.replace(/\\text\{m\}/g, ' meters ');
  s = s.replace(/\\text\{s\}/g, ' seconds ');
  s = replaceCommand1(s, 'text', (arg) => ` ${arg} `);

  // Vectors: \overrightarrow{MI} -> "vector M I"
  s = replaceCommand1(s, 'overrightarrow', (arg) => {
    const letters = arg.trim().split('').join(' ');
    return ` vector ${letters} `;
  });
  s = replaceCommand1(s, 'vec', (arg) => ` vector ${arg.trim().split('').join(' ')} `);

  // Degrees: t^\circ -> "t degrees"
  s = s.replace(/\^\s*\{\s*\\circ\s*\}/g, ' degrees ');
  s = s.replace(/\^\s*\\circ/g, ' degrees ');
  s = s.replace(/\\circ/g, ' degrees ');

  // Fractions: \frac{1}{2} -> "one half", otherwise "A over B"
  s = replaceCommand2(s, 'dfrac', (a, b) => {
    if (a.trim() === '1' && b.trim() === '2') return ' one half ';
    return ` ${latexToSpeech(a)} over ${latexToSpeech(b)} `;
  });
  s = replaceCommand2(s, 'frac', (a, b) => {
    if (a.trim() === '1' && b.trim() === '2') return ' one half ';
    return ` ${latexToSpeech(a)} over ${latexToSpeech(b)} `;
  });

  // Square roots
  s = replaceCommand1(s, 'sqrt', (arg) => ` the square root of ${latexToSpeech(arg)} `);

  // Drop decorative accents like \widehat, \triangle
  s = replaceCommand1(s, 'widehat', (arg) => ` angle ${arg} `);
  s = s.replace(/\\triangle/g, ' triangle ');

  // Sets \{...\}
  s = s.replace(/\\\{([^}]+)\\\}/g, (_, inside: string) => {
    const items = inside.split(';').map((x) => x.trim()).join(' and ');
    return ` the set containing ${items} `;
  });

  // Infinity & number sets
  s = s.replace(/\+\s*\\infty/g, ' plus infinity ');
  s = s.replace(/-\s*\\infty/g, ' minus infinity ');
  s = s.replace(/\\infty/g, ' infinity ');
  s = s.replace(/\\mathbb\{R\}/g, ' the set of real numbers ');
  s = s.replace(/\\setminus/g, ' excluding ');

  // Logic & relations
  s = s.replace(/\\iff/g, ' if and only if ');
  s = s.replace(/\\Rightarrow/g, ' implies ');
  s = s.replace(/\\to/g, ' goes to ');
  s = s.replace(/\\notin/g, ' does not belong to ');
  s = s.replace(/\\in/g, ' belongs to ');
  s = s.replace(/\\forall/g, ' for all ');
  s = s.replace(/\\exists/g, ' there exists ');
  s = s.replace(/\\perp/g, ' is perpendicular to ');
  s = s.replace(/\\ne/g, ' is not equal to ');
  s = s.replace(/\\le/g, ' is less than or equal to ');
  s = s.replace(/\\ge/g, ' is greater than or equal to ');
  s = s.replace(/\\approx/g, ' is approximately ');
  s = s.replace(/\\pm/g, ' plus or minus ');
  s = s.replace(/\\cdot|\\times/g, ' times ');
  s = s.replace(/\\pi/g, ' pi ');
  s = s.replace(/\\Delta/g, ' delta ');
  s = s.replace(/\\sin/g, ' sine ');
  s = s.replace(/\\cos/g, ' cosine ');
  s = s.replace(/\\tan/g, ' tangent ');
  s = s.replace(/\\min/g, ' minimum ');

  // Coordinates: uppercase letter + (a; b) -> "point I, a, b"
  s = s.replace(/\b([A-Z])\s*\(\s*([^;()]+);\s*([^()]+)\s*\)/g, (_, label: string, a: string, b: string) => {
    return ` point ${label}, ${a.trim()}, ${b.trim()} `;
  });

  // Intervals: [a; b], (a; b), [a; b), (a; b]
  s = s.replace(/([\[(])\s*([^;()[\]]+)\s*;\s*([^()[\]]+)\s*([\])])/g, (match, open: string, a: string, b: string, close: string, offset: number, full: string) => {
    const prev = full.slice(Math.max(0, offset - 12), offset);
    // If preceded by "=" or vector/word "point", speak as coordinate pair
    if (/(=|vector\s+[A-Z]\s+[A-Z]\s*)$/.test(prev.trimEnd()) || /=\s*$/.test(prev)) {
      return ` ${a.trim()}, ${b.trim()} `;
    }
    const aClean = a.trim();
    const bClean = b.trim();
    if (bClean.includes('infinity') || aClean.includes('infinity')) {
      const startPart = open === '[' ? `from ${aClean}, included` : `from ${aClean}`;
      const endPart = close === ']' ? `to ${bClean}, included` : `to ${bClean}, excluded`;
      return ` the interval ${startPart}, ${endPart} `;
    }
    if (open === '[' && close === ']') return ` the closed interval from ${aClean} to ${bClean} `;
    if (open === '(' && close === ')') return ` the open interval from ${aClean} to ${bClean} `;
    if (open === '[' && close === ')') return ` the interval from ${aClean}, included, to ${bClean}, excluded `;
    return ` the interval from ${aClean}, excluded, to ${bClean}, included `;
  });

  // Absolute values |A|
  s = s.replace(/\|([^|]+)\|/g, (_, inside: string) => ` the absolute value of ${inside} `);

  // Function notation: f(x), S(x), T(x), g(x)
  s = s.replace(/\b([fSgThpC])\s*\(\s*([a-zA-Z0-9])\s*\)/g, (_, fn: string, v: string) => {
    if (fn === 'C') return ` circle ${v} `;
    return ` ${fn} of ${v} `;
  });

  // Parenthesized powers: (x-a)^2 -> "x minus a, squared"
  s = s.replace(/\(([^()]+)\)\s*\^\s*2\b/g, (_, inner: string) => ` ${inner}, squared `);
  s = s.replace(/\(([^()]+)\)\s*\^\s*3\b/g, (_, inner: string) => ` ${inner}, cubed `);
  s = s.replace(/\(([^()]+)\)\s*\^\s*\{([^}]+)\}/g, (_, inner: string, exp: string) => ` ${inner}, to the power ${exp} `);

  // Simple powers
  s = s.replace(/\^\s*2\b/g, ' squared ');
  s = s.replace(/\^\s*3\b/g, ' cubed ');
  s = s.replace(/\^\s*\{([^}]+)\}/g, (_, exp: string) => ` to the power ${exp} `);
  s = s.replace(/\^\s*([a-zA-Z0-9])/g, (_, exp: string) => ` to the power ${exp} `);

  // Subscripts
  s = s.replace(/_\s*\{([^}]+)\}/g, (_, sub: string) => ` sub ${intToWords(sub.trim())} `);
  s = s.replace(/_\s*([0-9]+|[a-zA-Z])/g, (_, sub: string) => ` sub ${intToWords(sub.trim())} `);

  // Operators & comparison
  s = s.replace(/=/g, ' equals ');
  s = s.replace(/</g, ' is less than ');
  s = s.replace(/>/g, ' is greater than ');
  s = s.replace(/\+/g, ' plus ');

  // Minus vs negative (start of string, after comma, after open paren, or after operator words)
  s = s.replace(/(^|[,(]\s*|equals\s+|plus\s+|minus\s+|times\s+|and\s+|from\s+|to\s+)-(\s*[a-zA-Z0-9])/g, '$1 negative $2');
  s = s.replace(/-/g, ' minus ');

  // Decimals (e.g. 57.9, 1{,}38, 1.678)
  s = s.replace(/\b\d+(?:\{,\}|[.,])\d+\b/g, (m) => ` ${speakDecimal(m)} `);

  // Checkmarks and bullets
  s = s.replace(/✓/g, ' correct ');
  s = s.replace(/✗/g, ' incorrect ');
  s = s.replace(/•/g, ', ');

  // Semicolons as short pause
  s = s.replace(/;/g, ', ');

  // Strip leftover parentheses for smoother phrasing
  s = s.replace(/[()]/g, ' ');

  // Remove any remaining unknown LaTeX commands silently so we never read "backslash..."
  s = s.replace(/\\[a-zA-Z]+/g, ' ');
  s = s.replace(/[{}]/g, ' ');

  // Collapse whitespace and tidy punctuation
  s = s.replace(/\s+,/g, ',').replace(/,\s*,+/g, ',').replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Convert a RichText string (with optional $...$ / $$...$$ and | tables)
 * into clean spoken English lines.
 */
export function richTextToSpeechLines(text: string): string[] {
  const rawLines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const out: string[] = [];
  let tableHeaders: string[] = [];

  for (const line of rawLines) {
    if (line.startsWith('|')) {
      const cells = line
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (tableHeaders.length === 0) {
        tableHeaders = cells.map(inlineRichToSpeech);
      } else {
        const spokenRow = cells
          .map((c, idx) => `${tableHeaders[idx] ?? `column ${idx + 1}`}: ${inlineRichToSpeech(c)}`)
          .join('. ');
        out.push(spokenRow);
      }
    } else {
      tableHeaders = [];
      out.push(inlineRichToSpeech(line));
    }
  }
  return out;
}

function inlineRichToSpeech(segment: string): string {
  // Replace $$...$$ and $...$ while skipping escaped \$
  const result = segment.replace(/\$\$([\s\S]*?)\$\$|(?<!\\)\$([^$]+?)(?<!\\)\$/g, (_, blockTex?: string, inlineTex?: string) => {
    return ` ${latexToSpeech(blockTex ?? inlineTex ?? '')} `;
  });
  return result
    .replace(/\\\$/g, 'dollars')
    .replace(/✓/g, ' correct ')
    .replace(/✗/g, ' incorrect ')
    .replace(/•/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Console self-tests (not shown in student UI)
if (typeof console !== 'undefined' && import.meta.env.DEV) {
  const tests = [
    '(x-2)^2+(y+3)^2=16',
    'R=\\sqrt{a^2+b^2-c}',
    '\\overrightarrow{MI}=(-1;2)',
    '2+\\sin t^\\circ',
  ];
  console.debug('[latexToSpeech self-test]');
  for (const t of tests) {
    console.debug(`  ${t}  =>  ${latexToSpeech(t)}`);
  }
}

/* ==================== Speech Synthesis Helpers ==================== */

export function pickEnUsVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en-US')) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  opts: { rate?: number; onEnd?: () => void; onError?: () => void } = {},
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opts.onError?.();
    return;
  }
  stopSpeaking();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = opts.rate ?? 1.0;
  const voice = pickEnUsVoice();
  if (voice) utter.voice = voice;
  utter.onend = () => opts.onEnd?.();
  utter.onerror = () => opts.onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function speakSequence(
  lines: string[],
  opts: {
    rate?: number;
    onLineChange?: (index: number) => void;
    onEnd?: () => void;
  },
): { cancel: () => void } {
  let cancelled = false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || lines.length === 0) {
    opts.onEnd?.();
    return { cancel: () => {} };
  }
  stopSpeaking();

  const play = (idx: number) => {
    if (cancelled || idx >= lines.length) {
      if (!cancelled) opts.onEnd?.();
      return;
    }
    opts.onLineChange?.(idx);
    const utter = new SpeechSynthesisUtterance(lines[idx]);
    utter.lang = 'en-US';
    utter.rate = opts.rate ?? 1.0;
    const voice = pickEnUsVoice();
    if (voice) utter.voice = voice;
    utter.onend = () => {
      if (!cancelled) play(idx + 1);
    };
    utter.onerror = () => {
      if (!cancelled) play(idx + 1);
    };
    window.speechSynthesis.speak(utter);
  };

  play(0);
  return {
    cancel: () => {
      cancelled = true;
      stopSpeaking();
    },
  };
}

/* ==================== Speech Recognition & Word Scoring ==================== */

export interface SpeechRecognitionResultWord {
  word: string;
  matched: boolean;
}

export interface SpeechCheckResult {
  transcript: string;
  score: number; // 0..100
  words: SpeechRecognitionResultWord[];
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

function wordLevenshteinMatrix(a: string[], b: string[]): number[][] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp;
}

export function scorePronunciation(target: string, transcript: string): SpeechCheckResult {
  const targetWords = normalizeWords(target);
  const spokenWords = normalizeWords(transcript);
  if (targetWords.length === 0) {
    return { transcript, score: 0, words: [] };
  }
  const dp = wordLevenshteinMatrix(targetWords, spokenWords);
  const matched = new Array(targetWords.length).fill(false);

  let i = targetWords.length;
  let j = spokenWords.length;
  while (i > 0 && j > 0) {
    if (targetWords[i - 1] === spokenWords[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      matched[i - 1] = true;
      i--;
      j--;
    } else if (dp[i][j] === dp[i - 1][j] + 1) {
      i--;
    } else if (dp[i][j] === dp[i][j - 1] + 1) {
      j--;
    } else {
      i--;
      j--;
    }
  }

  const hits = matched.filter(Boolean).length;
  const score = Math.round((hits / targetWords.length) * 100);
  return {
    transcript,
    score,
    words: targetWords.map((word, idx) => ({ word, matched: matched[idx] })),
  };
}

interface MinimalRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

export function startSpeechCheck(
  targetPhrase: string,
  callbacks: {
    onResult: (res: SpeechCheckResult) => void;
    onError: (code: string) => void;
    onEnd: () => void;
  },
): { stop: () => void } | null {
  if (!isSpeechRecognitionSupported()) {
    callbacks.onError('unsupported');
    return null;
  }
  stopSpeaking();
  const w = window as unknown as {
    SpeechRecognition?: new () => MinimalRecognition;
    webkitSpeechRecognition?: new () => MinimalRecognition;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError('unsupported');
    return null;
  }
  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let gotResult = false;
  recognition.onresult = (ev) => {
    gotResult = true;
    const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
    callbacks.onResult(scorePronunciation(targetPhrase, transcript));
  };
  recognition.onerror = (ev) => {
    callbacks.onError(ev.error ?? 'unknown');
  };
  recognition.onend = () => {
    if (!gotResult) callbacks.onEnd();
    else callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('start-failed');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}
