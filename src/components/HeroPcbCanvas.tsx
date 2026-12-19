import { useEffect, useRef } from 'react';

interface HeroPcbCanvasProps {
  isDark: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface Trace {
  points: Point[];
  segments: number[];
  totalLength: number;
  pulseOffset: number;
  pulseSpeed: number;
  pulseLength: number;
  tint: 'lavender' | 'violet' | 'forest';
}

// Normalized [0..1] geometric PCB traces with strict 45-degree bends
const TRACE_TEMPLATES: {
  coords: [number, number][];
  tint: 'lavender' | 'violet' | 'forest';
  speed: number;
}[] = [
  {
    coords: [
      [0.02, 0.18],
      [0.14, 0.18],
      [0.2, 0.26],
      [0.36, 0.26],
      [0.42, 0.18],
      [0.54, 0.18],
    ],
    tint: 'violet',
    speed: 0.055,
  },
  {
    coords: [
      [0.04, 0.78],
      [0.16, 0.78],
      [0.22, 0.7],
      [0.38, 0.7],
      [0.44, 0.78],
      [0.6, 0.78],
    ],
    tint: 'lavender',
    speed: 0.048,
  },
  {
    coords: [
      [0.98, 0.14],
      [0.84, 0.14],
      [0.78, 0.22],
      [0.64, 0.22],
      [0.58, 0.3],
    ],
    tint: 'violet',
    speed: 0.06,
  },
  {
    coords: [
      [0.96, 0.84],
      [0.82, 0.84],
      [0.76, 0.74],
      [0.62, 0.74],
      [0.56, 0.86],
      [0.42, 0.86],
    ],
    tint: 'forest',
    speed: 0.042,
  },
  {
    coords: [
      [0.08, 0.48],
      [0.15, 0.48],
      [0.21, 0.4],
      [0.29, 0.4],
    ],
    tint: 'lavender',
    speed: 0.052,
  },
  {
    coords: [
      [0.92, 0.46],
      [0.84, 0.46],
      [0.78, 0.56],
      [0.68, 0.56],
      [0.63, 0.48],
    ],
    tint: 'violet',
    speed: 0.05,
  },
  {
    coords: [
      [0.28, 0.06],
      [0.28, 0.13],
      [0.34, 0.19],
      [0.48, 0.19],
    ],
    tint: 'forest',
    speed: 0.04,
  },
  {
    coords: [
      [0.72, 0.94],
      [0.72, 0.86],
      [0.78, 0.8],
      [0.9, 0.8],
    ],
    tint: 'lavender',
    speed: 0.045,
  },
];

function pointAlongTrace(trace: Trace, distance: number): Point {
  const clamped = Math.max(0, Math.min(trace.totalLength, distance));
  let acc = 0;
  for (let i = 0; i < trace.segments.length; i++) {
    const segLen = trace.segments[i];
    if (acc + segLen >= clamped || i === trace.segments.length - 1) {
      const t = segLen > 0 ? (clamped - acc) / segLen : 0;
      const a = trace.points[i];
      const b = trace.points[i + 1];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
    acc += segLen;
  }
  return trace.points[0];
}

// Enforce strict geometric 0°, 90°, or 45° PCB routing at any viewport aspect ratio
function snapTraceTo45Deg(rawPoints: Point[]): Point[] {
  if (rawPoints.length < 2) return rawPoints;
  const out: Point[] = [rawPoints[0]];
  for (let i = 1; i < rawPoints.length; i++) {
    const prev = out[out.length - 1];
    const next = rawPoints[i];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);

    if (adx < 1 || ady < 1 || Math.abs(adx - ady) < 1) {
      out.push(next);
    } else if (adx > ady) {
      // Diagonal 45° bend followed by horizontal run
      const diag = ady;
      out.push({
        x: prev.x + Math.sign(dx) * diag,
        y: prev.y + Math.sign(dy) * diag,
      });
      out.push(next);
    } else {
      // Diagonal 45° bend followed by vertical run
      const diag = adx;
      out.push({
        x: prev.x + Math.sign(dx) * diag,
        y: prev.y + Math.sign(dy) * diag,
      });
      out.push(next);
    }
  }
  return out;
}

function buildTraces(width: number, height: number): Trace[] {
  return TRACE_TEMPLATES.map((tpl, idx) => {
    const raw = tpl.coords.map(([nx, ny]) => ({
      x: nx * width,
      y: ny * height,
    }));
    const points = snapTraceTo45Deg(raw);
    const segments: number[] = [];
    let totalLength = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const len = Math.hypot(
        points[i + 1].x - points[i].x,
        points[i + 1].y - points[i].y
      );
      segments.push(len);
      totalLength += len;
    }
    return {
      points,
      segments,
      totalLength,
      pulseOffset: (idx * 0.23) % 1,
      pulseSpeed: tpl.speed,
      pulseLength: Math.min(72, totalLength * 0.24),
      tint: tpl.tint,
    };
  });
}

