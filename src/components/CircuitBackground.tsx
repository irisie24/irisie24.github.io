import { useEffect, useRef } from 'react';

interface CircuitBackgroundProps {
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

const PILL_OR_CARD_SELECTOR =
  '[data-bento-card], [data-pill-box], nav, button, a, input, select, textarea, form';

// Balanced full-viewport PCB traces covering margins and center bands seamlessly
const TRACE_TEMPLATES: {
  coords: [number, number][];
  tint: 'lavender' | 'violet' | 'forest';
  speed: number;
}[] = [
  {
    coords: [
      [0.01, 0.14],
      [0.12, 0.14],
      [0.18, 0.21],
      [0.32, 0.21],
      [0.38, 0.14],
      [0.49, 0.14],
    ],
    tint: 'violet',
    speed: 0.052,
  },
  {
    coords: [
      [0.99, 0.12],
      [0.86, 0.12],
      [0.8, 0.2],
      [0.68, 0.2],
      [0.62, 0.28],
    ],
    tint: 'lavender',
    speed: 0.056,
  },
  {
    coords: [
      [0.03, 0.44],
      [0.11, 0.44],
      [0.17, 0.37],
      [0.25, 0.37],
    ],
    tint: 'forest',
    speed: 0.044,
  },
  {
    coords: [
      [0.97, 0.42],
      [0.88, 0.42],
      [0.82, 0.5],
      [0.72, 0.5],
      [0.67, 0.44],
    ],
    tint: 'violet',
    speed: 0.048,
  },
  {
    coords: [
      [0.02, 0.74],
      [0.15, 0.74],
      [0.22, 0.67],
      [0.37, 0.67],
      [0.43, 0.74],
      [0.57, 0.74],
    ],
    tint: 'lavender',
    speed: 0.046,
  },
  {
    coords: [
      [0.98, 0.78],
      [0.85, 0.78],
      [0.79, 0.7],
      [0.66, 0.7],
      [0.6, 0.82],
      [0.46, 0.82],
    ],
    tint: 'forest',
    speed: 0.04,
  },
  {
    coords: [
      [0.24, 0.04],
      [0.24, 0.11],
      [0.3, 0.17],
      [0.42, 0.17],
    ],
    tint: 'forest',
    speed: 0.038,
  },
  {
    coords: [
      [0.74, 0.94],
      [0.74, 0.86],
      [0.81, 0.8],
      [0.93, 0.8],
    ],
    tint: 'lavender',
    speed: 0.045,
  },
  {
    coords: [
      [0.06, 0.92],
      [0.16, 0.92],
      [0.22, 0.86],
      [0.34, 0.86],
    ],
    tint: 'violet',
    speed: 0.05,
  },
  {
    coords: [
      [0.94, 0.61],
      [0.87, 0.61],
      [0.82, 0.56],
      [0.76, 0.56],
    ],
    tint: 'forest',
    speed: 0.042,
  },
];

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
      const diag = ady;
      out.push({
        x: prev.x + Math.sign(dx) * diag,
        y: prev.y + Math.sign(dy) * diag,
      });
      out.push(next);
    } else {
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

function buildTraces(width: number, tileHeight: number): Trace[] {
  return TRACE_TEMPLATES.map((tpl, idx) => {
    const raw = tpl.coords.map(([nx, ny]) => ({
      x: nx * width,
      y: ny * tileHeight,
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
      pulseOffset: (idx * 0.19) % 1,
      pulseSpeed: tpl.speed,
      pulseLength: Math.min(76, totalLength * 0.25),
      tint: tpl.tint,
    };
  });
}

export function CircuitBackground({ isDark }: CircuitBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isCoarsePointer =
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(hover: none)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let tileHeight = Math.max(height, 920);
    let dpr = 1;
    let traces: Trace[] = [];
    let rafId = 0;

    // Pointer + hover-outside-pills waveform state
    let pointerX = -999;
    let pointerY = -999;
    let pointerActive = false;
    let hoveredOutsidePills = false;

    let waveAlpha = 0;
    let waveY = height * 0.52;
    let smoothPtrX = width * 0.5;
    let smoothPtrY = height * 0.52;
    let prevPtrX = width * 0.5;
    let prevPtrY = height * 0.52;
    let flowVx = 0;
    let flowVy = 0;

    const setWaveformAttr = (active: boolean) => {
      const nextVal = active ? 'true' : 'false';
      if (canvas.getAttribute('data-waveform-active') !== nextVal) {
        canvas.setAttribute('data-waveform-active', nextVal);
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      tileHeight = Math.max(height, 920);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traces = buildTraces(width, tileHeight);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isCoarsePointer) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;

      const el = document.elementFromPoint(
        e.clientX,
        e.clientY
      ) as HTMLElement | null;
      const insidePillOrCard = Boolean(el?.closest(PILL_OR_CARD_SELECTOR));
      hoveredOutsidePills = !insidePillOrCard;
      setWaveformAttr(hoveredOutsidePills && !prefersReduced);
    };

    const onPointerLeave = () => {
      pointerActive = false;
      hoveredOutsidePills = false;
      setWaveformAttr(false);
    };

    const drawTracesTile = (
      offsetY: number,
      tSec: number,
      baseStroke: string,
      viaStroke: string,
      viaFill: string
    ) => {
      for (const trace of traces) {
        if (trace.points.length < 2) continue;

        let proximity = 0;
        if (pointerActive && !prefersReduced) {
          let minDist = Infinity;
          for (const p of trace.points) {
            const d = Math.hypot(p.x - pointerX, p.y + offsetY - pointerY);
            if (d < minDist) minDist = d;
          }
          proximity = Math.max(0, 1 - minDist / 260);
        }

        // Base ultra-thin 1px trace
        ctx.beginPath();
        ctx.moveTo(trace.points[0].x, trace.points[0].y + offsetY);
        for (let i = 1; i < trace.points.length; i++) {
          ctx.lineTo(trace.points[i].x, trace.points[i].y + offsetY);
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle = baseStroke;
        ctx.stroke();

        // Cursor-illuminated lavender/violet sheen
        if (proximity > 0.02) {
          ctx.beginPath();
          ctx.moveTo(trace.points[0].x, trace.points[0].y + offsetY);
          for (let i = 1; i < trace.points.length; i++) {
            ctx.lineTo(trace.points[i].x, trace.points[i].y + offsetY);
          }
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = isDark
            ? `rgba(218, 191, 255, ${(proximity * 0.36).toFixed(3)})`
            : `rgba(144, 122, 214, ${(proximity * 0.4).toFixed(3)})`;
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
              ctx.moveTo(pt.x, pt.y + offsetY);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y + offsetY);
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
              tailPt.y + offsetY,
              headPt.x,
              headPt.y + offsetY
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
            grad.addColorStop(0.75, `rgba(${pulseRgb}, ${isDark ? 0.44 : 0.38})`);
            grad.addColorStop(1, `rgba(${pulseRgb}, ${isDark ? 0.74 : 0.64})`);

            ctx.lineWidth = 1.55;
            ctx.lineCap = 'round';
            ctx.strokeStyle = grad;
            ctx.stroke();

            if (headDist >= 0 && headDist <= trace.totalLength) {
              ctx.beginPath();
              ctx.arc(headPt.x, headPt.y + offsetY, 1.9, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${pulseRgb}, ${isDark ? 0.8 : 0.72})`;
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
          const ey = ep.y + offsetY;
          if (ey < -10 || ey > height + 10) continue;
          ctx.beginPath();
          ctx.arc(ep.x, ey, 3.1, 0, Math.PI * 2);
          ctx.fillStyle = viaFill;
          ctx.fill();
          ctx.lineWidth = 1.05;
          ctx.strokeStyle =
            proximity > 0.1
              ? isDark
                ? 'rgba(218, 191, 255, 0.72)'
                : 'rgba(144, 122, 214, 0.72)'
              : viaStroke;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ep.x, ey, 1.05, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? 'rgba(167, 201, 87, 0.44)'
            : 'rgba(106, 153, 78, 0.48)';
          ctx.fill();
        }
      }
    };

    const drawBackgroundWaveform = (tSec: number, scrollOffset: number) => {
      const targetAlpha =
        !prefersReduced && !isCoarsePointer && hoveredOutsidePills ? 1 : 0;
      waveAlpha += (targetAlpha - waveAlpha) * 0.065;

      if (waveAlpha < 0.01) return;

      // Track smooth pointer position & gentle hydrodynamic flow velocity
      const dx = pointerX - prevPtrX;
      const dy = pointerY - prevPtrY;
      prevPtrX = pointerX;
      prevPtrY = pointerY;
      flowVx = flowVx * 0.88 + Math.max(-28, Math.min(28, dx)) * 0.12;
      flowVy = flowVy * 0.88 + Math.max(-28, Math.min(28, dy)) * 0.12;

      smoothPtrX += (pointerX - smoothPtrX) * 0.095;
      smoothPtrY += (pointerY - smoothPtrY) * 0.095;
      const clampedY = Math.max(height * 0.18, Math.min(height * 0.82, smoothPtrY));
      waveY += (clampedY - waveY) * 0.045;

      const nx = Math.max(0, Math.min(1, smoothPtrX / Math.max(1, width)));
      const scrollDrift = scrollOffset * 0.0028;
      const segments = 96;

      // Three interwoven silk/signal threads drifting organically like filaments in water
      const threads = [
        {
          // Primary soft-violet / lavender silk strand
          yOffset: -10,
          slope: -height * 0.11,
          speed: 0.42,
          phase: 0.4,
          amp1: 48,
          amp2: 26,
          amp3: 11,
          freq1: 1.25,
          freq2: 2.35,
          freq3: 4.15,
          pullScale: 0.52,
          lineWidth: 1.55,
          color: isDark
            ? `rgba(218, 191, 255, ${(0.5 * waveAlpha).toFixed(3)})`
            : `rgba(144, 122, 214, ${(0.44 * waveAlpha).toFixed(3)})`,
          midColor: isDark
            ? `rgba(182, 152, 238, ${(0.34 * waveAlpha).toFixed(3)})`
            : `rgba(144, 122, 214, ${(0.28 * waveAlpha).toFixed(3)})`,
        },
        {
          // Secondary pale-lavender buoyant filament
          yOffset: 24,
          slope: height * 0.09,
          speed: 0.34,
          phase: 2.3,
          amp1: 56,
          amp2: 22,
          amp3: 9,
          freq1: 1.05,
          freq2: 2.05,
          freq3: 3.7,
          pullScale: 0.38,
          lineWidth: 1.15,
          color: isDark
            ? `rgba(218, 191, 255, ${(0.3 * waveAlpha).toFixed(3)})`
            : `rgba(162, 138, 224, ${(0.32 * waveAlpha).toFixed(3)})`,
          midColor: isDark
            ? `rgba(218, 191, 255, ${(0.18 * waveAlpha).toFixed(3)})`
            : `rgba(195, 168, 245, ${(0.22 * waveAlpha).toFixed(3)})`,
        },
        {
          // Tertiary olive / forest thread weaving gently across
          yOffset: -30,
          slope: height * 0.07,
          speed: 0.38,
          phase: 4.2,
          amp1: 44,
          amp2: 24,
          amp3: 10,
          freq1: 1.38,
          freq2: 2.6,
          freq3: 4.5,
          pullScale: 0.44,
          lineWidth: 1.3,
          color: isDark
            ? `rgba(167, 201, 87, ${(0.36 * waveAlpha).toFixed(3)})`
            : `rgba(106, 153, 78, ${(0.34 * waveAlpha).toFixed(3)})`,
          midColor: isDark
            ? `rgba(130, 172, 92, ${(0.22 * waveAlpha).toFixed(3)})`
            : `rgba(138, 178, 86, ${(0.22 * waveAlpha).toFixed(3)})`,
        },
      ];

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const th of threads) {
        const pts: Point[] = [];
        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          // Subtle horizontal ripple from water current so threads never feel stiffly vertical-only
          const dist = u - nx;
          const absDist = Math.abs(dist);
          const currentWeight = Math.exp(-Math.pow(absDist / 0.24, 2));

          const xDrift =
            Math.sin(u * Math.PI * 2.2 + tSec * th.speed + th.phase) * 14 +
            flowVx * currentWeight * 1.1;
          const x = u * width + xDrift;

          // Sweeping non-horizontal organic spline + slow water undulations
          const spineY =
            waveY +
            th.yOffset +
            (u - 0.5) * th.slope +
            Math.sin(u * Math.PI * th.freq1 - tSec * th.speed + th.phase + scrollDrift) *
              th.amp1 +
            Math.cos(
              u * Math.PI * th.freq2 + tSec * (th.speed * 0.72) + th.phase * 1.4 - scrollDrift * 0.8
            ) *
              th.amp2 +
            Math.sin(u * Math.PI * th.freq3 - tSec * (th.speed * 1.45) + th.phase * 0.7) *
              th.amp3;

          // Gentle fluid wake bowing smoothly toward pointer & cursor drift
          const pointerPull =
            currentWeight * ((smoothPtrY - spineY) * th.pullScale + flowVy * 1.4);

          pts.push({
            x,
            y: spineY + pointerPull,
          });
        }

        // Smooth quadratic Bezier curve through midpoints for silk-like continuity
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) * 0.5;
          const yc = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);

        // Edge-faded silk stroke gradient (fades seamlessly into canvas edges)
        const strokeGrad = ctx.createLinearGradient(0, 0, width, 0);
        strokeGrad.addColorStop(0, 'rgba(144, 122, 214, 0)');
        strokeGrad.addColorStop(0.14, th.midColor);
        strokeGrad.addColorStop(Math.max(0.2, Math.min(0.8, nx)), th.color);
        strokeGrad.addColorStop(0.86, th.midColor);
        strokeGrad.addColorStop(1, 'rgba(144, 122, 214, 0)');

        ctx.lineWidth = th.lineWidth;
        ctx.strokeStyle = strokeGrad;
        ctx.stroke();
      }

      ctx.restore();
    };

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const tSec = timeMs * 0.001;
      const scrollY = window.scrollY || 0;

      const baseStroke = isDark
        ? 'rgba(167, 201, 87, 0.11)'
        : 'rgba(106, 153, 78, 0.16)';
      const viaStroke = isDark
        ? 'rgba(218, 191, 255, 0.22)'
        : 'rgba(144, 122, 214, 0.27)';
      const viaFill = isDark ? '#151715' : '#f2e8cf';

      // Seamless vertical scroll tiling across every section of the site
      const parallaxOffset = -((scrollY * 0.22) % tileHeight);
      drawTracesTile(parallaxOffset, tSec, baseStroke, viaStroke, viaFill);
      drawTracesTile(
        parallaxOffset + tileHeight,
        tSec,
        baseStroke,
        viaStroke,
        viaFill
      );

      // Background hover signal waveform (only fades in when cursor hovers outside pill boxes & cards)
      drawBackgroundWaveform(tSec, scrollY);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    if (prefersReduced) {
      draw(0);
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className="bg-dot-grid pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        data-circuit-bg
        data-waveform-active="false"
        className="h-full w-full"
      />
    </div>
  );
}
