import { useState } from 'react';
import { Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { CONTACT_INFO } from '../data/portfolio';

export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_INFO.email);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="relative z-10 border-t border-ink/12 bg-cream-subtle/75 py-10 backdrop-blur-sm dark:border-cream/12 dark:bg-dark-surface/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-serif text-base font-semibold text-ink dark:text-cream">
            Aditi Roy
          </p>
          <p className="mt-1 font-mono text-xs text-ink-muted dark:text-dark-muted">
            {CONTACT_INFO.location} · Embedded Systems &amp; IoT Engineering
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <div
            data-pill-box
            className="inline-flex items-center overflow-hidden rounded-full border border-ink/15 bg-cream dark:border-cream/15 dark:bg-dark-canvas"
          >
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-ink transition-colors hover:text-forest-ink dark:text-cream dark:hover:text-olive"
            >
              <Mail className="h-3.5 w-3.5 text-forest-ink dark:text-olive" aria-hidden="true" />
              <span>{CONTACT_INFO.email}</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy email address"
              className="border-l border-ink/15 px-2.5 py-1.5 text-ink-muted transition-colors hover:bg-olive/25 hover:text-ink dark:border-cream/15 dark:text-dark-muted dark:hover:bg-olive/20 dark:hover:text-cream"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-forest-ink dark:text-olive" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <a
            href={CONTACT_INFO.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream px-3 py-1.5 text-ink transition-colors hover:border-forest hover:bg-olive/25 dark:border-cream/15 dark:bg-dark-canvas dark:text-cream dark:hover:border-olive"
          >
            <Linkedin className="h-3.5 w-3.5 text-forest-ink dark:text-olive" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>

          <a
            href={CONTACT_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream px-3 py-1.5 text-ink transition-colors hover:border-violet hover:bg-lavender/30 dark:border-cream/15 dark:bg-dark-canvas dark:text-cream dark:hover:border-lavender"
          >
            <Github className="h-3.5 w-3.5 text-violet-ink dark:text-lavender" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
