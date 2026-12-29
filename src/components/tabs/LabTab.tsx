import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { CoordPlane } from '../CoordPlane';
import { MathFormula } from '../RichText';
import { CopyButton } from '../CopyButton';
import {
  fmtNum,
  formatCircleEq,
  formatGeneralCircleEq,
  formatLineEq,
  parseNumberInput,
} from '../../utils/math';

interface LabTabProps {
  lang: 'vi' | 'en';
}

const NumField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  ariaLabel?: string;
}> = ({ label, value, onChange, ariaLabel }) => (
  <label className="block space-y-1">
    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
    <input
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel || label}
      className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    />
  </label>
);

const ToolCard: React.FC<{
  title: string;
  subtitle: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, open, onToggle, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      aria-expanded={open}
    >
      <div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
        {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </span>
    </button>
    {open && <div className="border-t border-slate-100 p-5 dark:border-slate-800">{children}</div>}
  </section>
);

export const LabTab: React.FC<LabTabProps> = ({ lang }) => {
  const [openTool, setOpenTool] = useState<'a' | 'b' | 'c' | 'd'>('a');

  /* ===== (a) Equation Analyzer ===== */
  const [cX2, setCX2] = useState('1');
  const [cY2, setCY2] = useState('1');
  const [cXY, setCXY] = useState('0');
  const [cX, setCX] = useState('6');
  const [cY, setCY] = useState('-4');
  const [cF, setCF] = useState('2');

  const analysis = useMemo(() => {
    const k1 = parseNumberInput(cX2);
    const k2 = parseNumberInput(cY2);
    const kxy = parseNumberInput(cXY);
    const dx = parseNumberInput(cX);
    const dy = parseNumberInput(cY);
    const f = parseNumberInput(cF);
    if ([k1, k2, kxy, dx, dy, f].some((v) => v === null)) {
      return { ok: false as const, error: lang === 'vi' ? 'Vui lòng nhập số hợp lệ (hỗ trợ phân số a/b và dấu phẩy).' : 'Please enter valid numbers (fractions a/b and commas supported).' };
    }
    const A = k1!, B = k2!, C = kxy!, D = dx!, E = dy!, F = f!;
    if (Math.abs(C) > 1e-9) {
      return { ok: true as const, kind: 'not-circle-xy' as const, steps: [lang === 'vi' ? 'Có số hạng $xy$ khác $0$ nên không phải phương trình đường tròn.' : 'There is a nonzero $xy$ term, so this is not a circle.'] };
    }
    if (Math.abs(A) < 1e-9 || Math.abs(B) < 1e-9 || Math.abs(A - B) > 1e-9) {
      return { ok: true as const, kind: 'not-circle-coef' as const, steps: [lang === 'vi' ? 'Hệ số của $x^2$ và $y^2$ phải bằng nhau và khác $0$.' : 'Coefficients of $x^2$ and $y^2$ must be equal and nonzero.'] };
    }
    const a = -D / (2 * A);
    const b = -E / (2 * A);
    const c = F / A;
    const delta = a * a + b * b - c;
    const r = delta > 0 ? Math.sqrt(delta) : 0;
    const eqTex = formatGeneralCircleEq(a, b, c, lang);
    const stdTex = delta > 0 ? formatCircleEq(a, b, delta, lang) : '';
    return {
      ok: true as const,
      kind: delta > 1e-9 ? ('circle' as const) : Math.abs(delta) <= 1e-9 ? ('point' as const) : ('empty' as const),
      a, b, c, delta, r, A, eqTex, stdTex,
    };
  }, [cX2, cY2, cXY, cX, cY, cF, lang]);

  /* ===== (b) Build Equation ===== */
  const [buildMode, setBuildMode] = useState<'center-r' | 'center-pt' | 'diameter' | 'center-line'>('center-r');
  const [bIa, setBIa] = useState('-2');
  const [bIb, setBIb] = useState('5');
  const [bR, setBR] = useState('7');
  const [bAx, setBAx] = useState('-2');
  const [bAy, setBAy] = useState('2');
  const [bBx, setBBx] = useState('-3');
  const [bBy, setBBy] = useState('5');
  const [bLa, setBLa] = useState('1');
  const [bLb, setBLb] = useState('2');
  const [bLc, setBLc] = useState('3');

  const apply715 = (part: 'a' | 'b' | 'c' | 'd') => {
    if (part === 'a') {
      setBuildMode('center-r'); setBIa('-2'); setBIb('5'); setBR('7');
    } else if (part === 'b') {
      setBuildMode('center-pt'); setBIa('1'); setBIb('-2'); setBAx('-2'); setBAy('2');
    } else if (part === 'c') {
      setBuildMode('diameter'); setBAx('-1'); setBAy('-3'); setBBx('-3'); setBBy('5');
    } else {
      setBuildMode('center-line'); setBIa('1'); setBIb('3'); setBLa('1'); setBLb('2'); setBLc('3');
    }
  };

  const built = useMemo(() => {
    if (buildMode === 'center-r') {
      const a = parseNumberInput(bIa), b = parseNumberInput(bIb), r = parseNumberInput(bR);
      if (a === null || b === null || r === null || r <= 0) return null;
      return { cx: a, cy: b, r, r2: r * r, eq: formatCircleEq(a, b, r * r, lang), line: undefined, pts: [{ x: a, y: b, label: 'I', color: '#0284c7' }] };
    }
    if (buildMode === 'center-pt') {
      const a = parseNumberInput(bIa), b = parseNumberInput(bIb), ax = parseNumberInput(bAx), ay = parseNumberInput(bAy);
      if (a === null || b === null || ax === null || ay === null) return null;
      const r2 = (ax - a) ** 2 + (ay - b) ** 2;
      if (r2 <= 1e-9) return null;
      return {
        cx: a, cy: b, r: Math.sqrt(r2), r2,
        eq: formatCircleEq(a, b, r2, lang),
        line: undefined,
        pts: [{ x: a, y: b, label: 'I', color: '#0284c7' }, { x: ax, y: ay, label: 'A', color: '#e11d48' }],
      };
    }
    if (buildMode === 'diameter') {
      const ax = parseNumberInput(bAx), ay = parseNumberInput(bAy), bx = parseNumberInput(bBx), by = parseNumberInput(bBy);
      if (ax === null || ay === null || bx === null || by === null) return null;
      const cx = (ax + bx) / 2, cy = (ay + by) / 2;
      const r2 = ((bx - ax) ** 2 + (by - ay) ** 2) / 4;
      if (r2 <= 1e-9) return null;
      return {
        cx, cy, r: Math.sqrt(r2), r2,
        eq: formatCircleEq(cx, cy, r2, lang),
        line: undefined,
        pts: [{ x: cx, y: cy, label: 'I', color: '#0284c7' }, { x: ax, y: ay, label: 'A', color: '#e11d48' }, { x: bx, y: by, label: 'B', color: '#e11d48' }],
      };
    }
    // center-line
    const a = parseNumberInput(bIa), b = parseNumberInput(bIb), la = parseNumberInput(bLa), lb = parseNumberInput(bLb), lc = parseNumberInput(bLc);
    if (a === null || b === null || la === null || lb === null || lc === null) return null;
    const denom = la * la + lb * lb;
    if (denom <= 1e-9) return null;
    const dist = Math.abs(la * a + lb * b + lc) / Math.sqrt(denom);
    if (dist <= 1e-9) return null;
    return {
      cx: a, cy: b, r: dist, r2: dist * dist,
      eq: formatCircleEq(a, b, dist * dist, lang),
      line: { a: la, b: lb, c: lc, color: '#d97706', label: 'd' },
      pts: [{ x: a, y: b, label: 'I', color: '#0284c7' }],
    };
  }, [buildMode, bIa, bIb, bR, bAx, bAy, bBx, bBy, bLa, bLb, bLc, lang]);

  /* ===== (c) Point Position & Tangent ===== */
  const [pIa, setPIa] = useState('1');
  const [pIb, setPIb] = useState('2');
  const [pR, setPR] = useState('5');
  const [pMx, setPMx] = useState('4');
  const [pMy, setPMy] = useState('-2');

  const posCheck = useMemo(() => {
    const a = parseNumberInput(pIa), b = parseNumberInput(pIb), r = parseNumberInput(pR), mx = parseNumberInput(pMx), my = parseNumberInput(pMy);
    if (a === null || b === null || r === null || r <= 0 || mx === null || my === null) return null;
    const im = Math.hypot(mx - a, my - b);
    const diff = im - r;
    const state = Math.abs(diff) < 0.02 ? 'on' : diff < 0 ? 'in' : 'out';
    const nx = a - mx;
    const ny = b - my;
    const tc = -(nx * mx + ny * my);
    return { a, b, r, mx, my, im, state, nx, ny, tc, tanEq: state === 'on' ? formatLineEq(nx, ny, tc, lang) : '' };
  }, [pIa, pIb, pR, pMx, pMy, lang]);

  /* ===== (d) Parametric Motion ===== */
  const [mp, setMp] = useState('2');
  const [mq, setMq] = useState('4');
  const [mk, setMk] = useState('1');
  const [tVal, setTVal] = useState(60);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTVal((prev) => {
        if (prev >= 180) {
          setPlaying(false);
          return 180;
        }
        return prev + 2;
      });
    }, 35);
    return () => window.clearInterval(timer);
  }, [playing]);

  const motion = useMemo(() => {
    const p = parseNumberInput(mp) ?? 2;
    const q = parseNumberInput(mq) ?? 4;
    const k = Math.max(0.2, parseNumberInput(mk) ?? 1);
    const rad = (tVal * Math.PI) / 180;
    const cx = p + k * Math.sin(rad);
    const cy = q + k * Math.cos(rad);
    const tracePts: Array<{ x: number; y: number }> = [];
    for (let deg = 0; deg <= tVal; deg += 3) {
      const r = (deg * Math.PI) / 180;
      tracePts.push({ x: p + k * Math.sin(r), y: q + k * Math.cos(r) });
    }
    tracePts.push({ x: cx, y: cy });
    return { p, q, k, cx, cy, tracePts };
  }, [mp, mq, mk, tVal]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
          {lang === 'vi' ? 'Phòng thí nghiệm đường tròn' : 'Interactive Circle Lab'}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {lang === 'vi'
            ? 'Tất cả mặt phẳng toạ độ đều giữ hai trục cùng tỉ lệ nên đường tròn luôn tròn đều. Ô nhập hỗ trợ dấu phẩy thập phân và phân số (ví dụ: 5/2 hoặc 1,5).'
            : 'All coordinate planes keep equal axis scales so circles stay perfectly round. Inputs accept decimals and fractions (e.g. 5/2 or 1.5).'}
        </p>
      </div>

      {/* (a) Analyze Equation */}
      <ToolCard
        title={lang === 'vi' ? '(a) Phân tích phương trình bậc hai' : '(a) Analyze a general equation'}
        subtitle={lang === 'vi' ? 'Kiểm tra điều kiện là đường tròn, tìm tâm I và bán kính R.' : 'Check whether an equation defines a circle, and find its center and radius.'}
        open={openTool === 'a'}
        onToggle={() => setOpenTool(openTool === 'a' ? 'b' : 'a')}
      >
        <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <NumField label="x²" value={cX2} onChange={setCX2} />
              <NumField label="y²" value={cY2} onChange={setCY2} />
              <NumField label="xy" value={cXY} onChange={setCXY} />
              <NumField label="x" value={cX} onChange={setCX} />
              <NumField label="y" value={cY} onChange={setCY} />
              <NumField label={lang === 'vi' ? 'hằng số' : 'const'} value={cF} onChange={setCF} />
            </div>

            {!analysis.ok ? (
              <p className="text-sm text-rose-600 dark:text-rose-400">{analysis.error}</p>
            ) : analysis.kind === 'not-circle-xy' || analysis.kind === 'not-circle-coef' ? (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                <CircleOff className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{analysis.steps[0].replace(/\$/g, '')}</span>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/40">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? 'Bước 1: Chia chuẩn về dạng' : 'Step 1: Standard general form'}
                  </div>
                  <MathFormula tex={analysis.eqTex} display />
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  <MathFormula
                    tex={`a = ${fmtNum(analysis.a, 2, lang)},\\; b = ${fmtNum(analysis.b, 2, lang)},\\; c = ${fmtNum(analysis.c, 2, lang)}`}
                  />
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  <MathFormula tex={`a^2 + b^2 - c = ${fmtNum(analysis.delta, 2, lang)}`} />
                </div>
                {analysis.kind === 'circle' && (
                  <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{lang === 'vi' ? 'Là đường tròn!' : 'Valid circle!'}</span>
                    </div>
                    <MathFormula tex={`I(${fmtNum(analysis.a, 2, lang)};\\,${fmtNum(analysis.b, 2, lang)}),\\quad R = ${fmtNum(analysis.r, 2, lang)}`} />
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <MathFormula tex={analysis.stdTex} />
                      <CopyButton
                        text={analysis.stdTex}
                        label={lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX'}
                        copiedLabel={lang === 'vi' ? 'Đã chép' : 'Copied'}
                      />
                    </div>
                  </div>
                )}
                {analysis.kind === 'point' && (
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {lang === 'vi' ? 'Chỉ có một điểm duy nhất ' : 'Single point only: '}
                      <MathFormula tex={`I(${fmtNum(analysis.a, 2, lang)};\\,${fmtNum(analysis.b, 2, lang)})`} />
                    </span>
                  </div>
                )}
                {analysis.kind === 'empty' && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                    <CircleOff className="h-4 w-4 shrink-0" />
                    <span>{lang === 'vi' ? 'Tập rỗng (không có điểm thực).' : 'Empty set (no real points).'}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <CoordPlane
            initialXRange={
              analysis.ok && 'a' in analysis && analysis.kind === 'circle'
                ? [analysis.a - Math.max(5, analysis.r + 2), analysis.a + Math.max(5, analysis.r + 2)]
                : [-6, 6]
            }
            initialYRange={
              analysis.ok && 'b' in analysis && analysis.kind === 'circle'
                ? [analysis.b - Math.max(5, analysis.r + 2), analysis.b + Math.max(5, analysis.r + 2)]
                : [-6, 6]
            }
            viewKey={`${cX2}-${cY2}-${cX}-${cY}-${cF}`}
            aspectHeight={300}
            lang={lang}
            circles={
              analysis.ok && 'kind' in analysis && analysis.kind === 'circle'
                ? [{ cx: analysis.a, cy: analysis.b, r: analysis.r, color: '#0284c7', label: '(C)' }]
                : []
            }
            points={
              analysis.ok && 'kind' in analysis && (analysis.kind === 'circle' || analysis.kind === 'point')
                ? [{ x: analysis.a, y: analysis.b, color: '#0284c7', label: 'I' }]
                : []
            }
          />
        </div>
      </ToolCard>

      {/* (b) Build Equation */}
      <ToolCard
        title={lang === 'vi' ? '(b) Lập phương trình đường tròn' : '(b) Build a circle equation'}
        subtitle={lang === 'vi' ? '4 cách lập phương trình · có nút mẫu Bài 7.15a–d.' : '4 construction modes · presets for Exercise 7.15a–d.'}
        open={openTool === 'b'}
        onToggle={() => setOpenTool(openTool === 'b' ? 'c' : 'b')}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Mẫu:' : 'Presets:'}
            </span>
            {(['a', 'b', 'c', 'd'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => apply715(p)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {lang === 'vi' ? `Bài 7.15${p}` : `Ex. 7.15${p}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'center-r', label: lang === 'vi' ? 'Tâm + bán kính' : 'Center + R' },
              { id: 'center-pt', label: lang === 'vi' ? 'Tâm + đi qua điểm' : 'Center + point' },
              { id: 'diameter', label: lang === 'vi' ? 'Đường kính AB' : 'Diameter AB' },
              { id: 'center-line', label: lang === 'vi' ? 'Tâm + tiếp xúc đt' : 'Center + tangent line' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBuildMode(m.id as typeof buildMode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  buildMode === m.id
                    ? 'bg-sky-700 text-white dark:bg-sky-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
            <div className="space-y-4">
              {buildMode === 'center-r' && (
                <div className="grid grid-cols-3 gap-2.5">
                  <NumField label="a" value={bIa} onChange={setBIa} />
                  <NumField label="b" value={bIb} onChange={setBIb} />
                  <NumField label="R" value={bR} onChange={setBR} />
                </div>
              )}
              {buildMode === 'center-pt' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <NumField label="I (x)" value={bIa} onChange={setBIa} />
                  <NumField label="I (y)" value={bIb} onChange={setBIb} />
                  <NumField label="A (x)" value={bAx} onChange={setBAx} />
                  <NumField label="A (y)" value={bAy} onChange={setBAy} />
                </div>
              )}
              {buildMode === 'diameter' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <NumField label="A (x)" value={bAx} onChange={setBAx} />
                  <NumField label="A (y)" value={bAy} onChange={setBAy} />
                  <NumField label="B (x)" value={bBx} onChange={setBBx} />
                  <NumField label="B (y)" value={bBy} onChange={setBBy} />
                </div>
              )}
              {buildMode === 'center-line' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <NumField label="I (x)" value={bIa} onChange={setBIa} />
                    <NumField label="I (y)" value={bIb} onChange={setBIb} />
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <NumField label="A (Ax)" value={bLa} onChange={setBLa} />
                    <NumField label="B (By)" value={bLb} onChange={setBLb} />
                    <NumField label="C" value={bLc} onChange={setBLc} />
                  </div>
                </div>
              )}

              {built ? (
                <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
                  <div className="text-xs font-medium text-emerald-900 dark:text-emerald-200">
                    <MathFormula tex={`I(${fmtNum(built.cx, 2, lang)};\\,${fmtNum(built.cy, 2, lang)}),\\quad R = ${fmtNum(built.r, 2, lang)},\\quad R^2 = ${fmtNum(built.r2, 2, lang)}`} />
                  </div>
                  <MathFormula tex={built.eq} display />
                  <CopyButton
                    text={built.eq}
                    label={lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX'}
                    copiedLabel={lang === 'vi' ? 'Đã chép' : 'Copied'}
                  />
                </div>
              ) : (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {lang === 'vi' ? 'Hãy kiểm tra lại các giá trị nhập (R > 0, hai điểm không trùng nhau).' : 'Please check your inputs (R > 0, distinct points).'}
                </p>
              )}
            </div>

            <CoordPlane
              initialXRange={built ? [built.cx - Math.max(5, built.r + 2), built.cx + Math.max(5, built.r + 2)] : [-6, 6]}
              initialYRange={built ? [built.cy - Math.max(5, built.r + 2), built.cy + Math.max(5, built.r + 2)] : [-6, 6]}
              viewKey={`${buildMode}-${bIa}-${bIb}-${bR}-${bAx}-${bAy}-${bBx}-${bBy}-${bLc}`}
              aspectHeight={300}
              lang={lang}
              circles={built ? [{ cx: built.cx, cy: built.cy, r: built.r, color: '#0284c7', label: '(C)' }] : []}
              lines={built?.line ? [built.line] : []}
              points={built?.pts || []}
            />
          </div>
        </div>
      </ToolCard>

      {/* (c) Point Position & Tangent */}
      <ToolCard
        title={lang === 'vi' ? '(c) Vị trí điểm và tiếp tuyến' : '(c) Point position and tangent line'}
        subtitle={lang === 'vi' ? 'So sánh IM với R để biết M trong, trên hay ngoài đường tròn.' : 'Compare IM with R to classify M inside, on, or outside the circle.'}
        open={openTool === 'c'}
        onToggle={() => setOpenTool(openTool === 'c' ? 'd' : 'c')}
      >
        <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <NumField label="I (x)" value={pIa} onChange={setPIa} />
              <NumField label="I (y)" value={pIb} onChange={setPIb} />
              <NumField label="R" value={pR} onChange={setPR} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <NumField label="M (x)" value={pMx} onChange={setPMx} />
              <NumField label="M (y)" value={pMy} onChange={setPMy} />
            </div>

            {posCheck && (
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/40">
                <div className="text-slate-700 dark:text-slate-300">
                  <MathFormula tex={`IM = ${fmtNum(posCheck.im, 2, lang)},\\quad R = ${fmtNum(posCheck.r, 2, lang)}`} />
                </div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {posCheck.state === 'on' && (lang === 'vi' ? '✓ M nằm TRÊN đường tròn' : '✓ M lies ON the circle')}
                  {posCheck.state === 'in' && (lang === 'vi' ? 'M nằm TRONG đường tròn (IM < R)' : 'M lies INSIDE the circle (IM < R)')}
                  {posCheck.state === 'out' && (lang === 'vi' ? 'M nằm NGOÀI đường tròn (IM > R)' : 'M lies OUTSIDE the circle (IM > R)')}
                </div>
                {posCheck.state === 'on' && (
                  <div className="space-y-2 pt-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'vi' ? 'Phương trình tiếp tuyến tại M:' : 'Tangent line at M:'}
                    </div>
                    <MathFormula tex={posCheck.tanEq} display />
                    <CopyButton
                      text={posCheck.tanEq}
                      label={lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX'}
                      copiedLabel={lang === 'vi' ? 'Đã chép' : 'Copied'}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <CoordPlane
            initialXRange={posCheck ? [posCheck.a - Math.max(6, posCheck.r + 3), posCheck.a + Math.max(6, posCheck.r + 3)] : [-6, 6]}
            initialYRange={posCheck ? [posCheck.b - Math.max(6, posCheck.r + 3), posCheck.b + Math.max(6, posCheck.r + 3)] : [-6, 6]}
            viewKey={`${pIa}-${pIb}-${pR}-${pMx}-${pMy}`}
            aspectHeight={300}
            lang={lang}
            circles={posCheck ? [{ cx: posCheck.a, cy: posCheck.b, r: posCheck.r, color: '#0284c7', label: '(C)' }] : []}
            lines={posCheck && posCheck.state === 'on' ? [{ a: posCheck.nx, b: posCheck.ny, c: posCheck.tc, color: '#d97706', label: 'Δ' }] : []}
            segments={posCheck ? [{ x1: posCheck.a, y1: posCheck.b, x2: posCheck.mx, y2: posCheck.my, color: '#059669', dashed: true }] : []}
            points={
              posCheck
                ? [
                    { x: posCheck.a, y: posCheck.b, color: '#0284c7', label: 'I' },
                    { x: posCheck.mx, y: posCheck.my, color: '#e11d48', label: 'M' },
                  ]
                : []
            }
          />
        </div>
      </ToolCard>

      {/* (d) Parametric Motion */}
      <ToolCard
        title={lang === 'vi' ? '(d) Chuyển động trên cung tròn' : '(d) Parametric circular motion'}
        subtitle={lang === 'vi' ? 'Mô phỏng quỹ đạo (p + k·sin t°; q + k·cos t°) như Bài 7.18.' : 'Simulate (p + k·sin t°; q + k·cos t°) like Exercise 7.18.'}
        open={openTool === 'd'}
        onToggle={() => setOpenTool(openTool === 'd' ? 'a' : 'd')}
      >
        <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <NumField label="p" value={mp} onChange={setMp} />
              <NumField label="q" value={mq} onChange={setMq} />
              <NumField label="k" value={mk} onChange={setMk} />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>t (0° – 180°)</span>
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{tVal}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                step={1}
                value={tVal}
                onChange={(e) => {
                  setPlaying(false);
                  setTVal(Number(e.target.value));
                }}
                className="lab-slider w-full"
                aria-label="Time parameter t"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (tVal >= 180) setTVal(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800 dark:bg-sky-600"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? (lang === 'vi' ? 'Dừng' : 'Pause') : lang === 'vi' ? 'Chạy' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setMp('2');
                  setMq('4');
                  setMk('1');
                  setTVal(0);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
              </button>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/40">
              <div className="text-slate-700 dark:text-slate-300">
                <MathFormula tex={`M(${fmtNum(motion.cx, 2, lang)};\\,${fmtNum(motion.cy, 2, lang)})`} />
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <MathFormula tex={`(${formatCircleEq(motion.p, motion.q, motion.k * motion.k, lang)},\\ x \\ge ${fmtNum(motion.p, 2, lang)})`} />
              </div>
              <CopyButton
                text={`(x-${motion.p})^2+(y-${motion.q})^2=${motion.k * motion.k}`}
                label={lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX'}
                copiedLabel={lang === 'vi' ? 'Đã chép' : 'Copied'}
              />
            </div>
          </div>

          <CoordPlane
            initialXRange={[motion.p - motion.k - 1, motion.p + motion.k + 1]}
            initialYRange={[motion.q - motion.k - 1, motion.q + motion.k + 1]}
            viewKey={`${mp}-${mq}-${mk}`}
            aspectHeight={300}
            lang={lang}
            circles={[{ cx: motion.p, cy: motion.q, r: motion.k, color: '#94a3b8', dashed: true }]}
            traces={[{ points: motion.tracePts, color: '#0284c7', width: 3 }]}
            points={[
              { x: motion.p, y: motion.q, color: '#64748b', label: 'I' },
              { x: motion.p, y: motion.q + motion.k, color: '#059669', label: 't=0' },
              { x: motion.p, y: motion.q - motion.k, color: '#d97706', label: 't=180' },
              { x: motion.cx, y: motion.cy, color: '#e11d48', label: 'M', radius: 5.5 },
            ]}
          />
        </div>
      </ToolCard>
    </div>
  );
};
