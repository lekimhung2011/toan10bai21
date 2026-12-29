// Safe math parsing & circle geometry calculation helpers (never uses eval)

/**
 * Parse a user-entered number supporting:
 * - whitespace removal
 * - Unicode minus (−) -> ASCII (-)
 * - decimal comma (,) -> dot (.)
 * - simple fractions (a/b)
 */
export function parseNumberInput(raw: string): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const s = raw.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.');
  if (!s) return null;
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function fmtNum(n: number, decimals = 2, lang: 'vi' | 'en' = 'vi'): string {
  if (Math.abs(n) < 1e-9) n = 0;
  const rounded = Math.round(n * 10 ** decimals) / 10 ** decimals;
  let str = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(decimals).replace(/\.?0+$/, '');
  if (lang === 'vi' && str.includes('.')) {
    str = str.replace('.', '{,}');
  }
  return str;
}

export function fmtPlain(n: number, decimals = 2, lang: 'vi' | 'en' = 'vi'): string {
  if (Math.abs(n) < 1e-9) n = 0;
  const rounded = Math.round(n * 10 ** decimals) / 10 ** decimals;
  let str = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(decimals).replace(/\.?0+$/, '');
  if (lang === 'vi' && str.includes('.')) {
    str = str.replace('.', ',');
  }
  return str;
}

/**
 * Format (x - a)^2 + (y - b)^2 = R^2 in clean LaTeX.
 */
export function formatCircleEq(a: number, b: number, r2: number, lang: 'vi' | 'en' = 'vi'): string {
  const f = (v: number) => fmtNum(Math.abs(v), 2, lang);
  const xPart = Math.abs(a) < 1e-9 ? 'x^2' : `(x ${a > 0 ? '-' : '+'} ${f(a)})^2`;
  const yPart = Math.abs(b) < 1e-9 ? 'y^2' : `(y ${b > 0 ? '-' : '+'} ${f(b)})^2`;
  return `${xPart} + ${yPart} = ${fmtNum(r2, 2, lang)}`;
}

/**
 * Format ax + by + c = 0 in clean LaTeX.
 */
export function formatLineEq(a: number, b: number, c: number, lang: 'vi' | 'en' = 'vi'): string {
  const eps = 1e-9;
  const terms: string[] = [];
  const f = (v: number) => fmtNum(Math.abs(v), 2, lang);

  if (Math.abs(a) > eps) {
    const coef = Math.abs(Math.abs(a) - 1) < eps ? '' : f(a);
    terms.push(a < 0 ? `-${coef}x` : `${coef}x`);
  }
  if (Math.abs(b) > eps) {
    const coef = Math.abs(Math.abs(b) - 1) < eps ? '' : f(b);
    if (terms.length === 0) terms.push(b < 0 ? `-${coef}y` : `${coef}y`);
    else terms.push(b < 0 ? `- ${coef}y` : `+ ${coef}y`);
  }
  if (Math.abs(c) > eps || terms.length === 0) {
    if (terms.length === 0) terms.push(c < 0 ? `-${f(c)}` : f(c));
    else terms.push(c < 0 ? `- ${f(c)}` : `+ ${f(c)}`);
  }
  return `${terms.join(' ')} = 0`;
}

/**
 * Format x^2 + y^2 - 2ax - 2by + c = 0 in clean LaTeX.
 */
export function formatGeneralCircleEq(a: number, b: number, c: number, lang: 'vi' | 'en' = 'vi'): string {
  const eps = 1e-9;
  const D = -2 * a;
  const E = -2 * b;
  const f = (v: number) => fmtNum(Math.abs(v), 2, lang);
  const parts = ['x^2 + y^2'];
  if (Math.abs(D) > eps) parts.push(`${D < 0 ? '-' : '+'} ${Math.abs(Math.abs(D) - 1) < eps ? '' : f(D)}x`);
  if (Math.abs(E) > eps) parts.push(`${E < 0 ? '-' : '+'} ${Math.abs(Math.abs(E) - 1) < eps ? '' : f(E)}y`);
  if (Math.abs(c) > eps) parts.push(`${c < 0 ? '-' : '+'} ${f(c)}`);
  return `${parts.join(' ')} = 0`;
}

/**
 * Compute circumcircle through 3 points A, B, C.
 * Returns null if points are collinear.
 */
export function circumcircle(
  A: { x: number; y: number },
  B: { x: number; y: number },
  C: { x: number; y: number },
): {
  cx: number;
  cy: number;
  r: number;
  bisectorAB: { a: number; b: number; c: number; mid: { x: number; y: number } };
  bisectorAC: { a: number; b: number; c: number; mid: { x: number; y: number } };
} | null {
  const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
  if (Math.abs(d) < 1e-7) return null;
  const a2 = A.x * A.x + A.y * A.y;
  const b2 = B.x * B.x + B.y * B.y;
  const c2 = C.x * C.x + C.y * C.y;
  const cx = (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d;
  const cy = (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d;
  const r = Math.hypot(cx - A.x, cy - A.y);

  const midAB = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  const abx = B.x - A.x;
  const aby = B.y - A.y;
  const bisectorAB = {
    a: abx,
    b: aby,
    c: -(abx * midAB.x + aby * midAB.y),
    mid: midAB,
  };

  const midAC = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 };
  const acx = C.x - A.x;
  const acy = C.y - A.y;
  const bisectorAC = {
    a: acx,
    b: acy,
    c: -(acx * midAC.x + acy * midAC.y),
    mid: midAC,
  };

  return { cx, cy, r, bisectorAB, bisectorAC };
}

/**
 * Strip Vietnamese diacritics for accent-insensitive search.
 */
export function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}
