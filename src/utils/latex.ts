/**
 * Normalize LaTeX expressions before KaTeX rendering:
 * - Force \lim\limits_ so bounds stack below lim
 * - Upgrade \vec{...} to \overrightarrow{...} for crisp long vector arrows
 */
export function normalizeTex(tex: string): string {
  let out = tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
  // Replace \vec{X} with \overrightarrow{X} (avoid touching \overrightarrow)
  out = out.replace(/\\vec\s*\{([^}]+)\}/g, '\\overrightarrow{$1}');
  return out;
}

/**
 * Convert common plain-text math shortcuts typed by students into LaTeX
 * for the AI Tutor formula composer.
 */
export function plainMathToLatex(input: string): string {
  let s = input;
  // sqrt(...) -> \sqrt{...}
  s = s.replace(/\bsqrt\(([^()]+)\)/gi, '\\sqrt{$1}');
  // comparison shortcuts
  s = s.replace(/>=/g, '\\ge ').replace(/<=/g, '\\le ').replace(/!=/g, '\\ne ');
  // pi, delta, perp
  s = s.replace(/<=>/g, '\\iff ').replace(/=>/g, '\\Rightarrow ');
  return s;
}
