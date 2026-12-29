/**
 * Normalize IPA phonetic strings so mobile browsers render them reliably
 * without missing-glyph boxes or displaced combining marks.
 */
export function normalizeIpa(raw: string): string {
  return raw
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ɚ/g, 'ər')
    .replace(/ɝ/g, 'ɜr');
}
