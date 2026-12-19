import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, [role="button"], [data-probe-target]';

const TEXT_INPUT_SELECTOR = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea';

export function SignalProbeCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const starRef = useRef<HTMLDivElement | null>(null);
  const ambientLightRef = useRef<HTMLDivElement | null>(null);
  const ambientDarkRef = useRef<HTMLDivElement | null>(null);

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
    if (!enabled) {
      document.documentElement.classList.remove('custom-star-cursor');
      return;
    }

    const ring = ringRef.current;
    const star = starRef.current;
    const ambientLight = ambientLightRef.current;
    const ambientDark = ambientDarkRef.current;
    if (!ring || !star || !ambientLight || !ambientDark) return;

    let visible = false;
    let targetX = -200;
    let targetY = -200;

    // Outer precision ring state (spring-eased around star)
    let ringX = -200;
    let ringY = -200;
    let ringVx = 0;
    let ringVy = 0;
    let ringW = 22;
    let ringH = 22;
    let ringRadius = 999;

    // Inner star subtle rotation/scale interpolation
    let starScale = 1;
    let starRotate = 0;

    // Soft blended ambient field (slower organic follow)
    let ambX = -200;
    let ambY = -200;

    let hoveredEl: HTMLElement | null = null;
    let overTextInput = false;
    let rafId = 0;

    const updateCards = (
      clientX: number,
      clientY: number,
      isActive: boolean
    ) => {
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
        star.style.opacity = '1';
        ambientLight.style.opacity = '1';
        ambientDark.style.opacity = '1';
        document.documentElement.classList.add('custom-star-cursor');
      }

      document.documentElement.style.setProperty('--probe-x', `${targetX}px`);
      document.documentElement.style.setProperty('--probe-y', `${targetY}px`);
      document.documentElement.style.setProperty('--probe-active', '1');

      const rawTarget = e.target as HTMLElement | null;
      overTextInput = Boolean(rawTarget?.closest(TEXT_INPUT_SELECTOR));
      const el = rawTarget?.closest<HTMLElement>(INTERACTIVE_SELECTOR);
      hoveredEl = el ?? null;

      star.style.opacity = overTextInput ? '0' : '1';
      ring.style.opacity = overTextInput ? '0.45' : '1';

      updateCards(targetX, targetY, true);
    };

    const handlePointerLeave = () => {
      visible = false;
      hoveredEl = null;
      overTextInput = false;
      ring.style.opacity = '0';
      star.style.opacity = '0';
      ambientLight.style.opacity = '0';
      ambientDark.style.opacity = '0';
      document.documentElement.classList.remove('custom-star-cursor');
      document.documentElement.style.setProperty('--probe-active', '0');
      updateCards(-999, -999, false);
    };

    const animate = () => {
      let desiredX = targetX;
      let desiredY = targetY;
      let desiredW = 22;
      let desiredH = 22;
      let desiredRadius = 999;
      let desiredStarScale = 1;
      let desiredStarRotate = 0;

      if (hoveredEl && document.contains(hoveredEl) && !overTextInput) {
        const rect = hoveredEl.getBoundingClientRect();
        const isSmallControl = rect.width <= 260 && rect.height <= 64;
        desiredStarScale = 1.18;
        desiredStarRotate = 45;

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
          desiredW = 28;
          desiredH = 28;
          desiredRadius = 999;
        }
      }

      // Spring physics for outer ring
      const stiffness = 0.24;
      const damping = 0.68;
      ringVx = (ringVx + (desiredX - ringX) * stiffness) * damping;
      ringVy = (ringVy + (desiredY - ringY) * stiffness) * damping;
      ringX += ringVx;
      ringY += ringVy;

      ringW += (desiredW - ringW) * 0.22;
      ringH += (desiredH - ringH) * 0.22;
      ringRadius += (desiredRadius - ringRadius) * 0.22;

      starScale += (desiredStarScale - starScale) * 0.2;
      starRotate += (desiredStarRotate - starRotate) * 0.16;

      // Slower, liquid ambient glow follow
      ambX += (targetX - ambX) * 0.085;
      ambY += (targetY - ambY) * 0.085;

      // Zero-lag exact pointer position for the small star inside the ring
      star.style.transform = `translate3d(${(targetX - 5).toFixed(1)}px, ${(targetY - 5).toFixed(1)}px, 0) scale(${starScale.toFixed(3)}) rotate(${starRotate.toFixed(1)}deg)`;

      ring.style.width = `${ringW.toFixed(1)}px`;
      ring.style.height = `${ringH.toFixed(1)}px`;
      ring.style.borderRadius = `${ringRadius.toFixed(1)}px`;
      ring.style.transform = `translate3d(${(ringX - ringW / 2).toFixed(1)}px, ${(ringY - ringH / 2).toFixed(1)}px, 0)`;

      const ambTransform = `translate3d(${(ambX - 230).toFixed(1)}px, ${(ambY - 230).toFixed(1)}px, 0)`;
      ambientLight.style.transform = ambTransform;
      ambientDark.style.transform = ambTransform;

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('custom-star-cursor');
      updateCards(-999, -999, false);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Naturally blended atmospheric ambient glow (sits smoothly across canvas without milky edges) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        {/* Light editorial mode: watercolor multiply blend into warm cream */}
        <div
          ref={ambientLightRef}
          data-signal-probe="ambient"
          className="fixed left-0 top-0 h-[460px] w-[460px] rounded-full opacity-0 mix-blend-multiply blur-[26px] transition-opacity duration-500 will-change-transform dark:hidden"
          style={{
            background:
              'radial-gradient(circle, rgba(196, 168, 244, 0.22) 0%, rgba(186, 162, 232, 0.11) 28%, rgba(167, 201, 87, 0.06) 52%, rgba(255, 255, 255, 0) 74%)',
          }}
        />

        {/* Dark mode: soft screen luminescence into deep charcoal */}
        <div
          ref={ambientDarkRef}
          data-signal-probe="ambient-dark"
          className="fixed left-0 top-0 hidden h-[460px] w-[460px] rounded-full opacity-0 mix-blend-screen blur-[26px] transition-opacity duration-500 will-change-transform dark:block"
          style={{
            background:
              'radial-gradient(circle, rgba(218, 191, 255, 0.16) 0%, rgba(144, 122, 214, 0.08) 32%, rgba(167, 201, 87, 0.035) 56%, rgba(0, 0, 0, 0) 76%)',
          }}
        />
      </div>

      {/* Pointer Layer: Small 4-point star inside a spring-eased Violet/Lavender precision ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {/* Outer precision ring */}
        <div
          ref={ringRef}
          data-signal-probe="ring"
          className="fixed left-0 top-0 h-[22px] w-[22px] rounded-full border-[1.5px] border-violet/85 opacity-0 transition-opacity duration-200 will-change-transform dark:border-lavender/85"
          style={{
            boxShadow: '0 0 10px rgba(144, 122, 214, 0.16)',
          }}
        />

        {/* Centered small 4-point star inside the ring */}
        <div
          ref={starRef}
          data-signal-probe="star"
          className="fixed left-0 top-0 flex h-[10px] w-[10px] items-center justify-center opacity-0 transition-opacity duration-150 will-change-transform"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[10px] w-[10px] fill-violet-ink drop-shadow-[0_0_3px_rgba(144,122,214,0.35)] dark:fill-lavender dark:drop-shadow-[0_0_4px_rgba(218,191,255,0.45)]"
            aria-hidden="true"
          >
            <path d="M12 1.5 L14.5 9.5 L22.5 12 L14.5 14.5 L12 22.5 L9.5 14.5 L1.5 12 L9.5 9.5 Z" />
          </svg>
        </div>
      </div>
    </>
  );
}
