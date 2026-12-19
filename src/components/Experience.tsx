import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPERIENCE_ITEMS } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function Experience() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-bus-line]', {
        scaleY: 0,
        transformOrigin: 'top center',
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-timeline-container]',
          start: 'top 78%',
          end: 'bottom 75%',
          scrub: 0.6,
        },
      });

      gsap.from('[data-exp-card]', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-timeline-container]',
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="schematic-rule mb-14" aria-hidden="true" />

        {/* Section Heading */}
        <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-forest-ink dark:text-olive">
              01 // SIGNAL BUS TIMELINE
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink dark:text-cream sm:text-4xl">
              Experience
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-dark-muted">
            Firmware engineering, protocol validation, and analytics across
            embedded Linux, FreeRTOS, STM32 LoRaWAN, and applied ML.
          </p>
        </div>

        {/* Vertical PCB Signal Bus Timeline */}
        <div data-timeline-container className="relative pl-8 sm:pl-11">
          {/* Background static trace */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-[11px] top-3 w-px bg-ink/15 dark:bg-cream/15 sm:left-[15px]"
          />

          {/* Scroll-drawn Forest Green signal bus line */}
          <div
            data-bus-line
            aria-hidden="true"
            className="absolute bottom-3 left-[10.5px] top-3 w-[2px] bg-gradient-to-b from-forest via-forest to-violet dark:from-olive dark:via-forest dark:to-lavender sm:left-[14.5px]"
          />

          <ol className="space-y-8">
            {EXPERIENCE_ITEMS.map((item, idx) => (
              <li
                key={item.id}
                data-exp-card
                className="relative"
              >
                {/* Via-pad pin node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[28px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-forest bg-cream dark:border-olive dark:bg-dark-canvas sm:-left-[36px]"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      idx % 2 === 0
                        ? 'bg-violet dark:bg-lavender'
                        : 'bg-forest dark:bg-olive'
                    }`}
                  />
                </span>

                {/* Experience Entry Card */}
                <article
                  data-bento-card
                  className="bento-card rounded-2xl border border-ink/12 bg-cream-elevated/85 p-6 shadow-card transition-colors duration-300 dark:border-cream/12 dark:bg-dark-surface/90 dark:shadow-card-dark sm:p-7"
                >
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <h3 className="font-serif text-xl font-semibold text-ink dark:text-cream sm:text-[1.35rem]">
                            {item.organization}
                          </h3>
                          <span className="font-mono text-xs text-ink-muted dark:text-dark-muted">
                            · {item.location}
                          </span>
                        </div>
                        <p className="mt-1 text-base font-medium text-forest-ink dark:text-olive">
                          {item.role}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-1.5 sm:items-end">
                        <span className="rounded-full border border-ink/15 bg-cream px-3 py-1 font-mono text-xs font-medium text-ink dark:border-cream/15 dark:bg-dark-canvas dark:text-cream">
                          {item.period}
                        </span>
                        <span className="rounded-md border border-violet/30 bg-lavender/35 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide text-ink dark:border-lavender/30 dark:bg-violet/20 dark:text-lavender">
                          {item.telemetryTag}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-muted dark:text-dark-muted sm:text-[0.95rem]">
                      {item.bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest dark:bg-olive"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
