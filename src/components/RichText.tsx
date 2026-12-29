import React from 'react';
import katex from 'katex';
import { normalizeTex } from '../utils/latex';

interface MathProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/**
 * Renders a KaTeX expression safely.
 * Inline formulas are mounted in a plain inline <span> (never overflow-hidden/inline-block)
 * so subscripts and descenders are never clipped and baseline stays aligned with prose.
 */
export const MathFormula: React.FC<MathProps> = ({ tex, display = false, className = '' }) => {
  const normalized = normalizeTex(tex);
  let html = '';
  let failed = false;

  try {
    html = katex.renderToString(normalized, {
      displayMode: display,
      throwOnError: true,
      strict: false,
      trust: false,
    });
  } catch {
    failed = true;
    try {
      html = katex.renderToString(normalized, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      html = '';
    }
  }

  if (failed && !html) {
    return (
      <span className={`font-mono text-rose-500 dark:text-rose-400 ${className}`}>
        {tex}
      </span>
    );
  }

  if (display) {
    return (
      <div className={`math-block-scroll ${className}`}>
        <span dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  }

  return (
    <span
      className={`math-inline ${failed ? 'text-rose-500 dark:text-rose-400' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

type Token =
  | { type: 'text'; value: string }
  | { type: 'inline-math'; value: string }
  | { type: 'block-math'; value: string };

function tokenizeInline(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let buf = '';

  const flush = () => {
    if (buf) {
      tokens.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < line.length) {
    // Escaped dollar \$
    if (line[i] === '\\' && line[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }
    // Block math $$...$$
    if (line[i] === '$' && line[i + 1] === '$') {
      const end = line.indexOf('$$', i + 2);
      if (end !== -1) {
        flush();
        tokens.push({ type: 'block-math', value: line.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    // Inline math $...$
    if (line[i] === '$') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && line[j + 1] === '$') {
          j += 2;
          continue;
        }
        if (line[j] === '$') break;
        j++;
      }
      if (j < line.length && line[j] === '$') {
        flush();
        tokens.push({ type: 'inline-math', value: line.slice(i + 1, j) });
        i = j + 1;
        continue;
      }
    }
    buf += line[i];
    i++;
  }
  flush();
  return tokens;
}

function renderInlineTokens(text: string, keyPrefix: string): React.ReactNode {
  const tokens = tokenizeInline(text);
  return tokens.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (tok.type === 'block-math') {
      return <MathFormula key={key} tex={tok.value} display />;
    }
    if (tok.type === 'inline-math') {
      return <MathFormula key={key} tex={tok.value} display={false} />;
    }
    // Render minimal markdown bold (**...**) inside plain text
    const parts = tok.value.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={key}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={pIdx} className="font-semibold">{part.slice(2, -2)}</strong>;
          }
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        })}
      </React.Fragment>
    );
  });
}

interface RichTextProps {
  text: string;
  className?: string;
  inline?: boolean;
}

/**
 * Renders bilingual rich text supporting:
 * - $$...$$ block math (horizontally scrollable container)
 * - $...$ inline math (plain inline span, no clipping)
 * - Escaped \$ literal dollars
 * - Markdown tables (consecutive lines starting with |)
 * - Real newlines as distinct paragraphs
 */
export const RichText: React.FC<RichTextProps> = ({ text, className = '', inline = false }) => {
  if (inline) {
    return (
      <span className={`math-prose ${className}`}>
        {renderInlineTokens(text.replace(/\n/g, ' '), 'inl')}
      </span>
    );
  }

  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Check for multi-line table starting with |
    if (trimmed.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const parsedRows = tableLines
        .map((l) =>
          l
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((c) => c.trim()),
        )
        .filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));

      if (parsedRows.length > 0) {
        const [header, ...bodyRows] = parsedRows;
        blocks.push(
          <div
            key={`tbl-${i}`}
            className="my-2 w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700"
          >
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800/80">
                <tr>
                  {header.map((cell, ci) => (
                    <th
                      key={ci}
                      className="border-b border-slate-200 px-3 py-2 font-semibold text-slate-900 dark:border-slate-700 dark:text-slate-100"
                    >
                      {renderInlineTokens(cell, `th-${i}-${ci}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, ri) => (
                  <tr
                    key={ri}
                    className="border-b border-slate-100 last:border-b-0 dark:border-slate-800"
                  >
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className="px-3 py-2 text-slate-700 dark:text-slate-300"
                      >
                        {renderInlineTokens(cell, `td-${i}-${ri}-${ci}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
      continue;
    }

    // Check for multi-line block math starting with $$
    if (trimmed.startsWith('$$') && (!trimmed.endsWith('$$') || trimmed.length === 2)) {
      const mathBuf: string[] = [trimmed.slice(2)];
      i++;
      while (i < lines.length) {
        const l = lines[i].trim();
        if (l.endsWith('$$')) {
          mathBuf.push(l.slice(0, -2));
          i++;
          break;
        }
        mathBuf.push(l);
        i++;
      }
      blocks.push(<MathFormula key={`bm-${i}`} tex={mathBuf.join('\n')} display />);
      continue;
    }

    // Pure single-line block math
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
      blocks.push(
        <MathFormula key={`bm-s-${i}`} tex={trimmed.slice(2, -2)} display />,
      );
      i++;
      continue;
    }

    // Regular paragraph line (may contain inline or inline block math)
    blocks.push(
      <div key={`p-${i}`} className="math-prose">
        {renderInlineTokens(rawLine, `ln-${i}`)}
      </div>,
    );
    i++;
  }

  return <div className={`space-y-1.5 ${className}`}>{blocks}</div>;
};
