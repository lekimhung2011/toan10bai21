import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Eye,
  HelpCircle,
  Lightbulb,
  MessageSquare,
} from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS, type Level, type SgkItem } from '../../data/lessonData';
import { RichText } from '../RichText';
import { PlotView } from '../CoordPlane';
import { ListenBar } from '../ListenControl';

interface TextbookTabProps {
  lang: 'vi' | 'en';
  understoodIds: string[];
  onToggleUnderstood: (id: string) => void;
  onTryCanvas: (sectionId: string, itemId: string) => void;
  onAskTutor: (item: SgkItem) => void;
}

const KIND_LABELS: Record<SgkItem['kind'], { vi: string; en: string }> = {
  hd: { vi: 'Hoạt động', en: 'Activity' },
  vd: { vi: 'Ví dụ', en: 'Example' },
  lt: { vi: 'Luyện tập', en: 'Practice' },
  vdung: { vi: 'Vận dụng', en: 'Application' },
  bt: { vi: 'Bài tập', en: 'Exercise' },
};

const PAGES = [43, 44, 45, 46, 47];

export const TextbookTab: React.FC<TextbookTabProps> = ({
  lang,
  understoodIds,
  onToggleUnderstood,
  onTryCanvas,
  onAskTutor,
}) => {
  const [pageFilter, setPageFilter] = useState<'all' | number>('all');
  const [kindFilter, setKindFilter] = useState<'all' | SgkItem['kind']>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | Level>('all');

  const [hintSteps, setHintSteps] = useState<Record<string, number>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openPlots, setOpenPlots] = useState<Record<string, boolean>>({});
  const [activeSolLine, setActiveSolLine] = useState<Record<string, number | null>>({});

  const isTeacher = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }, []);

  const filtered = useMemo(() => {
    return SGK_ITEMS.filter((item) => {
      if (pageFilter !== 'all' && item.page !== pageFilter) return false;
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      return true;
    });
  }, [pageFilter, kindFilter, levelFilter]);

  const groupedByPage = useMemo(() => {
    const groups: Array<{ page: number; items: SgkItem[] }> = [];
    for (const p of PAGES) {
      const items = filtered.filter((it) => it.page === p);
      if (items.length > 0) groups.push({ page: p, items });
    }
    return groups;
  }, [filtered]);

  const progressPct = Math.round((understoodIds.length / SGK_ITEMS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Progress & Filters */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {UI_STRINGS.tab3[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {SGK_ITEMS.length} {lang === 'vi' ? 'mục · Trang 43 → 47' : 'items · Pages 43 → 47'}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {understoodIds.length}/{SGK_ITEMS.length} ({progressPct}%)
            </div>
            <div className="mt-1 h-2 w-36 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-3 pt-1 sm:grid-cols-3">
          {/* Page filter */}
          <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{UI_STRINGS.page[lang]}</span>
            <select
              value={String(pageFilter)}
              onChange={(e) => setPageFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">{lang === 'vi' ? 'Tất cả trang' : 'All pages'}</option>
              {PAGES.map((p) => (
                <option key={p} value={p}>
                  {UI_STRINGS.page[lang]} {p}
                </option>
              ))}
            </select>
          </label>

          {/* Kind filter */}
          <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{lang === 'vi' ? 'Loại mục' : 'Type'}</span>
            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as 'all' | SgkItem['kind'])}
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">{lang === 'vi' ? 'Tất cả loại' : 'All types'}</option>
              {(Object.keys(KIND_LABELS) as SgkItem['kind'][]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k][lang]}
                </option>
              ))}
            </select>
          </label>

          {/* Level filter */}
          <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{lang === 'vi' ? 'Mức độ' : 'Level'}</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'all' | Level)}
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">{lang === 'vi' ? 'Tất cả mức độ' : 'All levels'}</option>
              <option value="basic">{UI_STRINGS.level_basic[lang]}</option>
              <option value="standard">{UI_STRINGS.level_standard[lang]}</option>
              <option value="advanced">{UI_STRINGS.level_advanced[lang]}</option>
            </select>
          </label>
        </div>
      </section>

      {/* Grouped by page strictly 43 -> 47 */}
      {groupedByPage.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          {lang === 'vi' ? 'Không có mục nào phù hợp bộ lọc.' : 'No textbook items match your filters.'}
        </div>
      ) : (
        groupedByPage.map((group) => (
          <section key={group.page} className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <span>{UI_STRINGS.page[lang]} {group.page}</span>
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            </h3>

            {group.items.map((item) => {
              const hintLines = item.hint[lang].split('\n').filter(Boolean);
              const revealedCount = hintSteps[item.id] ?? 0;
              const solLines = item.solution[lang].split('\n').filter(Boolean);
              const showSol = Boolean(openSolutions[item.id]);
              const showPlot = Boolean(openPlots[item.id]);
              const isUnderstood = understoodIds.includes(item.id);
              const levelLabel =
                item.level === 'basic'
                  ? UI_STRINGS.level_basic[lang]
                  : item.level === 'standard'
                    ? UI_STRINGS.level_standard[lang]
                    : UI_STRINGS.level_advanced[lang];

              return (
                <article
                  key={item.id}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  {/* Clean typographic header (zero-pill metadata) */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span>{KIND_LABELS[item.kind][lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{UI_STRINGS.page[lang]} {item.page}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            item.level === 'advanced'
                              ? 'text-rose-700 dark:text-rose-400'
                              : item.level === 'standard'
                                ? 'text-sky-700 dark:text-sky-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                          }
                        >
                          {levelLabel}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                        {item.name[lang]}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleUnderstood(item.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        isUnderstood
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {lang === 'vi'
                          ? isUnderstood
                            ? 'Đã hiểu bài này'
                            : 'Tôi đã hiểu bài này'
                          : isUnderstood
                            ? 'Understood'
                            : 'Mark understood'}
                      </span>
                    </button>
                  </div>

                  {/* Problem statement */}
                  <div className="text-sm text-slate-800 dark:text-slate-200">
                    <RichText text={item.problem[lang]} />
                  </div>

                  {lang === 'en' && (
                    <ListenBar
                      text={item.problem.en}
                      label={UI_STRINGS.listenProblem.en}
                      stopLabel={UI_STRINGS.stop.en}
                    />
                  )}

                  {/* Teacher note only if ?teacher=1 */}
                  {isTeacher && item.teacherNote && (
                    <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
                      <strong>Teacher note: </strong>
                      {item.teacherNote}
                    </div>
                  )}

                  {/* Action row */}
                  <div className="flex flex-wrap gap-2">
                    {revealedCount < hintLines.length && (
                      <button
                        type="button"
                        onClick={() =>
                          setHintSteps((prev) => ({
                            ...prev,
                            [item.id]: Math.min(hintLines.length, (prev[item.id] ?? 0) + 1),
                          }))
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>
                          {revealedCount === 0
                            ? UI_STRINGS.hint[lang]
                            : `${UI_STRINGS.nextHint[lang]} (${revealedCount}/${hintLines.length})`}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutions((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>
                        {showSol
                          ? lang === 'vi'
                            ? 'Ẩn lời giải'
                            : 'Hide solution'
                          : UI_STRINGS.solution[lang]}
                      </span>
                    </button>

                    {item.plots && item.plots.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenPlots((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>
                          {showPlot
                            ? lang === 'vi'
                              ? 'Ẩn hình'
                              : 'Hide figure'
                            : lang === 'vi'
                              ? 'Xem hình'
                              : 'View figure'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onTryCanvas(item.sectionId, item.id)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>{lang === 'vi' ? 'Thử trên canvas' : 'Try on canvas'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAskTutor(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{lang === 'vi' ? 'Hỏi gia sư' : 'Ask tutor'}</span>
                    </button>
                  </div>

                  {/* Revealed Hint Steps */}
                  {revealedCount > 0 && (
                    <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                      {hintLines.slice(0, revealedCount).map((line, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                            {idx + 1}.
                          </span>
                          <RichText text={line} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Full Solution */}
                  {showSol && (
                    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4 text-sm text-slate-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-slate-100">
                      {lang === 'en' && (
                        <ListenBar
                          text={item.solution.en}
                          label={UI_STRINGS.listenSolution.en}
                          stopLabel={UI_STRINGS.stop.en}
                          onActiveLineChange={(idx) =>
                            setActiveSolLine((prev) => ({ ...prev, [item.id]: idx }))
                          }
                        />
                      )}
                      <div className="space-y-1.5">
                        {solLines.map((line, idx) => (
                          <div
                            key={idx}
                            className={`rounded-lg px-2 py-1 transition-colors ${
                              activeSolLine[item.id] === idx
                                ? 'bg-sky-100 dark:bg-sky-900/60'
                                : ''
                            }`}
                          >
                            <RichText text={line} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Plot Figure */}
                  {showPlot && item.plots && item.plots.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {item.plots.map((pl, pi) => (
                        <div key={pi} className="space-y-1.5">
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {pl.title[lang]}
                          </div>
                          <PlotView plot={pl} lang={lang} height={280} />
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        ))
      )}
    </div>
  );
};
