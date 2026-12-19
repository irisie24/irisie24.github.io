import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, [role="button"], [data-probe-target]';

export function SignalProbeCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const ambientRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const noHoverQuery = window.matchMedia('(hover: none)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(
        !coarseQuery.matches && !noHoverQuery.matches && !reducedQuery.matches
      );
    };

    evaluate();
    coarseQuery.addEventListener('change', evaluate);
    noHoverQuery.addEventListener('change', evaluate);
    reducedQuery.addEventListener('change', evaluate);

    return () => {
      coarseQuery.removeEventListener('change', evaluate);
      noHoverQuery.removeEventListener('change', evaluate);
      reducedQuery.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const ring = ringRef.current;
    const ambient = ambientRef.current;
    if (!ring || !ambient) return;

    let visible = false;
    let targetX = -200;
    let targetY = -200;

    // Precision ring state (spring-eased)
    let ringX = -200;
    let ringY = -200;
    let ringVx = 0;
    let ringVy = 0;
    let ringW = 14;
    let ringH = 14;
    let ringRadius = 999;

    // Ambient field state (slower, organic trailing)
    let ambX = -200;
    let ambY = -200;

    let hoveredEl: HTMLElement | null = null;
    let rafId = 0;

    const updateCards = (clientX: number, clientY: number, isActive: boolean) => {
      const cards = document.querySelectorAll<HTMLElement>('[data-bento-card]');
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const pad = 160;
        const near =
          isActive &&
          clientX >= rect.left - pad &&
          clientX <= rect.right + pad &&
          clientY >= rect.top - pad &&
          clientY <= rect.bottom + pad;

        if (near) {
          card.style.setProperty('--card-x', `${clientX - rect.left}px`);
          card.style.setProperty('--card-y', `${clientY - rect.top}px`);
          card.style.setProperty('--card-glow', '1');
        } else {
          card.style.setProperty('--card-glow', '0');
        }
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;

      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
        ambX = targetX;
        ambY = targetY;
        ring.style.opacity = '1';
        ambient.style.opacity = '1';
      }

      document.documentElement.style.setProperty('--probe-x', `${targetX}px`);
      document.documentElement.style.setProperty('--probe-y', `${targetY}px`);
      document.documentElement.style.setProperty('--probe-active', '1');

      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        INTERACTIVE_SELECTOR
      );
      hoveredEl = el ?? null;

      updateCards(targetX, targetY, true);
    };

    const handlePointerLeave = () => {
      visible = false;
      hoveredEl = null;
      ring.style.opacity = '0';
      ambient.style.opacity = '0';
      document.documentElement.style.setProperty('--probe-active', '0');
      updateCards(-999, -999, false);
    };

    const animate = () => {
      let desiredX = targetX;
      let desiredY = targetY;
      let desiredW = 14;
      let desiredH = 14;
      let desiredRadius = 999;

      if (hoveredEl && document.contains(hoveredEl)) {
        const rect = hoveredEl.getBoundingClientRect();
        const isSmallControl = rect.width <= 260 && rect.height <= 64;
        if (isSmallControl) {
          desiredX = rect.left + rect.width / 2;
          desiredY = rect.top + rect.height / 2;
          desiredW = rect.width + 8;
          desiredH = rect.height + 8;
          const computedRadius = parseFloat(
            window.getComputedStyle(hoveredEl).borderRadius || '12'
          );
          desiredRadius = Math.min(999, computedRadius + 4);
        } else {
          desiredW = 24;
          desiredH = 24;
          desiredRadius = 999;
        }
      }

      // Spring physics for crisp, subtle magnetic ring
      const stiffness = 0.24;
      const damping = 0.68;
      ringVx = (ringVx + (desiredX - ringX) * stiffness) * damping;
      ringVy = (ringVy + (desiredY - ringY) * stiffness) * damping;
      ringX += ringVx;
      ringY += ringVy;

      ringW += (desiredW - ringW) * 0.22;
      ringH += (desiredH - ringH) * 0.22;
      ringRadius += (desiredRadius - ringRadius) * 0.22;

      // Slower ambient glow follow
      ambX += (targetX - ambX) * 0.095;
      ambY += (targetY - ambY) * 0.095;

      ring.style.width = `${ringW.toFixed(1)}px`;
      ring.style.height = `${ringH.toFixed(1)}px`;
      ring.style.borderRadius = `${ringRadius.toFixed(1)}px`;
      ring.style.transform = `translate3d(${(ringX - ringW / 2).toFixed(1)}px, ${(ringY - ringH / 2).toFixed(1)}px, 0)`;

      ambient.style.transform = `translate3d(${(ambX - 180).toFixed(1)}px, ${(ambY - 180).toFixed(1)}px, 0)`;

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
      updateCards(-999, -999, false);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Trailing soft lavender/violet radial ambient field */}
      <div
        ref={ambientRef}
        data-signal-probe="ambient"
        className="fixed left-0 top-0 h-[360px] w-[360px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(218, 191, 255, 0.24) 0%, rgba(144, 122, 214, 0.10) 38%, rgba(144, 122, 214, 0) 70%)',
        }}
      />

      {/* Spring-eased 14px precision Violet (#907ad6) signal probe ring */}
      <div
        ref={ringRef}
        data-signal-probe="ring"
        className="fixed left-0 top-0 h-[14px] w-[14px] rounded-full border-[1.5px] border-violet/85 opacity-0 transition-opacity duration-200 will-change-transform dark:border-lavender/85"
        style={{
          boxShadow: '0 0 12px rgba(144, 122, 214, 0.22)',
        }}
      />
    </div>
  );
}
