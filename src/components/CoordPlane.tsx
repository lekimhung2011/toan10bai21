import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { Plot } from '../data/lessonData';

export interface DrawCircle {
  cx: number;
  cy: number;
  r: number;
  color?: string;
  dashed?: boolean;
  fill?: string;
  label?: string;
  arc?: [number, number]; // degrees CCW from +Ox
}

export interface DrawLine {
  a: number;
  b: number;
  c: number; // ax + by + c = 0
  color?: string;
  dashed?: boolean;
  label?: string;
  width?: number;
}

export interface DrawSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  dashed?: boolean;
  arrow?: boolean;
  label?: string;
}

export interface DrawPoint {
  id?: string;
  x: number;
  y: number;
  color?: string;
  label?: string;
  draggable?: boolean;
  radius?: number;
  labelOffset?: [number, number];
}

export interface DrawRightAngle {
  vertex: { x: number; y: number };
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  size?: number;
  color?: string;
}

export interface DrawTrace {
  points: Array<{ x: number; y: number }>;
  color?: string;
  width?: number;
}

export interface CoordPlaneProps {
  initialXRange?: [number, number];
  initialYRange?: [number, number];
  circles?: DrawCircle[];
  lines?: DrawLine[];
  segments?: DrawSegment[];
  points?: DrawPoint[];
  rightAngles?: DrawRightAngle[];
  traces?: DrawTrace[];
  onDragPoint?: (id: string, x: number, y: number) => void;
  interactive?: boolean;
  aspectHeight?: number;
  lang?: 'vi' | 'en';
  ariaLabel?: string;
  viewKey?: string | number;
  className?: string;
}

function niceStep(rangeSpan: number): number {
  const rough = rangeSpan / 8;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1e-6))));
  const frac = rough / pow;
  if (frac <= 1.5) return pow;
  if (frac <= 3.5) return 2 * pow;
  if (frac <= 7.5) return 5 * pow;
  return 10 * pow;
}

function arcSvgPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
  toSx: (x: number) => number,
  toSy: (y: number) => number,
): string {
  // Sample smoothly in world coordinates CCW from +Ox
  let s = startDeg;
  let e = endDeg;
  if (e < s) e += 360;
  const span = Math.min(360, Math.max(0, e - s));
  const steps = Math.max(16, Math.ceil(span / 4));
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((s + (span * i) / steps) * Math.PI) / 180;
    const px = toSx(cx + r * Math.cos(rad));
    const py = toSy(cy + r * Math.sin(rad));
    pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  return pts.join(' ');
}

function clipLineToBox(
  a: number,
  b: number,
  c: number,
  xmin: number,
  xmax: number,
  ymin: number,
  ymax: number,
): [{ x: number; y: number }, { x: number; y: number }] | null {
  const eps = 1e-9;
  const hits: Array<{ x: number; y: number }> = [];

  if (Math.abs(b) > eps) {
    const yL = -(a * xmin + c) / b;
    if (yL >= ymin - eps && yL <= ymax + eps) hits.push({ x: xmin, y: yL });
    const yR = -(a * xmax + c) / b;
    if (yR >= ymin - eps && yR <= ymax + eps) hits.push({ x: xmax, y: yR });
  }
  if (Math.abs(a) > eps) {
    const xB = -(b * ymin + c) / a;
    if (xB >= xmin - eps && xB <= xmax + eps) hits.push({ x: xB, y: ymin });
    const xT = -(b * ymax + c) / a;
    if (xT >= xmin - eps && xT <= xmax + eps) hits.push({ x: xT, y: ymax });
  }

  // Deduplicate close points
  const uniq: Array<{ x: number; y: number }> = [];
  for (const h of hits) {
    if (!uniq.some((u) => Math.hypot(u.x - h.x, u.y - h.y) < 1e-4)) {
      uniq.push(h);
    }
  }
  if (uniq.length < 2) return null;
  return [uniq[0], uniq[1]];
}

