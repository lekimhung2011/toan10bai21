import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Shuffle, X } from 'lucide-react';
import { QUIZ, UI_STRINGS, type Lv } from '../../data/lessonData';
import { RichText } from '../RichText';
import { ListenBar } from '../ListenControl';
import { fmtPlain, parseNumberInput } from '../../utils/math';

interface PracticeTabProps {
  lang: 'vi' | 'en';
}

function lvLabel(lv: Lv, lang: 'vi' | 'en'): string {
  if (lv === 'nb') return UI_STRINGS.lv_nb[lang];
  if (lv === 'th') return UI_STRINGS.lv_th[lang];
  return UI_STRINGS.lv_vd[lang];
}

function scoreTfBlock(correctCount: number): number {
  if (correctCount === 4) return 1.0;
  if (correctCount === 3) return 0.5;
  if (correctCount === 2) return 0.25;
  if (correctCount === 1) return 0.1;
  return 0;
}

function shuffleOrder(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function checkShortAnswer(input: string, canonical: string, accepted: string[]): boolean {
  const norm = (s: string) => s.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.').toLowerCase();
  const userNorm = norm(input);
  if (!userNorm) return false;
  if (accepted.some((a) => norm(a) === userNorm)) return true;

  const userNum = parseNumberInput(input);
  if (userNum === null) return false;
  const targets = [canonical, ...accepted].map(parseNumberInput).filter((v): v is number => v !== null);
  return targets.some((t) => Math.abs(userNum - t) <= 0.01 + 1e-9);
}

export const PracticeTab: React.FC<PracticeTabProps> = ({ lang }) => {
  // Part I state
  const [instantMode, setInstantMode] = useState(false);
  const [mcOrders, setMcOrders] = useState<Record<string, number[]>>(() =>
    Object.fromEntries(QUIZ.multipleChoice.map((q) => [q.id, [0, 1, 2, 3]])),
  );
  const [mcAnswers, setMcAnswers] = useState<Record<string, number>>({});
  const [mcSubmitted, setMcSubmitted] = useState(false);

  // Part II state
  const [tfAnswers, setTfAnswers] = useState<Record<string, Record<number, boolean>>>({});
  const [tfSubmitted, setTfSubmitted] = useState<Record<string, boolean>>({});

  // Part III state
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  const handleShuffle = () => {
    setMcOrders(Object.fromEntries(QUIZ.multipleChoice.map((q) => [q.id, shuffleOrder(4)])));
    setMcAnswers({});
    setMcSubmitted(false);
  };

  const handleResetAll = () => {
    setMcAnswers({});
    setMcSubmitted(false);
    setTfAnswers({});
    setTfSubmitted({});
    setSaInputs({});
    setSaChecked({});
  };

  // Totals
  const part1Score = useMemo(() => {
    let correct = 0;
    for (const q of QUIZ.multipleChoice) {
      if ((mcSubmitted || instantMode) && mcAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    }
    return { correct, score: correct * 0.25, max: QUIZ.multipleChoice.length * 0.25 };
  }, [mcAnswers, mcSubmitted, instantMode]);

  const part2Score = useMemo(() => {
    let total = 0;
    const perBlock: Record<string, { right: number; pts: number }> = {};
    for (const block of QUIZ.trueFalse) {
      let right = 0;
      block.statements.forEach((st, idx) => {
        if (tfSubmitted[block.id] && tfAnswers[block.id]?.[idx] === st.isTrue) {
          right++;
        }
      });
      const pts = tfSubmitted[block.id] ? scoreTfBlock(right) : 0;
      perBlock[block.id] = { right, pts };
      total += pts;
    }
    return { total, perBlock, max: QUIZ.trueFalse.length * 1.0 };
  }, [tfAnswers, tfSubmitted]);

  const part3Score = useMemo(() => {
    let right = 0;
    const perItem: Record<string, boolean> = {};
    for (const sa of QUIZ.shortAnswer) {
      const ok = saChecked[sa.id]
        ? checkShortAnswer(saInputs[sa.id] || '', sa.answer, sa.acceptedAnswers)
        : false;
      perItem[sa.id] = ok;
      if (ok) right++;
    }
    return { right, perItem, score: right * 0.5, max: QUIZ.shortAnswer.length * 0.5 };
  }, [saInputs, saChecked]);

  const totalEarned = part1Score.score + part2Score.total + part3Score.score;
  const totalMax = part1Score.max + part2Score.max + part3Score.max; // 1.5 + 2.0 + 2.0 = 5.5
  const scaled10 = totalMax > 0 ? (totalEarned / totalMax) * 10 : 0;

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            {UI_STRINGS.tab4[lang]}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Phần I (6 câu × 0,25đ) · Phần II (2 câu × 1đ) · Phần III (4 câu × 0,5đ) · Quy thang 10'
              : 'Part I (6 × 0.25) · Part II (2 × 1.0) · Part III (4 × 0.5) · Scaled to 10'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}</span>
        </button>
      </section>

      {/* PART I: Multiple Choice */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {UI_STRINGS.part1[lang]}
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={instantMode}
                onChange={(e) => setInstantMode(e.target.checked)}
                className="h-4 w-4 accent-sky-700"
              />
              <span>{lang === 'vi' ? 'Báo ngay khi chọn' : 'Instant feedback'}</span>
            </label>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{lang === 'vi' ? 'Xáo đáp án' : 'Shuffle options'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {QUIZ.multipleChoice.map((q, qIdx) => {
            const order = mcOrders[q.id] || [0, 1, 2, 3];
            const chosen = mcAnswers[q.id];
            const reveal = mcSubmitted || (instantMode && chosen !== undefined);

            return (
              <article
                key={q.id}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{lang === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lvLabel(q.lv, lang)}</span>
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  <RichText text={q.question[lang]} />
                </div>

                {lang === 'en' && (
                  <ListenBar
                    text={q.question.en}
                    label={UI_STRINGS.listenProblem.en}
                    stopLabel={UI_STRINGS.stop.en}
                  />
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  {order.map((origIdx, dispIdx) => {
                    const letter = String.fromCharCode(65 + dispIdx);
                    const isSelected = chosen === origIdx;
                    const isCorrect = origIdx === q.correctIndex;
                    let cls =
                      'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-200 dark:hover:bg-slate-800';
                    if (reveal) {
                      if (isCorrect) {
                        cls =
                          'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200';
                      } else if (isSelected && !isCorrect) {
                        cls =
                          'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200';
                      }
                    } else if (isSelected) {
                      cls =
                        'border-sky-500 bg-sky-50 text-sky-950 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-100';
                    }

                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={mcSubmitted}
                        onClick={() => setMcAnswers((prev) => ({ ...prev, [q.id]: origIdx }))}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors ${cls}`}
                      >
                        <span className="flex items-baseline gap-2">
                          <strong className="font-mono text-xs">{letter}.</strong>
                          <RichText text={q.options[origIdx][lang]} inline />
                        </span>
                        {reveal && isCorrect && (
                          <Check className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                        )}
                        {reveal && isSelected && !isCorrect && (
                          <X className="h-4 w-4 shrink-0 text-rose-700 dark:text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {reveal && (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                    <div className="font-semibold">
                      {chosen === q.correctIndex ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]}`}
                    </div>
                    <RichText text={q.explanation[lang]} />
                    {lang === 'en' && (
                      <ListenBar
                        text={q.explanation.en}
                        label={UI_STRINGS.listenSolution.en}
                        stopLabel={UI_STRINGS.stop.en}
                      />
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMcSubmitted(true)}
            className="min-h-[42px] rounded-xl bg-sky-700 px-5 py-2 text-sm font-medium text-white hover:bg-sky-800 dark:bg-sky-600"
          >
            {UI_STRINGS.submit[lang]} ({UI_STRINGS.part1[lang].split('.')[0]})
          </button>
          {(mcSubmitted || instantMode) && (
            <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              {part1Score.correct}/{QUIZ.multipleChoice.length} → {fmtPlain(part1Score.score, 2, lang)}/{fmtPlain(part1Score.max, 2, lang)}
            </span>
          )}
        </div>
      </section>

      {/* PART II: True / False */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          {UI_STRINGS.part2[lang]}
        </h3>

        {QUIZ.trueFalse.map((block, bIdx) => {
          const submitted = Boolean(tfSubmitted[block.id]);
          const res = part2Score.perBlock[block.id];
          return (
            <article
              key={block.id}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{lang === 'vi' ? `Câu ${bIdx + 1}` : `Question ${bIdx + 1}`}</span>
                <span aria-hidden="true">·</span>
                <span>{lvLabel(block.lv, lang)}</span>
              </div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                <RichText text={block.stem[lang]} />
              </div>

              {lang === 'en' && (
                <ListenBar
                  text={block.stem.en}
                  label={UI_STRINGS.listenProblem.en}
                  stopLabel={UI_STRINGS.stop.en}
                />
              )}

              <div className="space-y-2.5">
                {block.statements.map((st, sIdx) => {
                  const chosen = tfAnswers[block.id]?.[sIdx];
                  const isRight = submitted && chosen === st.isTrue;
                  const letter = String.fromCharCode(97 + sIdx);

                  return (
                    <div
                      key={sIdx}
                      className={`space-y-2 rounded-xl border p-3.5 ${
                        submitted
                          ? isRight
                            ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/30'
                            : 'border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/30'
                          : 'border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-800/30'
                      }`}
                    >
                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-baseline gap-2 text-sm text-slate-800 dark:text-slate-200">
                          <strong className="font-mono text-xs">{letter})</strong>
                          <RichText text={st.text[lang]} />
                        </div>
                        <div className="flex shrink-0 gap-2">
                          {[true, false].map((val) => (
                            <button
                              key={String(val)}
                              type="button"
                              disabled={submitted}
                              onClick={() =>
                                setTfAnswers((prev) => ({
                                  ...prev,
                                  [block.id]: { ...prev[block.id], [sIdx]: val },
                                }))
                              }
                              className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                chosen === val
                                  ? 'border-sky-600 bg-sky-700 text-white dark:bg-sky-600'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                              }`}
                            >
                              {val ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]}
                            </button>
                          ))}
                        </div>
                      </div>

                      {submitted && (
                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          <strong className={isRight ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                            {isRight ? '✓ ' : '✗ '}
                            {st.isTrue ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]} ·{' '}
                          </strong>
                          <RichText text={st.explanation[lang]} inline />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTfSubmitted((prev) => ({ ...prev, [block.id]: true }))}
                  className="min-h-[40px] rounded-xl bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800 dark:bg-sky-600"
                >
                  {UI_STRINGS.submit[lang]}
                </button>
                {submitted && (
                  <>
                    <span className="text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                      {lang === 'vi'
                        ? `Bạn đúng ${res.right}/4 ý → ${fmtPlain(res.pts, 2, lang)} điểm`
                        : `You got ${res.right}/4 right → ${fmtPlain(res.pts, 2, lang)} pts`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTfSubmitted((prev) => ({ ...prev, [block.id]: false }));
                        setTfAnswers((prev) => ({ ...prev, [block.id]: {} }));
                      }}
                      className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {UI_STRINGS.retry[lang]}
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* PART III: Short Answer */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          {UI_STRINGS.part3[lang]}
        </h3>

        <div className="grid gap-4 md:grid-cols-2">
          {QUIZ.shortAnswer.map((sa, idx) => {
            const checked = Boolean(saChecked[sa.id]);
            const ok = part3Score.perItem[sa.id];

            return (
              <article
                key={sa.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>{lang === 'vi' ? `Câu ${idx + 1}` : `Question ${idx + 1}`}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lvLabel(sa.lv, lang)}</span>
                  </div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    <RichText text={sa.question[lang]} />
                  </div>
                  {lang === 'en' && (
                    <ListenBar
                      text={sa.question.en}
                      label={UI_STRINGS.listenProblem.en}
                      stopLabel={UI_STRINGS.stop.en}
                    />
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={saInputs[sa.id] || ''}
                      onChange={(e) => setSaInputs((prev) => ({ ...prev, [sa.id]: e.target.value }))}
                      placeholder={UI_STRINGS.yourAnswer[lang]}
                      className="min-h-[42px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setSaChecked((prev) => ({ ...prev, [sa.id]: true }))}
                      className="min-h-[42px] rounded-xl bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800 dark:bg-sky-600 whitespace-nowrap"
                    >
                      {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                    </button>
                  </div>

                  {checked && (
                    <div
                      className={`space-y-1.5 rounded-xl border p-3 text-xs ${
                        ok
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span>{ok ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]} (${sa.answer})`}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSaChecked((prev) => ({ ...prev, [sa.id]: false }));
                            setSaInputs((prev) => ({ ...prev, [sa.id]: '' }));
                          }}
                          className="underline"
                        >
                          {UI_STRINGS.retry[lang]}
                        </button>
                      </div>
                      <RichText text={sa.explanation[lang]} />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Final Score Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {lang === 'vi' ? 'Tổng kết điểm' : 'Score summary'}
            </h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums dark:text-slate-400">
              <span>
                {lang === 'vi' ? 'Phần I:' : 'Part I:'} {fmtPlain(part1Score.score, 2, lang)}/{fmtPlain(part1Score.max, 2, lang)}
              </span>
              <span>
                {lang === 'vi' ? 'Phần II:' : 'Part II:'} {fmtPlain(part2Score.total, 2, lang)}/{fmtPlain(part2Score.max, 2, lang)}
              </span>
              <span>
                {lang === 'vi' ? 'Phần III:' : 'Part III:'} {fmtPlain(part3Score.score, 2, lang)}/{fmtPlain(part3Score.max, 2, lang)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Quy về thang 10' : 'Score out of 10'}
              </div>
              <div className="font-mono text-2xl font-bold tabular-nums text-sky-700 dark:text-sky-400">
                {fmtPlain(scaled10, 2, lang)} / 10
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
