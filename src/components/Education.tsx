import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap } from 'lucide-react';
import { EDUCATION_ITEMS } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function Education() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-edu-card]', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="education"
      ref={sectionRef}
      className="relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="schematic-rule mb-14" aria-hidden="true" />

        <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-forest-ink dark:text-olive">
              04 // ACADEMIC FOUNDATION
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink dark:text-cream sm:text-4xl">
              Education
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-dark-muted">
            Formal coursework in electronics, microcontrollers, communication
            systems, and signal processing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {EDUCATION_ITEMS.map((edu) => (
            <article
              key={edu.id}
              data-edu-card
              data-bento-card
              className="bento-card rounded-2xl border border-ink/12 bg-cream-elevated/85 p-6 shadow-card transition-colors duration-300 dark:border-cream/12 dark:bg-dark-surface/90 dark:shadow-card-dark sm:p-7"
            >
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-ink/10 pb-3 dark:border-cream/10">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-forest/35 bg-forest/12 text-forest-ink dark:border-olive/35 dark:bg-olive/15 dark:text-olive">
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-ink-muted dark:text-dark-muted">
                      {edu.code}
                    </span>
                  </div>
                  <span className="rounded-md border border-violet/30 bg-lavender/35 px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink dark:border-lavender/30 dark:bg-violet/20 dark:text-lavender">
                    {edu.metaTag}
                  </span>
                </div>

                <h3 className="font-serif text-xl font-semibold leading-snug text-ink dark:text-cream">
                  {edu.degree}
                </h3>
                <p className="mt-2 text-sm font-medium text-forest-ink dark:text-olive sm:text-[0.96rem]">
                  {edu.institution}
                </p>
                <p className="mt-3 font-mono text-xs text-ink-muted dark:text-dark-muted">
                  {edu.details}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
