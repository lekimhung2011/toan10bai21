import React, { useEffect } from 'react';
import { AlertTriangle, BookOpen, Lightbulb } from 'lucide-react';
import { FORMULA_SHEET, LESSON_META, THEORY_SECTIONS, UI_STRINGS } from '../../data/lessonData';
import { MathFormula, RichText } from '../RichText';
import { ListenBar } from '../ListenControl';
import {
  CircleEqCanvas,
  GeneralFormCanvas,
  PoolMinCanvas,
  TangentCanvas,
  ThreePointsCanvas,
  type CanvasPreset,
} from '../TheoryCanvases';

interface TheoryTabProps {
  lang: 'vi' | 'en';
  canvasPreset: CanvasPreset | null;
  onOpenFormulas: () => void;
}

export const TheoryTab: React.FC<TheoryTabProps> = ({ lang, canvasPreset, onOpenFormulas }) => {
  useEffect(() => {
    if (!canvasPreset) return;
    const el = document.getElementById(`theory-${canvasPreset.sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [canvasPreset]);

  const renderCanvas = (canvasKey: string) => {
    switch (canvasKey) {
      case 'circle-eq':
        return <CircleEqCanvas lang={lang} preset={canvasPreset} />;
      case 'general-form':
        return <GeneralFormCanvas lang={lang} preset={canvasPreset} />;
      case 'three-points':
        return <ThreePointsCanvas lang={lang} preset={canvasPreset} />;
      case 'pool-min':
        return <PoolMinCanvas lang={lang} preset={canvasPreset} />;
      case 'tangent':
        return <TangentCanvas lang={lang} preset={canvasPreset} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Lesson Overview Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{LESSON_META.chapter[lang]}</span>
            <span aria-hidden="true">·</span>
            <span>{LESSON_META.book[lang]}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 text-balance dark:text-slate-50 sm:text-3xl">
            {LESSON_META.title[lang]}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'Câu hỏi mở đầu: ' : 'Opening question: '}
            </strong>
            {LESSON_META.openingQuestion[lang]}
          </p>
        </div>

        <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 dark:border-slate-800 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Thuật ngữ trọng tâm' : 'Key terms'}
            </h3>
            <p className="text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
              {LESSON_META.terms.map((t) => t[lang]).join(' · ')}
            </p>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Kỹ năng cần đạt' : 'Skills you will practice'}
            </h3>
            <ul className="space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {LESSON_META.skills.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600 dark:bg-sky-400" aria-hidden="true" />
                  <span>{s[lang]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Compact Key Formula Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-700 dark:text-sky-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.formulaSheet[lang]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenFormulas}
            className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            {lang === 'vi' ? 'Mở bảng đầy đủ →' : 'Open full sheet →'}
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {FORMULA_SHEET.map((grp, gi) => (
            <div
              key={gi}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <h4 className="mb-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {grp.group[lang]}
              </h4>
              <div className="space-y-2.5">
                {grp.rows.map((row, ri) => (
                  <div key={ri} className="space-y-0.5">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {row.name[lang]}
                    </div>
                    <MathFormula tex={row.tex[lang]} display />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Interactive Theory Sections */}
      <div className="space-y-6">
        {THEORY_SECTIONS.map((sec, idx) => {
          const allTheoryText = sec.theory.map((t) => t.en).join('\n');
          return (
            <article
              key={sec.id}
              id={`theory-${sec.id}`}
              className="scroll-mt-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 sm:text-xl">
                  {idx + 1}. {sec.title[lang]}
                </h3>
                <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {UI_STRINGS.page[lang]} {sec.pages}
                </span>
              </div>

              {/* Quick idea */}
              <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm text-sky-950 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" />
                <div className="math-prose">
                  <strong className="font-semibold">{UI_STRINGS.simple[lang]}: </strong>
                  {sec.simple[lang]}
                </div>
              </div>

              {/* Core theory */}
              <div className="space-y-2.5 text-sm text-slate-800 dark:text-slate-200">
                {sec.theory.map((block, bi) => (
                  <RichText key={bi} text={block[lang]} />
                ))}
              </div>

              {lang === 'en' && (
                <ListenBar
                  text={allTheoryText}
                  label="Listen to section"
                  stopLabel={UI_STRINGS.stop.en}
                />
              )}

              {/* Watch out / Pitfall */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <div className="math-prose">
                  <strong className="font-semibold">{UI_STRINGS.pitfall[lang]}: </strong>
                  <RichText text={sec.pitfall[lang]} inline />
                </div>
              </div>

              {/* Interactive Canvas */}
              <div className="pt-2">{renderCanvas(sec.canvas)}</div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