/**
 * Shared equal-aspect-ratio SVG coordinate plane.
 * Circles are ALWAYS perfectly round regardless of screen width (360px to 1440px+).
 */
export const CoordPlane: React.FC<CoordPlaneProps> = ({
  initialXRange = [-6, 6],
  initialYRange = [-6, 6],
  circles = [],
  lines = [],
  segments = [],
  points = [],
  rightAngles = [],
  traces = [],
  onDragPoint,
  interactive = true,
  aspectHeight = 320,
  lang = 'vi',
  ariaLabel = 'Coordinate plane',
  viewKey,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 420, height: aspectHeight });

  const initCx = (initialXRange[0] + initialXRange[1]) / 2;
  const initCy = (initialYRange[0] + initialYRange[1]) / 2;
  const initSpanX = Math.max(1, initialXRange[1] - initialXRange[0]);
  const initSpanY = Math.max(1, initialYRange[1] - initialYRange[0]);

  const [view, setView] = useState({
    cx: initCx,
    cy: initCy,
    spanX: initSpanX,
    spanY: initSpanY,
  });

  // Reset viewport when preset key or initial ranges explicitly change via viewKey
  useEffect(() => {
    setView({
      cx: (initialXRange[0] + initialXRange[1]) / 2,
      cy: (initialYRange[0] + initialYRange[1]) / 2,
      spanX: Math.max(1, initialXRange[1] - initialXRange[0]),
      spanY: Math.max(1, initialYRange[1] - initialYRange[0]),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40) {
        setSize({
          width: Math.round(rect.width),
          height: aspectHeight,
        });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspectHeight]);

  // Equal scale on both axes so circles never deform
  const pad = 28;
  const innerW = Math.max(100, size.width - pad * 2);
  const innerH = Math.max(100, size.height - pad * 2);
  const scale = Math.min(innerW / view.spanX, innerH / view.spanY);

  const worldW = size.width / scale;
  const worldH = size.height / scale;
  const xmin = view.cx - worldW / 2;
  const xmax = view.cx + worldW / 2;
  const ymin = view.cy - worldH / 2;
  const ymax = view.cy + worldH / 2;

  const toSx = (x: number) => (x - xmin) * scale;
  const toSy = (y: number) => (ymax - y) * scale;
  const toWx = (sx: number) => xmin + sx / scale;
  const toWy = (sy: number) => ymax - sy / scale;

  const dragRef = useRef<
    | { mode: 'point'; id: string }
    | { mode: 'pan'; startX: number; startY: number; origCx: number; origCy: number }
    | null
  >(null);

  const getLocalPos = (e: React.PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { sx: 0, sy: 0 };
    return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
  };

  const handlePointerDownSvg = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive) return;
    if (e.target === svgRef.current || (e.target as Element).getAttribute('data-pan') === 'true') {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        origCx: view.cx,
        origCy: view.cy,
      };
    }
  };

  const handlePointerMoveSvg = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.mode === 'pan') {
      const dx = (e.clientX - drag.startX) / scale;
      const dy = (e.clientY - drag.startY) / scale;
      setView((prev) => ({
        ...prev,
        cx: drag.origCx - dx,
        cy: drag.origCy + dy,
      }));
    } else if (drag.mode === 'point' && onDragPoint) {
      const { sx, sy } = getLocalPos(e);
      const wx = toWx(sx);
      const wy = toWy(sy);
      onDragPoint(drag.id, wx, wy);
    }
  };

  const handlePointerUpSvg = () => {
    dragRef.current = null;
  };

  const handleZoom = (factor: number) => {
    setView((prev) => ({
      ...prev,
      spanX: Math.min(120, Math.max(1.5, prev.spanX * factor)),
      spanY: Math.min(120, Math.max(1.5, prev.spanY * factor)),
    }));
  };

  const handleReset = () => {
    setView({
      cx: initCx,
      cy: initCy,
      spanX: initSpanX,
      spanY: initSpanY,
    });
  };

  // Grid ticks
  const step = niceStep(Math.max(worldW, worldH));
  const xTicks: number[] = [];
  for (let x = Math.ceil(xmin / step) * step; x <= xmax; x += step) {
    xTicks.push(Math.round(x * 1000) / 1000);
  }
  const yTicks: number[] = [];
  for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) {
    yTicks.push(Math.round(y * 1000) / 1000);
  }

  const originX = toSx(0);
  const originY = toSy(0);
  const arrowId = useRef(`arr-${Math.random().toString(36).slice(2, 8)}`).current;

  return (
    <div
      ref={containerRef}
      className={`relative w-full select-none overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 ${className}`}
      style={{ height: aspectHeight }}
    >
      <svg
        ref={svgRef}
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="img"
        aria-label={ariaLabel}
        className={`block h-full w-full touch-none ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
        onPointerDown={handlePointerDownSvg}
        onPointerMove={handlePointerMoveSvg}
        onPointerUp={handlePointerUpSvg}
        onPointerCancel={handlePointerUpSvg}
      >
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-rose-600 dark:text-rose-400" />
          </marker>
        </defs>

        {/* Background hit area for panning */}
        <rect
          data-pan="true"
          x={0}
          y={0}
          width={size.width}
          height={size.height}
          fill="transparent"
        />

        {/* Grid lines */}
        <g className="stroke-slate-200/80 dark:stroke-slate-800" strokeWidth={1}>
          {xTicks.map((x) => (
            <line key={`gx-${x}`} x1={toSx(x)} y1={0} x2={toSx(x)} y2={size.height} data-pan="true" />
          ))}
          {yTicks.map((y) => (
            <line key={`gy-${y}`} x1={0} y1={toSy(y)} x2={size.width} y2={toSy(y)} data-pan="true" />
          ))}
        </g>

        {/* Axes */}
        <g className="stroke-slate-400 dark:stroke-slate-500" strokeWidth={1.4}>
          {originY >= 0 && originY <= size.height && (
            <line x1={0} y1={originY} x2={size.width} y2={originY} data-pan="true" />
          )}
          {originX >= 0 && originX <= size.width && (
            <line x1={originX} y1={0} x2={originX} y2={size.height} data-pan="true" />
          )}
        </g>

        {/* Axis labels x, y */}
        {originY >= 12 && originY <= size.height - 8 && (
          <text
            x={size.width - 10}
            y={Math.min(size.height - 6, Math.max(14, originY - 6))}
            textAnchor="end"
            className="fill-slate-600 font-mono text-[11px] font-semibold dark:fill-slate-400"
          >
            x
          </text>
        )}
        {originX >= 10 && originX <= size.width - 14 && (
          <text
            x={Math.min(size.width - 12, Math.max(8, originX + 7))}
            y={14}
            className="fill-slate-600 font-mono text-[11px] font-semibold dark:fill-slate-400"
          >
            y
          </text>
        )}

        {/* Tick labels */}
        <g className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400">
          {xTicks
            .filter((x) => Math.abs(x) > 1e-6)
            .map((x) => {
              const sx = toSx(x);
              if (sx < 18 || sx > size.width - 18) return null;
              const ty =
                originY >= 0 && originY <= size.height - 16
                  ? originY + 13
                  : originY < 0
                    ? 12
                    : size.height - 5;
              return (
                <text key={`tx-${x}`} x={sx} y={ty} textAnchor="middle">
                  {x}
                </text>
              );
            })}
          {yTicks
            .filter((y) => Math.abs(y) > 1e-6)
            .map((y) => {
              const sy = toSy(y);
              if (sy < 14 || sy > size.height - 14) return null;
              const tx =
                originX >= 22 && originX <= size.width
                  ? originX - 6
                  : originX < 22
                    ? 18
                    : size.width - 6;
              return (
                <text key={`ty-${y}`} x={tx} y={sy + 3} textAnchor="end">
                  {y}
                </text>
              );
            })}
          {originX >= 10 && originX <= size.width - 10 && originY >= 10 && originY <= size.height - 10 && (
            <text x={originX - 5} y={originY + 12} textAnchor="end">
              O
            </text>
          )}
        </g>

        {/* Traces (e.g. parametric motion path) */}
        {traces.map((tr, i) => {
          if (tr.points.length < 2) return null;
          const d = tr.points
            .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSx(p.x).toFixed(2)} ${toSy(p.y).toFixed(2)}`)
            .join(' ');
          return (
            <path
              key={`tr-${i}`}
              d={d}
              fill="none"
              stroke={tr.color || '#0284c7'}
              strokeWidth={tr.width || 2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Lines */}
        {lines.map((ln, i) => {
          const seg = clipLineToBox(ln.a, ln.b, ln.c, xmin, xmax, ymin, ymax);
          if (!seg) return null;
          const x1 = toSx(seg[0].x);
          const y1 = toSy(seg[0].y);
          const x2 = toSx(seg[1].x);
          const y2 = toSy(seg[1].y);
          const lx = x1 + (x2 - x1) * 0.82;
          const ly = y1 + (y2 - y1) * 0.82;
          return (
            <g key={`ln-${i}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={ln.color || '#d97706'}
                strokeWidth={ln.width || 2}
                strokeDasharray={ln.dashed ? '6 4' : undefined}
              />
              {ln.label && (
                <text
                  x={Math.min(size.width - 14, Math.max(14, lx + 6))}
                  y={Math.min(size.height - 8, Math.max(14, ly - 6))}
                  fill={ln.color || '#b45309'}
                  className="font-mono text-[11px] font-semibold"
                >
                  {ln.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Circles & Arcs */}
        {circles.map((c, i) => {
          if (c.r <= 0 || !Number.isFinite(c.r)) return null;
          const color = c.color || '#0284c7';
          if (c.arc) {
            const pathD = arcSvgPath(c.cx, c.cy, c.r, c.arc[0], c.arc[1], toSx, toSy);
            return (
              <g key={`cir-${i}`}>
                {/* Faint full guide circle */}
                <circle
                  cx={toSx(c.cx)}
                  cy={toSy(c.cy)}
                  r={c.r * scale}
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.2}
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
                {c.label && (
                  <text
                    x={toSx(c.cx + c.r * 0.72)}
                    y={toSy(c.cy + c.r * 0.72) - 4}
                    fill={color}
                    className="font-mono text-[11px] font-semibold"
                  >
                    {c.label}
                  </text>
                )}
              </g>
            );
          }
          return (
            <g key={`cir-${i}`}>
              <circle
                cx={toSx(c.cx)}
                cy={toSy(c.cy)}
                r={c.r * scale}
                fill={c.fill || 'rgba(2, 132, 199, 0.05)'}
                stroke={color}
                strokeWidth={2.2}
                strokeDasharray={c.dashed ? '6 4' : undefined}
              />
              {c.label && (
                <text
                  x={toSx(c.cx + c.r * 0.72)}
                  y={toSy(c.cy + c.r * 0.72) - 4}
                  fill={color}
                  className="font-mono text-[11px] font-semibold"
                >
                  {c.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Right-angle square markers */}
        {rightAngles.map((ra, i) => {
          const v1x = ra.p1.x - ra.vertex.x;
          const v1y = ra.p1.y - ra.vertex.y;
          const l1 = Math.hypot(v1x, v1y);
          const v2x = ra.p2.x - ra.vertex.x;
          const v2y = ra.p2.y - ra.vertex.y;
          const l2 = Math.hypot(v2x, v2y);
          if (l1 < 1e-6 || l2 < 1e-6) return null;
          const uSize = (ra.size ?? 12) / scale;
          const u1x = (v1x / l1) * uSize;
          const u1y = (v1y / l1) * uSize;
          const u2x = (v2x / l2) * uSize;
          const u2y = (v2y / l2) * uSize;
          const pA = { x: ra.vertex.x + u1x, y: ra.vertex.y + u1y };
          const pB = { x: ra.vertex.x + u1x + u2x, y: ra.vertex.y + u1y + u2y };
          const pC = { x: ra.vertex.x + u2x, y: ra.vertex.y + u2y };
          const d = `M ${toSx(pA.x)} ${toSy(pA.y)} L ${toSx(pB.x)} ${toSy(pB.y)} L ${toSx(pC.x)} ${toSy(pC.y)}`;
          return (
            <path
              key={`ra-${i}`}
              d={d}
              fill="none"
              stroke={ra.color || '#059669'}
              strokeWidth={1.6}
            />
          );
        })}

        {/* Segments & Vectors */}
        {segments.map((seg, i) => {
          const x1 = toSx(seg.x1);
          const y1 = toSy(seg.y1);
          const x2 = toSx(seg.x2);
          const y2 = toSy(seg.y2);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          return (
            <g key={`seg-${i}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={seg.color || '#059669'}
                strokeWidth={2}
                strokeDasharray={seg.dashed ? '5 4' : undefined}
                markerEnd={seg.arrow ? `url(#${arrowId})` : undefined}
              />
              {seg.label && (
                <text
                  x={mx + 5}
                  y={my - 5}
                  fill={seg.color || '#047857'}
                  className="font-mono text-[11px] font-semibold"
                >
                  {seg.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Points */}
        {points.map((pt, i) => {
          const sx = toSx(pt.x);
          const sy = toSy(pt.y);
          const color = pt.color || '#0284c7';
          const ox = pt.labelOffset?.[0] ?? 8;
          const oy = pt.labelOffset?.[1] ?? -8;
          return (
            <g key={pt.id || `pt-${i}`}>
              {pt.draggable && pt.id && (
                <circle
                  cx={sx}
                  cy={sy}
                  r={22}
                  fill="transparent"
                  className="cursor-move"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    svgRef.current?.setPointerCapture(e.pointerId);
                    dragRef.current = { mode: 'point', id: pt.id! };
                  }}
                />
              )}
              {pt.draggable && (
                <circle cx={sx} cy={sy} r={9} fill={color} fillOpacity={0.18} pointerEvents="none" />
              )}
              <circle
                cx={sx}
                cy={sy}
                r={pt.radius ?? (pt.draggable ? 5.5 : 4.2)}
                fill={color}
                stroke="#ffffff"
                strokeWidth={1.8}
                pointerEvents="none"
              />
              {pt.label && (
                <text
                  x={sx + ox}
                  y={sy + oy}
                  fill={color}
                  pointerEvents="none"
                  className="stroke-white font-mono text-[12px] font-bold dark:stroke-slate-900"
                  style={{ paintOrder: 'stroke', strokeWidth: 3, strokeLinejoin: 'round' }}
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Compact Zoom / Reset Controls */}
      {interactive && (
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-lg border border-slate-200 bg-white/90 p-1 shadow-xs backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={() => handleZoom(0.75)}
            aria-label={lang === 'vi' ? 'Phóng to' : 'Zoom in'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.33)}
            aria-label={lang === 'vi' ? 'Thu nhỏ' : 'Zoom out'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label={lang === 'vi' ? 'Đặt lại góc nhìn' : 'Reset view'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * Plot wrapper matching SGK_ITEMS Plot specification strictly.
 */
export const PlotView: React.FC<{ plot: Plot; lang: 'vi' | 'en'; height?: number }> = ({
  plot,
  lang,
  height = 280,
}) => {
  return (
    <CoordPlane
      initialXRange={plot.xRange}
      initialYRange={plot.yRange}
      circles={plot.circles?.map((c) => ({
        cx: c.cx,
        cy: c.cy,
        r: c.r,
        label: c.label,
        arc: c.arc,
        color: '#0284c7',
      }))}
      lines={plot.lines?.map((l) => ({
        a: l.a,
        b: l.b,
        c: l.c,
        label: l.label,
        color: '#d97706',
      }))}
      points={plot.points?.map((p) => ({
        x: p.x,
        y: p.y,
        label: p.label,
        color: '#e11d48',
      }))}
      aspectHeight={height}
      lang={lang}
      ariaLabel={plot.title[lang]}
    />
  );
};
