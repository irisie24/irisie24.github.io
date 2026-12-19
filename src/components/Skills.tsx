import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SKILL_CATEGORIES, type SkillCategoryId } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

type FilterValue = 'all' | SkillCategoryId;

export function Skills() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [selectedSkill, setSelectedSkill] = useState<{
    name: string;
    category: string;
    code: string;
  } | null>(null);

  const totalSkills = SKILL_CATEGORIES.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );

  const visibleCategories =
    activeFilter === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.id === activeFilter);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-skill-reveal]', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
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
    <section id="skills" ref={sectionRef} className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="schematic-rule mb-14" aria-hidden="true" />

        {/* Header */}
        <div
          data-skill-reveal
          className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-forest-ink dark:text-olive">
              03 // INTERACTIVE TAG MATRIX
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink dark:text-cream sm:text-4xl">
              Technical Skills
            </h2>
          </div>

          <div className="font-mono text-xs text-ink-muted dark:text-dark-muted">
            {selectedSkill ? (
              <span>
                SELECTED:{' '}
                <strong className="text-violet-ink dark:text-lavender">
                  {selectedSkill.name}
                </strong>{' '}
                // {selectedSkill.category.toUpperCase()} ({selectedSkill.code})
              </span>
            ) : (
              <span>
                INDEX: {totalSkills} VERIFIED CAPABILITIES · 4 DOMAINS
              </span>
            )}
          </div>
        </div>

        {/* Category Filter Pill Bar */}
        <div
          data-skill-reveal
          role="tablist"
          aria-label="Filter technical skills by category"
          className="mb-8 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'all'}
            onClick={() => {
              setActiveFilter('all');
              setSelectedSkill(null);
            }}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
              activeFilter === 'all'
                ? 'border-forest-deep bg-forest-deep text-cream dark:border-olive dark:bg-olive dark:text-dark-canvas'
                : 'border-ink/15 bg-cream-elevated text-ink hover:border-forest hover:bg-olive/20 dark:border-cream/15 dark:bg-dark-surface dark:text-cream dark:hover:border-olive'
            }`}
          >
            <span>All</span>
            <span className="font-mono text-[11px] opacity-85">
              {totalSkills}
            </span>
          </button>

          {SKILL_CATEGORIES.map((category) => {
            const isActive = activeFilter === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveFilter(category.id);
                  setSelectedSkill(null);
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                  isActive
                    ? 'border-forest-deep bg-forest-deep text-cream dark:border-olive dark:bg-olive dark:text-dark-canvas'
                    : 'border-ink/15 bg-cream-elevated text-ink hover:border-violet hover:bg-lavender/25 dark:border-cream/15 dark:bg-dark-surface dark:text-cream dark:hover:border-lavender dark:hover:bg-violet/20'
                }`}
              >
                <span>{category.label}</span>
                <span className="font-mono text-[11px] opacity-85">
                  {category.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Skill Matrix Grid */}
        <div
          data-skill-reveal
          className={`grid grid-cols-1 gap-5 transition-all duration-300 ${
            activeFilter === 'all' ? 'md:grid-cols-2' : 'md:grid-cols-1'
          }`}
        >
          {visibleCategories.map((category) => (
            <div
              key={category.id}
              data-bento-card
              className="bento-card rounded-2xl border border-ink/12 bg-cream-elevated/85 p-6 shadow-card transition-all duration-300 dark:border-cream/12 dark:bg-dark-surface/90 dark:shadow-card-dark"
            >
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3 dark:border-cream/10">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-full ${
                        category.accent === 'forest'
                          ? 'bg-forest dark:bg-olive'
                          : category.accent === 'violet'
                            ? 'bg-violet dark:bg-lavender'
                            : category.accent === 'olive'
                              ? 'bg-olive ring-1 ring-forest/50'
                              : 'bg-lavender ring-1 ring-violet/60'
                      }`}
                    />
                    <h3 className="font-serif text-lg font-semibold text-ink dark:text-cream">
                      {category.label}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted dark:text-dark-muted">
                    {category.code} · {category.items.length} ITEMS
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {category.items.map((skill) => {
                    const isSelected = selectedSkill?.name === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() =>
                          setSelectedSkill(
                            isSelected
                              ? null
                              : {
                                  name: skill,
                                  category: category.label,
                                  code: category.code,
                                }
                          )
                        }
                        aria-pressed={isSelected}
                        className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-medium transition-all duration-200 sm:text-[13px] ${
                          isSelected
                            ? 'border-violet bg-lavender/45 text-ink shadow-sm dark:border-lavender dark:bg-violet/30 dark:text-cream'
                            : 'border-ink/14 bg-cream text-ink hover:-translate-y-0.5 hover:border-forest hover:bg-olive/25 dark:border-cream/14 dark:bg-dark-canvas dark:text-cream dark:hover:border-olive dark:hover:bg-olive/15'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
