import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { NAV_LINKS } from '../data/portfolio';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({ isDark, onToggleTheme, onNavigate }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById('hero');
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observed = heroEl ? [heroEl, ...sections] : sections;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topId = visible[0]?.target.id;
        if (topId === 'hero') {
          setActiveId('');
        } else if (topId) {
          setActiveId(topId);
        }
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    observed.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveId(id);
    onNavigate(id);
  };

  return (
    <header className="fixed left-0 right-0 top-4 z-40 flex justify-center px-4">
      <div className="relative w-full max-w-fit">
        <nav
          aria-label="Primary Navigation"
          className="flex items-center justify-between gap-2 rounded-full border border-ink/15 bg-cream/85 px-3 py-2 shadow-pill backdrop-blur-md transition-colors duration-300 dark:border-cream/15 dark:bg-dark-surface/85 dark:shadow-pill-dark sm:gap-1 sm:px-3.5"
        >
          {/* Compact monogram anchor to top */}
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, 'hero')}
            aria-label="Aditi Roy — Back to top"
            className="flex items-center gap-2 rounded-full px-2.5 py-1.5 font-serif text-sm font-semibold tracking-tight text-ink transition-colors hover:text-forest-ink dark:text-cream dark:hover:text-olive"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-forest ring-2 ring-violet/35 dark:bg-olive dark:ring-lavender/35"
            />
            <span>AR</span>
          </a>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-ink/15 dark:bg-cream/15 md:inline-block"
          />

          {/* Desktop Navigation Links */}
          <ul className="hidden items-center gap-0.5 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-forest/15 text-ink dark:bg-olive/15 dark:text-cream'
                        : 'text-ink-muted hover:bg-ink/5 hover:text-ink dark:text-dark-muted dark:hover:bg-cream/5 dark:hover:text-cream'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-violet dark:bg-lavender"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-ink/15 dark:bg-cream/15 md:inline-block"
          />

          {/* Theme Toggle + Mobile Menu Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                isDark ? 'Switch to light editorial mode' : 'Switch to dark mode'
              }
              title={isDark ? 'Light Editorial Mode' : 'Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-cream-elevated text-ink transition-colors duration-200 hover:border-forest hover:bg-olive/25 dark:border-cream/15 dark:bg-dark-canvas dark:text-cream dark:hover:border-olive dark:hover:bg-olive/15"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-olive" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-forest-ink" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-cream-elevated text-ink transition-colors hover:border-forest dark:border-cream/15 dark:bg-dark-canvas dark:text-cream md:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Floating Menu Dropdown */}
        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className="mt-2 w-[min(90vw,280px)] rounded-2xl border border-ink/15 bg-cream/95 p-2 shadow-pill backdrop-blur-md dark:border-cream/15 dark:bg-dark-surface/95 dark:shadow-pill-dark md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => handleLinkClick(e, link.id)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-forest/15 text-ink dark:bg-olive/15 dark:text-cream'
                          : 'text-ink-muted hover:bg-ink/5 hover:text-ink dark:text-dark-muted dark:hover:bg-cream/5 dark:hover:text-cream'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-violet-ink dark:text-lavender">
                        {isActive ? 'ACTIVE' : '→'}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