export function HeroPcbCanvas({ isDark }: HeroPcbCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let traces: Trace[] = [];
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traces = buildTraces(width, height);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active:
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const tSec = timeMs * 0.001;
      const ptr = pointerRef.current;

      const baseStroke = isDark
        ? 'rgba(167, 201, 87, 0.13)'
        : 'rgba(106, 153, 78, 0.18)';
      const viaStroke = isDark
        ? 'rgba(218, 191, 255, 0.25)'
        : 'rgba(144, 122, 214, 0.30)';
      const viaFill = isDark ? '#151715' : '#f2e8cf';

      for (const trace of traces) {
        if (trace.points.length < 2) continue;

        // Compute nearest distance from pointer to any vertex for soft illumination
        let proximity = 0;
        if (ptr.active && !prefersReduced) {
          let minDist = Infinity;
          for (const p of trace.points) {
            const d = Math.hypot(p.x - ptr.x, p.y - ptr.y);
            if (d < minDist) minDist = d;
          }
          proximity = Math.max(0, 1 - minDist / 260);
        }

        // Base ultra-thin 1px trace
        ctx.beginPath();
        ctx.moveTo(trace.points[0].x, trace.points[0].y);
        for (let i = 1; i < trace.points.length; i++) {
          ctx.lineTo(trace.points[i].x, trace.points[i].y);
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle = baseStroke;
        ctx.stroke();

        // Cursor-illuminated lavender/violet trace sheen
        if (proximity > 0.02) {
          ctx.beginPath();
          ctx.moveTo(trace.points[0].x, trace.points[0].y);
          for (let i = 1; i < trace.points.length; i++) {
            ctx.lineTo(trace.points[i].x, trace.points[i].y);
          }
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = isDark
            ? `rgba(218, 191, 255, ${(proximity * 0.38).toFixed(3)})`
            : `rgba(144, 122, 214, ${(proximity * 0.42).toFixed(3)})`;
          ctx.stroke();
        }

        // Slow traveling signal packet pulse along trace
        if (!prefersReduced && trace.totalLength > 10) {
          const progress = (trace.pulseOffset + tSec * trace.pulseSpeed) % 1;
          const headDist = progress * (trace.totalLength + trace.pulseLength);
          const tailDist = headDist - trace.pulseLength;
          const samples = 12;

          ctx.beginPath();
          let started = false;
          for (let s = 0; s <= samples; s++) {
            const d = tailDist + (s / samples) * trace.pulseLength;
            if (d < 0 || d > trace.totalLength) continue;
            const pt = pointAlongTrace(trace, d);
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          }

          if (started) {
            const headPt = pointAlongTrace(
              trace,
              Math.min(trace.totalLength, Math.max(0, headDist))
            );
            const tailPt = pointAlongTrace(
              trace,
              Math.min(trace.totalLength, Math.max(0, tailDist))
            );
            const grad = ctx.createLinearGradient(
              tailPt.x,
              tailPt.y,
              headPt.x,
              headPt.y
            );
            const pulseRgb =
              trace.tint === 'forest'
                ? isDark
                  ? '167, 201, 87'
                  : '106, 153, 78'
                : trace.tint === 'lavender'
                  ? isDark
                    ? '218, 191, 255'
                    : '144, 122, 214'
                  : '144, 122, 214';

            grad.addColorStop(0, `rgba(${pulseRgb}, 0)`);
            grad.addColorStop(0.75, `rgba(${pulseRgb}, ${isDark ? 0.48 : 0.42})`);
            grad.addColorStop(1, `rgba(${pulseRgb}, ${isDark ? 0.78 : 0.68})`);

            ctx.lineWidth = 1.6;
            ctx.lineCap = 'round';
            ctx.strokeStyle = grad;
            ctx.stroke();

            // Tiny packet head dot
            if (headDist >= 0 && headDist <= trace.totalLength) {
              ctx.beginPath();
              ctx.arc(headPt.x, headPt.y, 2, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${pulseRgb}, ${isDark ? 0.85 : 0.75})`;
              ctx.fill();
            }
          }
        }

        // Tiny via-pad circles at endpoints
        const endpoints = [
          trace.points[0],
          trace.points[trace.points.length - 1],
        ];
        for (const ep of endpoints) {
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = viaFill;
          ctx.fill();
          ctx.lineWidth = 1.1;
          ctx.strokeStyle =
            proximity > 0.1
              ? isDark
                ? 'rgba(218, 191, 255, 0.75)'
                : 'rgba(144, 122, 214, 0.75)'
              : viaStroke;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ep.x, ep.y, 1.1, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? 'rgba(167, 201, 87, 0.45)'
            : 'rgba(106, 153, 78, 0.5)';
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    if (prefersReduced) {
      draw(0);
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
