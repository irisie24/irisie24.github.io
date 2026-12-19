import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { PROJECT_ITEMS } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function Projects() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-project-card]', {
        y: 28,
        opacity: 0,
        duration: 0.78,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-projects-grid]',
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="projects" ref={sectionRef} className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="schematic-rule mb-14" aria-hidden="true" />

        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-forest-ink dark:text-olive">
              02 // HARDWARE &amp; FIRMWARE BENTO
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink dark:text-cream sm:text-4xl">
              Featured Projects
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-dark-muted">
            End-to-end systems spanning custom schematics, bare-metal ADC/PWM
            firmware, edge virtualization, and telemetry gateways.
          </p>
        </div>

        {/* 2x2 Bento Grid */}
        <div
          data-projects-grid
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {PROJECT_ITEMS.map((project) => (
            <article
              key={project.id}
              data-project-card
              data-bento-card
              className="bento-card group flex flex-col justify-between rounded-2xl border border-ink/14 bg-cream-elevated/90 p-6 shadow-card transition-transform duration-300 hover:-translate-y-1 dark:border-cream/14 dark:bg-dark-surface/95 dark:shadow-card-dark sm:p-7"
            >
              <div className="relative z-10">
                {/* Schematic Metadata Bar */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3.5 dark:border-cream/10">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-ink-muted dark:text-dark-muted">
                      {project.code}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-forest dark:bg-olive"
                    />
                    <span className="rounded-md border border-violet/35 bg-lavender/35 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide text-ink dark:border-lavender/30 dark:bg-violet/20 dark:text-lavender">
                      {project.telemetryTag}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-ink-muted dark:text-dark-muted">
                    {project.period}
                  </span>
                </div>

                {/* Project Title */}
                <h3 className="font-serif text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-forest-ink dark:text-cream dark:group-hover:text-olive sm:text-[1.4rem]">
                  {project.title}
                </h3>

                {/* Project Highlights */}
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-muted dark:text-dark-muted sm:text-[0.94rem]">
                  {project.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest/85 dark:bg-olive"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Tags & Verified Links */}
              <div className="relative z-10 mt-6 border-t border-ink/10 pt-4 dark:border-cream/10">
                <div className="flex flex-wrap gap-1.5">
                  {project.stackTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-ink/12 bg-cream px-2.5 py-1 font-mono text-[11px] text-ink dark:border-cream/14 dark:bg-dark-canvas dark:text-cream/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {project.links && project.links.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {project.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-forest/40 bg-forest/12 px-3 py-1 font-mono text-xs font-medium text-forest-ink transition-colors hover:border-forest hover:bg-olive/35 hover:text-ink dark:border-olive/40 dark:bg-olive/15 dark:text-olive dark:hover:bg-olive dark:hover:text-dark-canvas"
                      >
                        <span>GitHub: {link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
