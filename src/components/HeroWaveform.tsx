import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface HeroWaveformProps {
  isDark: boolean;
}

export function HeroWaveform({ isDark }: HeroWaveformProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef<{
    nx: number;
    ny: number;
    targetNx: number;
    targetNy: number;
    strength: number;
    targetStrength: number;
  }>({
    nx: 0.5,
    ny: 0.5,
    targetNx: 0.5,
    targetNy: 0.5,
    strength: 0,
    targetStrength: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const trigger = ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const heroEl = document.getElementById('hero');
      const refRect = (heroEl ?? container).getBoundingClientRect();
      const insideHero =
        e.clientX >= refRect.left &&
        e.clientX <= refRect.right &&
        e.clientY >= refRect.top &&
        e.clientY <= refRect.bottom;

      if (insideHero) {
        const cRect = canvas.getBoundingClientRect();
        const nx = Math.max(
          0,
          Math.min(1, (e.clientX - cRect.left) / Math.max(1, cRect.width))
        );
        const ny = Math.max(
          0,
          Math.min(1, (e.clientY - cRect.top) / Math.max(1, cRect.height))
        );
        pointerRef.current.targetNx = nx;
        pointerRef.current.targetNy = ny;
        pointerRef.current.targetStrength = 1;
      } else {
        pointerRef.current.targetStrength = 0;
      }
    };

    const onPointerLeave = () => {
      pointerRef.current.targetStrength = 0;
    };

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = prefersReduced ? 0 : timeMs * 0.001;
      const scrollShift = scrollProgressRef.current;

      // Smooth spring-like interpolation for magnetic probe response
      const p = pointerRef.current;
      p.nx += (p.targetNx - p.nx) * 0.09;
      p.ny += (p.targetNy - p.ny) * 0.09;
      p.strength += (p.targetStrength - p.strength) * 0.07;

      const midY = height * 0.52;

      // Subtle calibration graticule lines
      const gridColor = isDark
        ? 'rgba(242, 232, 207, 0.07)'
        : 'rgba(30, 36, 30, 0.07)';
      ctx.lineWidth = 1;
      ctx.strokeStyle = gridColor;

      const cols = 6;
      const rows = 4;
      for (let c = 1; c < cols; c++) {
        const gx = (width / cols) * c;
        ctx.beginPath();
        ctx.moveTo(gx, 8);
        ctx.lineTo(gx, height - 8);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const gy = (height / rows) * r;
        ctx.beginPath();
        ctx.moveTo(8, gy);
        ctx.lineTo(width - 8, gy);
        ctx.stroke();
      }

      // Baseline reference rule
      ctx.beginPath();
      ctx.setLineDash([3, 5]);
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.strokeStyle = isDark
        ? 'rgba(167, 201, 87, 0.22)'
        : 'rgba(106, 153, 78, 0.28)';
      ctx.stroke();
      ctx.setLineDash([]);

      const samples = 130;

      // CH2: Delicate Olive / Forest harmonic wave (sensor / PPG envelope)
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * width;
        const envelope = Math.sin(u * Math.PI);
        const dist = Math.abs(u - p.nx);
        const magneticPull =
          Math.exp(-Math.pow(dist / 0.19, 2)) *
          p.strength *
          ((p.ny - 0.5) * 28);

        const yBase =
          Math.sin(u * Math.PI * 4.5 - t * 1.15 - scrollShift * 3.2) *
            13 *
            envelope +
          Math.sin(u * Math.PI * 11 - t * 2.0) * 3.8 * envelope;
        const y = midY + yBase + magneticPull * 0.55;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isDark
        ? 'rgba(167, 201, 87, 0.78)'
        : 'rgba(106, 153, 78, 0.78)';
      ctx.stroke();

      // CH1: Soft-Lavender / Violet primary signal wave (EKF / data pulse)
      const violetPoints: { x: number; y: number }[] = [];
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * width;
        const envelope = Math.pow(Math.sin(u * Math.PI), 0.75);
        const dist = Math.abs(u - p.nx);
        const probeInfluence = Math.exp(-Math.pow(dist / 0.16, 2)) * p.strength;
        const magneticDeflection = probeInfluence * ((p.ny - 0.5) * 44);

        // Subtle cardiac / EKF pulse harmonic
        const primary =
          Math.sin(u * Math.PI * 3.2 - t * 1.65 + scrollShift * 4.5) * 18;
        const overtone =
          Math.cos(u * Math.PI * 8.4 - t * 2.6 + scrollShift * 2.1) * 5.5;
        const y = midY + (primary + overtone) * envelope + magneticDeflection;

        violetPoints.push({ x, y });
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      // Soft lavender under-glow along primary signal
      const areaGrad = ctx.createLinearGradient(0, midY - 40, 0, midY + 45);
      areaGrad.addColorStop(
        0,
        isDark ? 'rgba(218, 191, 255, 0.18)' : 'rgba(218, 191, 255, 0.34)'
      );
      areaGrad.addColorStop(1, 'rgba(218, 191, 255, 0)');

      ctx.lineWidth = 2;
      ctx.strokeStyle = isDark ? '#dabfff' : '#907ad6';
      ctx.stroke();

      // Fill subtle wash beneath curve
      if (violetPoints.length > 1) {
        ctx.beginPath();
        ctx.moveTo(violetPoints[0].x, midY);
        for (const pt of violetPoints) ctx.lineTo(pt.x, pt.y);
        ctx.lineTo(violetPoints[violetPoints.length - 1].x, midY);
        ctx.closePath();
        ctx.fillStyle = areaGrad;
        ctx.fill();
      }

      // Magnetic probe reticle on wave when pointer is active
      if (!prefersReduced && p.strength > 0.05 && violetPoints.length > 0) {
        const idx = Math.max(
          0,
          Math.min(violetPoints.length - 1, Math.round(p.nx * samples))
        );
        const samplePt = violetPoints[idx];

        ctx.beginPath();
        ctx.moveTo(samplePt.x, 12);
        ctx.lineTo(samplePt.x, height - 12);
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = isDark
          ? `rgba(218, 191, 255, ${(0.42 * p.strength).toFixed(3)})`
          : `rgba(144, 122, 214, ${(0.45 * p.strength).toFixed(3)})`;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(samplePt.x, samplePt.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#1E221E' : '#f2e8cf';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isDark ? '#dabfff' : '#907ad6';
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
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
    <div
      ref={containerRef}
      data-bento-card
      className="bento-card relative rounded-2xl border border-ink/15 bg-cream-elevated/80 p-5 shadow-card backdrop-blur-sm transition-colors duration-300 dark:border-cream/15 dark:bg-dark-surface/85 dark:shadow-card-dark"
    >
      {/* Top schematic header */}
      <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3 dark:border-cream/10">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-forest ring-2 ring-olive/40 dark:bg-olive"
          />
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink dark:text-cream">
            SIG_PROBE // TELEMETRY BUS
          </span>
        </div>
        <span className="rounded-full border border-violet/35 bg-lavender/35 px-2.5 py-0.5 font-mono text-[10px] font-medium text-ink dark:border-lavender/35 dark:bg-violet/20 dark:text-lavender">
          20HZ · LIVE
        </span>
      </div>

      {/* Live cursor-reactive waveform canvas */}
      <div className="relative z-10 h-44 w-full sm:h-52">
        <canvas
          ref={canvasRef}
          aria-label="Interactive lavender and olive signal telemetry waveform"
          className="h-full w-full"
        />
      </div>

      {/* Bottom channel legend */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3 font-mono text-[11px] dark:border-cream/10">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-violet-ink dark:text-lavender">
            <span
              aria-hidden="true"
              className="h-1.5 w-3 rounded-full bg-violet dark:bg-lavender"
            />
            CH1 // EKF_EST
          </span>
          <span className="inline-flex items-center gap-1.5 text-forest-ink dark:text-olive">
            <span
              aria-hidden="true"
              className="h-1.5 w-3 rounded-full bg-forest dark:bg-olive"
            />
            CH2 // PPG_ADC
          </span>
        </div>
        <span className="text-ink-muted dark:text-dark-muted">
          PROBE: CURSOR + SCROLL
        </span>
      </div>
    </div>
  );
}
