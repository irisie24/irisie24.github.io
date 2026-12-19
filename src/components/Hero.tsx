import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Mail } from 'lucide-react';
import { HERO_DATA } from '../data/portfolio';
import { HeroPcbCanvas } from './HeroPcbCanvas';
import { HeroWaveform } from './HeroWaveform';

interface HeroProps {
  isDark: boolean;
  onNavigate: (sectionId: string) => void;
}

export function Hero({ isDark, onNavigate }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="bg-dot-grid relative flex min-h-[92vh] items-center overflow-hidden pb-20 pt-32 sm:pb-24 sm:pt-36 lg:pt-40"
    >
      {/* Ultra-thin geometric PCB blueprint traces & traveling lavender data pulses */}
      <HeroPcbCanvas isDark={isDark} />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7">
            <div
              data-hero-reveal
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-forest/35 bg-cream-elevated/90 px-3.5 py-1.5 backdrop-blur-sm dark:border-olive/35 dark:bg-dark-surface/90"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-forest dark:bg-olive"
              />
              <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-forest-ink dark:text-olive">
                {HERO_DATA.eyebrow}
              </span>
            </div>

            <h1
              data-hero-reveal
              className="font-serif text-5xl font-semibold tracking-tight text-ink dark:text-cream sm:text-6xl lg:text-[4.25rem] lg:leading-[1.04]"
            >
              {HERO_DATA.name}
            </h1>

            <p
              data-hero-reveal
              className="mt-5 max-w-2xl font-serif text-xl font-normal leading-snug text-ink/95 dark:text-cream/95 sm:text-2xl lg:text-[1.65rem] lg:leading-[1.32]"
            >
              {HERO_DATA.headline}
            </p>

            <p
              data-hero-reveal
              className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted dark:text-dark-muted sm:text-[1.03rem]"
            >
              {HERO_DATA.subHeadline}
            </p>

            {/* Primary Editorial CTAs */}
            <div
              data-hero-reveal
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('projects');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-forest-deep px-6 py-3 text-sm font-semibold text-cream transition-all duration-200 hover:-translate-y-0.5 hover:bg-olive hover:text-ink dark:bg-olive dark:text-dark-canvas dark:hover:bg-cream dark:hover:text-ink"
              >
                <span>Explore Projects</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-cream-elevated/85 px-6 py-3 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-violet hover:bg-lavender/25 dark:border-cream/20 dark:bg-dark-surface/85 dark:text-cream dark:hover:border-lavender dark:hover:bg-violet/20"
              >
                <Mail className="h-4 w-4 text-violet-ink dark:text-lavender" aria-hidden="true" />
                <span>Start a Conversation</span>
              </a>
            </div>
          </div>

          {/* Interactive Signal Telemetry Right Column */}
          <div data-hero-reveal className="lg:col-span-5">
            <HeroWaveform isDark={isDark} />

            {/* Compact Hardware Spec Sheet Readout */}
            <dl className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {HERO_DATA.statusSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-ink/12 bg-cream-elevated/75 px-3.5 py-2.5 backdrop-blur-sm dark:border-cream/12 dark:bg-dark-surface/75"
                >
                  <dt className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted dark:text-dark-muted">
                    {spec.label}
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-medium text-ink dark:text-cream">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
