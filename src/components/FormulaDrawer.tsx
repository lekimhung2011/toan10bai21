import React from 'react';
import { Printer, Volume2, X } from 'lucide-react';
import { FORMULA_SHEET, UI_STRINGS } from '../data/lessonData';
import { MathFormula } from './RichText';
import { CopyButton } from './CopyButton';
import { speakText } from '../utils/speech';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: 'vi' | 'en';
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({ open, onClose, lang }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={UI_STRINGS.formulaSheet[lang]}>
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="print-formula-sheet relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800 no-print">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{lang === 'vi' ? 'In / Lưu PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <h2 className="hidden text-xl font-bold text-slate-900 print:block">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>

          {FORMULA_SHEET.map((grp, gi) => (
            <section
              key={gi}
              className="print-formula-card rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {grp.group[lang]}
              </h3>
              <div className="space-y-3">
                {grp.rows.map((row, ri) => (
                  <div
                    key={ri}
                    className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                        <span>{row.name[lang]}</span>
                        {lang === 'en' && (
                          <button
                            type="button"
                            onClick={() => speakText(row.name.en)}
                            aria-label={`Listen to ${row.name.en}`}
                            className="no-print inline-flex h-7 w-7 items-center justify-center rounded-md text-sky-700 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950/60"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <CopyButton
                        text={row.tex[lang]}
                        label={lang === 'vi' ? 'Chép LaTeX' : 'Copy LaTeX'}
                        copiedLabel={lang === 'vi' ? 'Đã chép' : 'Copied'}
                        className="no-print"
                      />
                    </div>
                    <MathFormula tex={row.tex[lang]} display />
                    {row.note[lang] && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.note[lang]}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
};
