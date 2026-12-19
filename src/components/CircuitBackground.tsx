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

interface LedDot {
  key: string;
  x: number;
  y: number;
  bornAt: number;
  duration: number;
  tone: 'lavender' | 'green';
}

const GRID_STEP = 24;
const GRID_OFFSET = 12;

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

    // Random twinkling micro-LED dots snapped to the 24px dot-grid
    let ledDots: LedDot[] = [];
    let nextLedSpawnAt = 0;
    const maxLeds = 22;

    canvas.setAttribute('data-leds-active', prefersReduced ? 'false' : 'true');

    const spawnLedDot = (nowMs: number, staggerProgress = false) => {
      const cols = Math.max(2, Math.floor((width - GRID_OFFSET) / GRID_STEP));
      const rows = Math.max(2, Math.floor((height - GRID_OFFSET) / GRID_STEP));
      const activeKeys = new Set(ledDots.map((d) => d.key));

      for (let attempt = 0; attempt < 8; attempt++) {
        const col = Math.floor(Math.random() * cols);
        const row = Math.floor(Math.random() * rows);
        const key = `${col},${row}`;
        if (activeKeys.has(key)) continue;

        const duration = 1000 + Math.random() * 450; // ~1.0s to 1.45s
        const bornAt = staggerProgress
          ? nowMs - Math.random() * duration * 0.85
          : nowMs;

        ledDots.push({
          key,
          x: col * GRID_STEP + GRID_OFFSET,
          y: row * GRID_STEP + GRID_OFFSET,
          bornAt,
          duration,
          tone: Math.random() < 0.52 ? 'lavender' : 'green',
        });
        break;
      }
    };

    // Pointer + hover-outside-pills anchored elastic thread state
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;
    let pointerActive = false;
    let hoveredOutsidePills = false;

    let waveAlpha = 0;
    let smoothPtrX = width * 0.5;
    let smoothPtrY = height * 0.5;
    let prevPtrX = width * 0.5;
    let prevPtrY = height * 0.5;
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

      // Re-seed scattered micro-LEDs cleanly on viewport resize
      if (!prefersReduced) {
        const now = performance.now();
        ledDots = [];
        const initialCount = Math.min(14, Math.max(6, Math.floor((width * height) / 95000)));
        for (let i = 0; i < initialCount; i++) {
          spawnLedDot(now, true);
        }
        nextLedSpawnAt = now + 120;
      }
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

    const drawMicroLeds = (nowMs: number) => {
      if (prefersReduced) return;

      // Expire finished LEDs
      ledDots = ledDots.filter((d) => nowMs - d.bornAt < d.duration);

      // Spawn random scattered micro-LEDs at organic intervals
      if (nowMs >= nextLedSpawnAt && ledDots.length < maxLeds) {
        spawnLedDot(nowMs, false);
        nextLedSpawnAt = nowMs + 115 + Math.random() * 85;
      }

      for (const led of ledDots) {
        const progress = (nowMs - led.bornAt) / led.duration;
        if (progress <= 0 || progress >= 1) continue;

        // Crisp micro-LED warm-up and ~1s smooth fade-out
        const intensity = Math.pow(Math.sin(progress * Math.PI), 0.85);
        if (intensity < 0.02) continue;

        const isLavender = led.tone === 'lavender';

        // Soft micro-LED radial halo
        const haloRadius = 6.5;
        const halo = ctx.createRadialGradient(
          led.x,
          led.y,
          0.4,
          led.x,
          led.y,
          haloRadius
        );

        if (isDark) {
          if (isLavender) {
            halo.addColorStop(0, `rgba(218, 191, 255, ${(0.55 * intensity).toFixed(3)})`);
            halo.addColorStop(0.45, `rgba(144, 122, 214, ${(0.22 * intensity).toFixed(3)})`);
            halo.addColorStop(1, 'rgba(144, 122, 214, 0)');
          } else {
            halo.addColorStop(0, `rgba(167, 201, 87, ${(0.52 * intensity).toFixed(3)})`);
            halo.addColorStop(0.45, `rgba(106, 153, 78, ${(0.22 * intensity).toFixed(3)})`);
            halo.addColorStop(1, 'rgba(106, 153, 78, 0)');
          }
        } else {
          if (isLavender) {
            halo.addColorStop(0, `rgba(144, 122, 214, ${(0.44 * intensity).toFixed(3)})`);
            halo.addColorStop(0.5, `rgba(218, 191, 255, ${(0.28 * intensity).toFixed(3)})`);
            halo.addColorStop(1, 'rgba(218, 191, 255, 0)');
          } else {
            halo.addColorStop(0, `rgba(106, 153, 78, ${(0.42 * intensity).toFixed(3)})`);
            halo.addColorStop(0.5, `rgba(167, 201, 87, ${(0.26 * intensity).toFixed(3)})`);
            halo.addColorStop(1, 'rgba(167, 201, 87, 0)');
          }
        }

        ctx.beginPath();
        ctx.arc(led.x, led.y, haloRadius, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // Crisp illuminated micro-LED core aligned directly over the background dot
        ctx.beginPath();
        ctx.arc(led.x, led.y, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? isLavender
            ? `rgba(235, 220, 255, ${(0.88 * intensity).toFixed(3)})`
            : `rgba(190, 224, 114, ${(0.84 * intensity).toFixed(3)})`
          : isLavender
            ? `rgba(130, 102, 210, ${(0.82 * intensity).toFixed(3)})`
            : `rgba(98, 146, 68, ${(0.8 * intensity).toFixed(3)})`;
        ctx.fill();
      }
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
      waveAlpha += (targetAlpha - waveAlpha) * 0.068;

      if (waveAlpha < 0.01) return;

      // Smooth pointer tracking + hydrodynamic inertia for elastic middle stretch
      const dx = pointerX - prevPtrX;
      const dy = pointerY - prevPtrY;
      prevPtrX = pointerX;
      prevPtrY = pointerY;
      flowVx = flowVx * 0.86 + Math.max(-32, Math.min(32, dx)) * 0.14;
      flowVy = flowVy * 0.86 + Math.max(-32, Math.min(32, dy)) * 0.14;

      smoothPtrX += (pointerX - smoothPtrX) * 0.09;
      smoothPtrY += (pointerY - smoothPtrY) * 0.09;

      // Stationary anchor coordinates pinned cleanly to opposite viewport edges
      const marginX = Math.max(18, width * 0.024);
      const startX = marginX;
      const endX = width - marginX;
      const spanX = Math.max(1, endX - startX);
      const anchorLeftBaseY = height * 0.45;
      const anchorRightBaseY = height * 0.55;

      const nx = Math.max(0.08, Math.min(0.92, (smoothPtrX - startX) / spanX));
      const scrollDrift = scrollOffset * 0.0024;
      const segments = 96;

      // Three interwoven silk/signal threads with fixed endpoints and freely flowing, elastic middles
      const threads = [
        {
          anchorOffset: 0,
          speed: 0.46,
          phase: 0.5,
          amp1: 38,
          amp2: 20,
          amp3: 9,
          freq1: 1.4,
          freq2: 2.5,
          freq3: 4.2,
          pullScale: 0.86,
          lineWidth: 1.6,
          strokeRgb: isDark ? '218, 191, 255' : '144, 122, 214',
          peakAlpha: isDark ? 0.56 : 0.48,
          baseAlpha: isDark ? 0.24 : 0.22,
        },
        {
          anchorOffset: 16,
          speed: 0.36,
          phase: 2.4,
          amp1: 44,
          amp2: 18,
          amp3: 8,
          freq1: 1.15,
          freq2: 2.1,
          freq3: 3.8,
          pullScale: 0.62,
          lineWidth: 1.15,
          strokeRgb: isDark ? '218, 191, 255' : '168, 144, 228',
          peakAlpha: isDark ? 0.34 : 0.36,
          baseAlpha: isDark ? 0.16 : 0.18,
        },
        {
          anchorOffset: -16,
          speed: 0.41,
          phase: 4.3,
          amp1: 34,
          amp2: 19,
          amp3: 9,
          freq1: 1.55,
          freq2: 2.75,
          freq3: 4.6,
          pullScale: 0.72,
          lineWidth: 1.35,
          strokeRgb: isDark ? '167, 201, 87' : '106, 153, 78',
          peakAlpha: isDark ? 0.42 : 0.38,
          baseAlpha: isDark ? 0.18 : 0.18,
        },
      ];

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const padFill = isDark ? '#151715' : '#f2e8cf';

      for (const th of threads) {
        const startY = anchorLeftBaseY + th.anchorOffset;
        const endY = anchorRightBaseY + th.anchorOffset;
        const pts: Point[] = [];

        for (let i = 0; i <= segments; i++) {
          const u = i / segments;

          // Linear chord between the two stationary endpoints
          const chordX = startX + u * spanX;
          const chordY = startY + u * (endY - startY);

          // Strict pinned-string window: identically 0 at u=0 and u=1, freely floating across middle
          const pinEnv = Math.pow(Math.sin(u * Math.PI), 1.25);

          // Free-flowing underwater silk undulation across the middle
          const waterY =
            (Math.sin(u * Math.PI * th.freq1 - tSec * th.speed + th.phase + scrollDrift) *
              th.amp1 +
              Math.cos(
                u * Math.PI * th.freq2 +
                  tSec * (th.speed * 0.72) +
                  th.phase * 1.3 -
                  scrollDrift * 0.7
              ) *
                th.amp2 +
              Math.sin(u * Math.PI * th.freq3 - tSec * (th.speed * 1.45) + th.phase * 0.6) *
                th.amp3) *
            pinEnv;

          const waterX =
            Math.sin(u * Math.PI * 2.1 + tSec * th.speed + th.phase) * 14 * pinEnv;

          // Elastic stretch toward the cursor anywhere across the screen
          const dist = Math.abs(u - nx);
          const stretchBell = Math.exp(-Math.pow(dist / 0.36, 2)) * pinEnv;

          const elasticY =
            stretchBell * ((smoothPtrY - (chordY + waterY)) * th.pullScale + flowVy * 1.15);
          const elasticX =
            stretchBell * ((smoothPtrX - chordX) * (th.pullScale * 0.14) + flowVx * 0.9);

          pts.push({
            x: chordX + waterX + elasticX,
            y: chordY + waterY + elasticY,
          });
        }

        // Smooth quadratic Bezier curve starting & ending strictly at stationary anchor points
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) * 0.5;
          const yc = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);

        const grad = ctx.createLinearGradient(startX, startY, endX, endY);
        grad.addColorStop(0, `rgba(${th.strokeRgb}, ${(th.baseAlpha * waveAlpha).toFixed(3)})`);
        grad.addColorStop(
          Math.max(0.12, Math.min(0.88, nx)),
          `rgba(${th.strokeRgb}, ${(th.peakAlpha * waveAlpha).toFixed(3)})`
        );
        grad.addColorStop(1, `rgba(${th.strokeRgb}, ${(th.baseAlpha * waveAlpha).toFixed(3)})`);

        ctx.lineWidth = th.lineWidth;
        ctx.strokeStyle = grad;
        ctx.stroke();

        // Subtle stationary PCB anchor terminal pads at fixed start and end points
        for (const anchor of [
          { x: startX, y: startY },
          { x: endX, y: endY },
        ]) {
          ctx.beginPath();
          ctx.arc(anchor.x, anchor.y, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = padFill;
          ctx.fill();
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = `rgba(${th.strokeRgb}, ${(0.55 * waveAlpha).toFixed(3)})`;
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const tSec = timeMs * 0.001;
      const scrollY = window.scrollY || 0;

      // 1. Twinkling random micro-LEDs aligned with the background dot-grid
      drawMicroLeds(timeMs);

      const baseStroke = isDark
        ? 'rgba(167, 201, 87, 0.11)'
        : 'rgba(106, 153, 78, 0.16)';
      const viaStroke = isDark
        ? 'rgba(218, 191, 255, 0.22)'
        : 'rgba(144, 122, 214, 0.27)';
      const viaFill = isDark ? '#151715' : '#f2e8cf';

      // 2. Seamless vertical scroll tiling of PCB traces across every section
      const parallaxOffset = -((scrollY * 0.22) % tileHeight);
      drawTracesTile(parallaxOffset, tSec, baseStroke, viaStroke, viaFill);
      drawTracesTile(
        parallaxOffset + tileHeight,
        tSec,
        baseStroke,
        viaStroke,
        viaFill
      );

      // 3. Anchored, elastic water-flowing telemetry threads on hover outside pill boxes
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
        data-leds-active="false"
        className="h-full w-full"
      />
    </div>
  );
}
