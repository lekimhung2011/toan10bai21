import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, CircleOff, RotateCcw } from 'lucide-react';
import { CoordPlane } from './CoordPlane';
import { MathFormula } from './RichText';
import { circumcircle, fmtNum, formatCircleEq, formatGeneralCircleEq, formatLineEq } from '../utils/math';

export interface CanvasPreset {
  sectionId: string;
  itemId: string;
  stamp: number;
}

interface SharedCanvasProps {
  lang: 'vi' | 'en';
  preset?: CanvasPreset | null;
}

const snap = (v: number, step = 0.5) => Math.round(v / step) * step;

/* ==================== 1. circle-eq ==================== */
export const CircleEqCanvas: React.FC<SharedCanvasProps> = ({ lang, preset }) => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(-3);
  const [r, setR] = useState(4);
  const [angle, setAngle] = useState(35); // degrees for M on circle
  const [viewKey, setViewKey] = useState(0);

  const applyPreset = (na: number, nb: number, nr: number, nAngle = 35) => {
    setA(na);
    setB(nb);
    setR(nr);
    setAngle(nAngle);
    setViewKey((k) => k + 1);
  };

  useEffect(() => {
    if (!preset || preset.sectionId !== 'muc-1') return;
    if (preset.itemId === 'vd1') applyPreset(2, -3, 4, 30);
    else if (preset.itemId === 'lt1') applyPreset(-2, 4, Math.round(Math.sqrt(7) * 100) / 100, 45);
    else if (preset.itemId === 'bt-7-13') applyPreset(-3, 3, 6, 30);
  }, [preset]);

  const mx = a + r * Math.cos((angle * Math.PI) / 180);
  const my = b + r * Math.sin((angle * Math.PI) / 180);

  const handleDrag = (id: string, wx: number, wy: number) => {
    if (id === 'I') {
      setA(Math.max(-8, Math.min(8, snap(wx, 0.5))));
      setB(Math.max(-8, Math.min(8, snap(wy, 0.5))));
    } else if (id === 'M') {
      const deg = (Math.atan2(wy - b, wx - a) * 180) / Math.PI;
      setAngle(deg);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => applyPreset(2, -3, 4, 30)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Ví dụ 1' : 'Example 1'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(-3, 3, 6, 30)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Bài 7.13' : 'Exercise 7.13'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(2, -3, 4, 35)}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <CoordPlane
          initialXRange={[a - Math.max(6, r + 2), a + Math.max(6, r + 2)]}
          initialYRange={[b - Math.max(6, r + 2), b + Math.max(6, r + 2)]}
          viewKey={viewKey}
          aspectHeight={300}
          lang={lang}
          ariaLabel="Interactive circle equation plane"
          onDragPoint={handleDrag}
          circles={[{ cx: a, cy: b, r, color: '#0284c7', label: '(C)' }]}
          segments={[
            { x1: a, y1: b, x2: mx, y2: my, color: '#059669', label: `R = ${r.toFixed(1).replace(/\.0$/, '')}` },
          ]}
          points={[
            { id: 'I', x: a, y: b, draggable: true, color: '#0284c7', label: `I(${a}; ${b})`, labelOffset: [8, 16] },
            { id: 'M', x: mx, y: my, draggable: true, color: '#e11d48', label: `M(${mx.toFixed(1)}; ${my.toFixed(1)})` },
          ]}
        />

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>{lang === 'vi' ? 'Bán kính R' : 'Radius R'}</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                  {lang === 'vi' ? r.toFixed(1).replace('.', ',') : r.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={8}
                step={0.5}
                value={r}
                onChange={(e) => setR(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label="Radius R"
              />
            </div>

            <div className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Phương trình đường tròn' : 'Circle equation'}
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <MathFormula tex={formatCircleEq(a, b, r * r, lang)} display />
              </div>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-400 math-prose">
              <MathFormula
                tex={`IM = \\sqrt{(${fmtNum(mx, 1, lang)} - (${fmtNum(a, 1, lang)}))^2 + (${fmtNum(my, 1, lang)} - (${fmtNum(b, 1, lang)}))^2} = ${fmtNum(r, 2, lang)} = R`}
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Kéo điểm tâm I hoặc điểm M trên đường tròn để quan sát sự thay đổi.'
              : 'Drag center I or point M around the circle to see the equation update live.'}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ==================== 2. general-form ==================== */
export const GeneralFormCanvas: React.FC<SharedCanvasProps> = ({ lang, preset }) => {
  const [a, setA] = useState(-3);
  const [b, setB] = useState(2);
  const [c, setC] = useState(2);
  const [viewKey, setViewKey] = useState(0);

  const applyPreset = (na: number, nb: number, nc: number) => {
    setA(na);
    setB(nb);
    setC(nc);
    setViewKey((k) => k + 1);
  };

  useEffect(() => {
    if (!preset || preset.sectionId !== 'muc-2') return;
    if (preset.itemId === 'lt2') applyPreset(-3, 2, 2);
    else if (preset.itemId === 'bt-7-14') applyPreset(1, 2, 5);
  }, [preset]);

  const delta = a * a + b * b - c;
  const status = delta > 1e-9 ? 'circle' : Math.abs(delta) <= 1e-9 ? 'point' : 'empty';
  const radius = delta > 0 ? Math.sqrt(delta) : 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => applyPreset(1, -2, 6)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Luyện tập 2b' : 'Practice 2b'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(-3, 2, 2)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Luyện tập 2c' : 'Practice 2c'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(1, 2, 5)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Bài 7.14b' : 'Exercise 7.14b'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(-3, 2, 2)}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <CoordPlane
          initialXRange={[a - 6, a + 6]}
          initialYRange={[b - 6, b + 6]}
          viewKey={viewKey}
          aspectHeight={300}
          lang={lang}
          ariaLabel="General form circle condition"
          circles={status === 'circle' ? [{ cx: a, cy: b, r: radius, color: '#0284c7', label: '(C)' }] : []}
          points={
            status === 'empty'
              ? []
              : [{ x: a, y: b, color: status === 'point' ? '#d97706' : '#0284c7', label: `I(${a}; ${b})` }]
          }
        />

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          {[
            { label: 'a', value: a, min: -6, max: 6, set: setA },
            { label: 'b', value: b, min: -6, max: 6, set: setB },
            { label: 'c', value: c, min: -10, max: 40, set: setC },
          ].map((s) => (
            <div key={s.label}>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="font-mono">{s.label}</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{s.value}</span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={1}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label={`Parameter ${s.label}`}
              />
            </div>
          ))}

          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <MathFormula tex={formatGeneralCircleEq(a, b, c, lang)} display />
          </div>

          <div className="text-sm font-medium tabular-nums text-slate-800 dark:text-slate-200">
            <MathFormula tex={`a^2 + b^2 - c = ${a}^2 + (${b})^2 - (${c}) = ${delta}`} />
          </div>

          <div
            className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium ${
              status === 'circle'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : status === 'point'
                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
            }`}
          >
            {status === 'circle' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
            {status === 'point' && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
            {status === 'empty' && <CircleOff className="mt-0.5 h-4 w-4 shrink-0" />}
            <div>
              {status === 'circle' && (
                <span>
                  {lang === 'vi' ? 'Đường tròn tâm ' : 'Circle with center '}
                  <MathFormula tex={`I(${a};\\,${b})`} />,{' '}
                  <MathFormula tex={`R = \\sqrt{${delta}} \\approx ${fmtNum(radius, 2, lang)}`} />
                </span>
              )}
              {status === 'point' && (
                <span>
                  {lang === 'vi' ? 'Không phải đường tròn: chỉ có một điểm ' : 'Not a circle: only one point '}
                  <MathFormula tex={`I(${a};\\,${b})`} />
                </span>
              )}
              {status === 'empty' && (
                <span>
                  {lang === 'vi' ? 'Tập rỗng (không có điểm nào thoả mãn).' : 'Empty set (no points satisfy the equation).'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== 3. three-points ==================== */
export const ThreePointsCanvas: React.FC<SharedCanvasProps> = ({ lang, preset }) => {
  const [A, setA] = useState({ x: 2, y: 0 });
  const [B, setB] = useState({ x: 0, y: 4 });
  const [C, setC] = useState({ x: -7, y: 3 });
  const [showB1, setShowB1] = useState(true);
  const [showB2, setShowB2] = useState(true);
  const [viewKey, setViewKey] = useState(0);

  const applyPreset = (
    pA: { x: number; y: number },
    pB: { x: number; y: number },
    pC: { x: number; y: number },
  ) => {
    setA(pA);
    setB(pB);
    setC(pC);
    setViewKey((k) => k + 1);
  };

  useEffect(() => {
    if (!preset || preset.sectionId !== 'muc-3') return;
    if (preset.itemId === 'vd3') applyPreset({ x: 2, y: 0 }, { x: 0, y: 4 }, { x: -7, y: 3 });
    else if (preset.itemId === 'lt3') applyPreset({ x: 4, y: -5 }, { x: 2, y: -1 }, { x: 3, y: -8 });
    else if (preset.itemId === 'bt-7-16') applyPreset({ x: 6, y: -2 }, { x: 4, y: 2 }, { x: 5, y: -5 });
  }, [preset]);

  const info = useMemo(() => circumcircle(A, B, C), [A, B, C]);

  const handleDrag = (id: string, wx: number, wy: number) => {
    const p = { x: snap(wx, 0.5), y: snap(wy, 0.5) };
    if (id === 'A') setA(p);
    else if (id === 'B') setB(p);
    else if (id === 'C') setC(p);
  };

  const bounds = useMemo(() => {
    const xs = [A.x, B.x, C.x];
    const ys = [A.y, B.y, C.y];
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const span = Math.max(10, Math.max(...xs) - Math.min(...xs) + 5, Math.max(...ys) - Math.min(...ys) + 5);
    return { xRange: [cx - span / 2, cx + span / 2] as [number, number], yRange: [cy - span / 2, cy + span / 2] as [number, number] };
  }, [A, B, C]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => applyPreset({ x: 2, y: 0 }, { x: 0, y: 4 }, { x: -7, y: 3 })}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Ví dụ 3' : 'Example 3'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset({ x: 4, y: -5 }, { x: 2, y: -1 }, { x: 3, y: -8 })}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Luyện tập 3' : 'Practice 3'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset({ x: 6, y: -2 }, { x: 4, y: 2 }, { x: 5, y: -5 })}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Bài 7.16' : 'Exercise 7.16'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset({ x: 2, y: 0 }, { x: 0, y: 4 }, { x: -7, y: 3 })}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <CoordPlane
          initialXRange={bounds.xRange}
          initialYRange={bounds.yRange}
          viewKey={viewKey}
          aspectHeight={310}
          lang={lang}
          ariaLabel="Circle through three points"
          onDragPoint={handleDrag}
          circles={info ? [{ cx: info.cx, cy: info.cy, r: info.r, color: '#0284c7', label: '(C)' }] : []}
          segments={[
            { x1: A.x, y1: A.y, x2: B.x, y2: B.y, color: '#94a3b8', dashed: true },
            { x1: A.x, y1: A.y, x2: C.x, y2: C.y, color: '#94a3b8', dashed: true },
          ]}
          lines={[
            ...(info && showB1
              ? [{ a: info.bisectorAB.a, b: info.bisectorAB.b, c: info.bisectorAB.c, color: '#d97706', label: 'Δ₁', dashed: true }]
              : []),
            ...(info && showB2
              ? [{ a: info.bisectorAC.a, b: info.bisectorAC.b, c: info.bisectorAC.c, color: '#059669', label: 'Δ₂', dashed: true }]
              : []),
          ]}
          points={[
            { id: 'A', x: A.x, y: A.y, draggable: true, color: '#e11d48', label: `A(${A.x}; ${A.y})` },
            { id: 'B', x: B.x, y: B.y, draggable: true, color: '#e11d48', label: `B(${B.x}; ${B.y})` },
            { id: 'C', x: C.x, y: C.y, draggable: true, color: '#e11d48', label: `C(${C.x}; ${C.y})` },
            ...(info
              ? [{ x: info.cx, y: info.cy, color: '#0284c7', label: `I(${fmtNum(info.cx, 1, lang).replace('{,}', ',')}; ${fmtNum(info.cy, 1, lang).replace('{,}', ',')})`, labelOffset: [8, 16] as [number, number] }]
              : []),
          ]}
        />

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="space-y-2 text-xs font-medium">
            <label className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={showB1}
                onChange={(e) => setShowB1(e.target.checked)}
                className="h-4 w-4 accent-amber-600"
              />
              <span>{lang === 'vi' ? 'Hiện trung trực AB (Δ₁)' : 'Show bisector of AB (Δ₁)'}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={showB2}
                onChange={(e) => setShowB2(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              <span>{lang === 'vi' ? 'Hiện trung trực AC (Δ₂)' : 'Show bisector of AC (Δ₂)'}</span>
            </label>
          </div>

          {info ? (
            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <div>
                <span className="text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Tâm: ' : 'Center: '}</span>
                <MathFormula tex={`I(${fmtNum(info.cx, 2, lang)};\\,${fmtNum(info.cy, 2, lang)})`} />
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Bán kính: ' : 'Radius: '}</span>
                <MathFormula tex={`R = ${fmtNum(info.r, 2, lang)}`} />
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <MathFormula tex={formatCircleEq(info.cx, info.cy, info.r * info.r, lang)} display />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
              <CircleOff className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {lang === 'vi'
                  ? 'Không có đường tròn (ba điểm thẳng hàng).'
                  : 'No circle passes through three collinear points.'}
              </span>
            </div>
          )}

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Kéo các điểm A, B, C để thấy tâm I và hai đường trung trực thay đổi.'
              : 'Drag points A, B, and C to see the center and perpendicular bisectors move.'}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ==================== 4. pool-min ==================== */
export const PoolMinCanvas: React.FC<SharedCanvasProps> = ({ lang }) => {
  const optY = (8 * 2.57) / (1.57 * 1.57 + 2.57 * 2.57); // ~2.266
  const [y, setY] = useState(2.27);
  const x = Math.max(0, (8 - 2.57 * y) / 1.57);
  const r = Math.hypot(x, y);
  const area = 3.14 * (x * x + y * y);
  const isMin = Math.abs(y - optY) < 0.06;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setY(Number(optY.toFixed(2)))}
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {lang === 'vi' ? 'Đặt tại điểm nhỏ nhất' : 'Snap to minimum'}
        </button>
        <button
          type="button"
          onClick={() => setY(1.2)}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <CoordPlane
          initialXRange={[-3.5, 6]}
          initialYRange={[-3.5, 4.5]}
          aspectHeight={300}
          lang={lang}
          ariaLabel="Hot tub minimum area geometry"
          circles={[{ cx: 0, cy: 0, r, color: isMin ? '#059669' : '#0284c7', label: '(C)' }]}
          lines={[{ a: 1.57, b: 2.57, c: -8, color: '#d97706', label: 'Δ' }]}
          segments={[{ x1: 0, y1: 0, x2: x, y2: y, color: isMin ? '#059669' : '#0284c7', dashed: true }]}
          points={[
            { x: 0, y: 0, color: '#475569', label: 'O', labelOffset: [-14, 14] },
            { x, y, color: isMin ? '#059669' : '#e11d48', label: isMin ? 'H (min)' : 'M' },
          ]}
        />

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>{lang === 'vi' ? 'Bán kính bể nửa tròn y (m)' : 'Semicircle tub radius y (m)'}</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                  {lang === 'vi' ? y.toFixed(2).replace('.', ',') : y.toFixed(2)} m
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={3.11}
                step={0.01}
                value={y}
                onChange={(e) => setY(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label="Semicircle radius y"
              />
            </div>

            {/* Schematic of 1 circular + 2 semicircular hot tubs */}
            <div className="flex items-center justify-around rounded-lg border border-slate-200 bg-white px-2 py-3 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col items-center gap-1">
                <svg width="70" height="46" viewBox="0 0 70 46" aria-label="Circular tub">
                  <circle
                    cx="35"
                    cy="23"
                    r={Math.max(4, Math.min(18, x * 5.2))}
                    fill="rgba(2,132,199,0.18)"
                    stroke="#0284c7"
                    strokeWidth="2"
                  />
                </svg>
                <span className="font-mono text-[10px] tabular-nums text-slate-600 dark:text-slate-400">
                  x = {lang === 'vi' ? x.toFixed(2).replace('.', ',') : x.toFixed(2)} m
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <svg width="110" height="46" viewBox="0 0 110 46" aria-label="Two semicircular tubs">
                  {[28, 82].map((cx) => {
                    const sr = Math.max(4, Math.min(20, y * 6.5));
                    return (
                      <path
                        key={cx}
                        d={`M ${cx - sr} 32 A ${sr} ${sr} 0 0 1 ${cx + sr} 32 Z`}
                        fill="rgba(217,119,6,0.18)"
                        stroke="#d97706"
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>
                <span className="font-mono text-[10px] tabular-nums text-slate-600 dark:text-slate-400">
                  2 × y = {lang === 'vi' ? y.toFixed(2).replace('.', ',') : y.toFixed(2)} m
                </span>
              </div>
            </div>

            <div className="space-y-1 text-sm tabular-nums text-slate-700 dark:text-slate-300">
              <MathFormula tex={`1{,}57x + 2{,}57y = 8`} />
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'vi' ? 'Tổng diện tích: ' : 'Total area: '}
                <MathFormula tex={`S = ${fmtNum(area, 2, lang)}\\ \\text{m}^2`} />
              </div>
            </div>

            {isMin && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {lang === 'vi'
                    ? 'Đạt nhỏ nhất! Đường tròn vừa tiếp xúc Δ (x ≈ 1,38; y ≈ 2,27; S ≈ 22,16 m²).'
                    : 'Minimum reached! The circle just touches Δ (x ≈ 1.38; y ≈ 2.27; S ≈ 22.16 m²).'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== 5. tangent ==================== */
export const TangentCanvas: React.FC<SharedCanvasProps> = ({ lang, preset }) => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [r, setR] = useState(5);
  const [angle, setAngle] = useState(-53.13); // gives M(4, -2) for HĐ2
  const [viewKey, setViewKey] = useState(0);

  const applyPreset = (na: number, nb: number, nr: number, mx: number, my: number) => {
    setA(na);
    setB(nb);
    setR(nr);
    setAngle((Math.atan2(my - nb, mx - na) * 180) / Math.PI);
    setViewKey((k) => k + 1);
  };

  useEffect(() => {
    if (!preset || preset.sectionId !== 'muc-5') return;
    if (preset.itemId === 'hd2') applyPreset(1, 2, 5, 4, -2);
    else if (preset.itemId === 'vd4') applyPreset(-1, 3, Math.sqrt(5), 0, 1);
    else if (preset.itemId === 'lt4') applyPreset(1, -2, 2, 1, 0);
    else if (preset.itemId === 'vdung2') applyPreset(0, 0, 5, 3, 4);
    else if (preset.itemId === 'bt-7-17') applyPreset(-1, 2, 1, 0, 2);
  }, [preset]);

  const mx = a + r * Math.cos((angle * Math.PI) / 180);
  const my = b + r * Math.sin((angle * Math.PI) / 180);

  // Normal vector MI = (a - x0, b - y0)
  const nx = a - mx;
  const ny = b - my;
  // Tangent line: nx(x - mx) + ny(y - my) = 0 -> nx*x + ny*y - (nx*mx + ny*my) = 0
  const tc = -(nx * mx + ny * my);

  // Tangent direction point for right-angle marker
  const pTan = { x: mx - ny, y: my + nx };

  const handleDrag = (id: string, wx: number, wy: number) => {
    if (id === 'M') {
      setAngle((Math.atan2(wy - b, wx - a) * 180) / Math.PI);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => applyPreset(1, 2, 5, 4, -2)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'HĐ2' : 'Activity 2'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(-1, 3, Math.sqrt(5), 0, 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Ví dụ 4' : 'Example 4'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(0, 0, 5, 3, 4)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {lang === 'vi' ? 'Vận dụng 2' : 'Application 2'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(1, 2, 5, 4, -2)}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <CoordPlane
          initialXRange={[a - Math.max(6, r + 3), a + Math.max(6, r + 3)]}
          initialYRange={[b - Math.max(6, r + 3), b + Math.max(6, r + 3)]}
          viewKey={viewKey}
          aspectHeight={310}
          lang={lang}
          ariaLabel="Interactive tangent line to a circle"
          onDragPoint={handleDrag}
          circles={[{ cx: a, cy: b, r, color: '#0284c7', label: '(C)' }]}
          lines={[{ a: nx, b: ny, c: tc, color: '#d97706', label: 'Δ' }]}
          segments={[{ x1: mx, y1: my, x2: a, y2: b, color: '#e11d48', arrow: true, label: 'MI' }]}
          rightAngles={[{ vertex: { x: mx, y: my }, p1: { x: a, y: b }, p2: pTan, size: 12, color: '#059669' }]}
          points={[
            { x: a, y: b, color: '#0284c7', label: `I(${fmtNum(a, 1, lang).replace('{,}', ',')}; ${fmtNum(b, 1, lang).replace('{,}', ',')})` },
            { id: 'M', x: mx, y: my, draggable: true, color: '#e11d48', label: `M(${fmtNum(mx, 1, lang).replace('{,}', ',')}; ${fmtNum(my, 1, lang).replace('{,}', ',')})` },
          ]}
        />

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'a', value: a, min: -4, max: 4, step: 0.5, set: setA },
              { label: 'b', value: b, min: -4, max: 4, step: 0.5, set: setB },
              { label: 'R', value: Math.round(r * 10) / 10, min: 1, max: 7, step: 0.5, set: setR },
            ].map((s) => (
              <div key={s.label}>
                <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  <span>{s.label}</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{s.value}</span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.value}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="lab-slider w-full"
                  aria-label={`Tangent parameter ${s.label}`}
                />
              </div>
            ))}
          </div>

          <div className="text-xs text-slate-700 dark:text-slate-300 math-prose">
            <MathFormula tex={`\\overrightarrow{MI} = (${fmtNum(nx, 2, lang)};\\, ${fmtNum(ny, 2, lang)})`} />
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Phương trình tiếp tuyến Δ' : 'Tangent equation Δ'}
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <MathFormula tex={formatLineEq(nx, ny, tc, lang)} display />
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Kéo tiếp điểm M dọc theo đường tròn. Tiếp tuyến luôn vuông góc với bán kính IM.'
              : 'Drag point M along the circle. The tangent is always perpendicular to radius IM.'}
          </p>
        </div>
      </div>
    </div>
  );
};
