import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import {
  CONTACT_INFO,
  INQUIRY_TYPES,
  type InquiryType,
} from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface FormState {
  name: string;
  email: string;
  inquiryType: InquiryType;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitStatus =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success'; message: string }
  | { type: 'fallback'; message: string; mailtoUrl: string }
  | { type: 'error'; message: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PLACEHOLDER_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY';
const WEB3FORMS_KEY =
  import.meta.env.VITE_WEB3FORMS_KEY?.trim() || PLACEHOLDER_KEY;

export function Contact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    inquiryType: 'R&D Collaboration',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<keyof FormErrors, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const [status, setStatus] = useState<SubmitStatus>({ type: 'idle' });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-contact-reveal]', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.12,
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

  const validate = (values: FormState): FormErrors => {
    const next: FormErrors = {};
    if (!values.name.trim()) {
      next.name = 'Please enter your name.';
    } else if (values.name.trim().length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }

    if (!values.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!values.message.trim()) {
      next.message = 'Please include a brief message or project outline.';
    } else if (values.message.trim().length < 10) {
      next.message = 'Message must be at least 10 characters.';
    }

    return next;
  };

  const handleFieldChange = (
    field: keyof FormState,
    value: string
  ) => {
    const updated = { ...form, [field]: value } as FormState;
    setForm(updated);
    if (field !== 'inquiryType' && touched[field]) {
      setErrors(validate(updated));
    }
    if (status.type !== 'idle') {
      setStatus({ type: 'idle' });
    }
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(form));
  };

  const buildMailtoLink = (values: FormState) => {
    const subject = encodeURIComponent(
      `[${values.inquiryType}] Portfolio Inquiry from ${values.name.trim()}`
    );
    const body = encodeURIComponent(
      `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\nInquiry Type: ${values.inquiryType}\n\n${values.message.trim()}`
    );
    return `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    const validationErrors = validate(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // If Web3Forms key is not yet configured in env, provide immediate pre-filled mailto fallback
    if (
      !WEB3FORMS_KEY ||
      WEB3FORMS_KEY === PLACEHOLDER_KEY ||
      WEB3FORMS_KEY === 'your_web3forms_access_key_here'
    ) {
      setStatus({
        type: 'fallback',
        message:
          'Message validated and ready. Live Web3Forms relay awaits VITE_WEB3FORMS_KEY configuration—use the pre-filled email dispatch below to send right away.',
        mailtoUrl: buildMailtoLink(form),
      });
      return;
    }

    setStatus({ type: 'submitting' });

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `[${form.inquiryType}] Portfolio Inquiry from ${form.name.trim()}`,
          from_name: form.name.trim(),
          name: form.name.trim(),
          email: form.email.trim(),
          inquiry_type: form.inquiryType,
          message: form.message.trim(),
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (response.ok && data.success) {
        setStatus({
          type: 'success',
          message:
            'Thank you—your message has been transmitted to Aditi Roy. Expect a reply soon.',
        });
        setForm({
          name: '',
          email: '',
          inquiryType: 'R&D Collaboration',
          message: '',
        });
        setTouched({ name: false, email: false, message: false });
        setErrors({});
      } else {
        setStatus({
          type: 'error',
          message:
            data.message ||
            'Transmission could not be completed. Please try again or use direct email below.',
        });
      }
    } catch {
      setStatus({
        type: 'error',
        message:
          'Network error while sending message. You can send directly via the mailto link below.',
      });
    }
  };

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_INFO.email);
      } else {
        const temp = document.createElement('textarea');
        temp.value = CONTACT_INFO.email;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="schematic-rule mb-14" aria-hidden="true" />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Direct Details & Context */}
          <div data-contact-reveal className="lg:col-span-5">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-forest-ink dark:text-olive">
              05 // DIRECT DISPATCH
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink dark:text-cream sm:text-4xl">
              Contact &amp; R&amp;D Inquiries
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted dark:text-dark-muted sm:text-[0.96rem]">
              Open to embedded firmware engineering roles, IoT hardware/software
              projects, and R&amp;D collaborations in sensor fusion and
              mission-critical systems.
            </p>

            {/* Email Copy Card */}
            <div
              data-pill-box
              className="mt-7 rounded-2xl border border-ink/12 bg-cream-elevated/88 p-5 backdrop-blur-sm dark:border-cream/12 dark:bg-dark-surface/92"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted dark:text-dark-muted">
                DIRECT EMAIL
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="font-mono text-sm font-medium text-ink underline decoration-forest/50 underline-offset-4 transition-colors hover:text-forest-ink dark:text-cream dark:decoration-olive/50 dark:hover:text-olive"
                >
                  {CONTACT_INFO.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address to clipboard"
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream px-3 py-1.5 font-mono text-xs font-medium text-ink transition-colors hover:border-forest hover:bg-olive/25 dark:border-cream/15 dark:bg-dark-canvas dark:text-cream dark:hover:border-olive"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-forest-ink dark:text-olive" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <span className="sr-only" aria-live="polite">
                {copied ? 'Email address copied to clipboard.' : ''}
              </span>
            </div>

            {/* Links & Location */}
            <div className="mt-5 space-y-3 font-mono text-xs">
              <div className="flex items-center gap-2.5 text-ink-muted dark:text-dark-muted">
                <MapPin className="h-4 w-4 text-forest-ink dark:text-olive" aria-hidden="true" />
                <span>{CONTACT_INFO.location}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={CONTACT_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-forest hover:bg-olive/25 dark:border-cream/15 dark:bg-dark-surface dark:text-cream dark:hover:border-olive"
                >
                  <Linkedin className="h-3.5 w-3.5 text-forest-ink dark:text-olive" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={CONTACT_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-violet hover:bg-lavender/30 dark:border-cream/15 dark:bg-dark-surface dark:text-cream dark:hover:border-lavender"
                >
                  <Github className="h-3.5 w-3.5 text-violet-ink dark:text-lavender" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Static-Host Email Form */}
          <div data-contact-reveal className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              data-bento-card
              className="bento-card rounded-2xl border border-ink/14 bg-cream-elevated/90 p-6 shadow-card dark:border-cream/14 dark:bg-dark-surface/95 dark:shadow-card-dark sm:p-8"
            >
              <div className="relative z-10 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Name Field */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-ink dark:text-cream"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      onBlur={() => handleBlur('name')}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Your name"
                      className={`w-full rounded-xl border bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 transition-colors focus:border-violet dark:bg-dark-canvas dark:text-cream dark:placeholder:text-dark-muted/65 dark:focus:border-lavender ${
                        errors.name
                          ? 'border-red-700 dark:border-red-400'
                          : 'border-ink/18 dark:border-cream/18'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 font-mono text-xs text-red-800 dark:text-red-300"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Email Field */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-ink dark:text-cream"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="you@organization.com"
                      className={`w-full rounded-xl border bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 transition-colors focus:border-violet dark:bg-dark-canvas dark:text-cream dark:placeholder:text-dark-muted/65 dark:focus:border-lavender ${
                        errors.email
                          ? 'border-red-700 dark:border-red-400'
                          : 'border-ink/18 dark:border-cream/18'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 font-mono text-xs text-red-800 dark:text-red-300"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Inquiry Type Field */}
                <div>
                  <label
                    htmlFor="contact-inquiry"
                    className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-ink dark:text-cream"
                  >
                    Inquiry Type
                  </label>
                  <select
                    id="contact-inquiry"
                    name="inquiryType"
                    value={form.inquiryType}
                    onChange={(e) =>
                      handleFieldChange(
                        'inquiryType',
                        e.target.value as InquiryType
                      )
                    }
                    className="w-full rounded-xl border border-ink/18 bg-cream px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-violet dark:border-cream/18 dark:bg-dark-canvas dark:text-cream dark:focus:border-lavender"
                  >
                    {INQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message Field */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-ink dark:text-cream"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    onBlur={() => handleBlur('message')}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'contact-message-error' : undefined
                    }
                    placeholder="Share context on the role, embedded system scope, or R&D collaboration..."
                    className={`w-full resize-y rounded-xl border bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 transition-colors focus:border-violet dark:bg-dark-canvas dark:text-cream dark:placeholder:text-dark-muted/65 dark:focus:border-lavender ${
                      errors.message
                        ? 'border-red-700 dark:border-red-400'
                        : 'border-ink/18 dark:border-cream/18'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 font-mono text-xs text-red-800 dark:text-red-300"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Submission Feedback Banners */}
                {status.type === 'success' && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-forest/40 bg-forest/15 p-3.5 text-sm text-ink dark:border-olive/40 dark:bg-olive/15 dark:text-cream"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-ink dark:text-olive" aria-hidden="true" />
                    <span>{status.message}</span>
                  </div>
                )}

                {status.type === 'fallback' && (
                  <div
                    role="status"
                    className="space-y-3 rounded-xl border border-violet/40 bg-lavender/30 p-4 text-sm text-ink dark:border-lavender/35 dark:bg-violet/20 dark:text-cream"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-ink dark:text-lavender" aria-hidden="true" />
                      <span>{status.message}</span>
                    </div>
                    <a
                      href={status.mailtoUrl}
                      className="inline-flex items-center gap-2 rounded-full bg-forest-deep px-4 py-2 font-mono text-xs font-semibold text-cream transition-colors hover:bg-olive hover:text-ink dark:bg-olive dark:text-dark-canvas dark:hover:bg-cream"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Pre-Filled Email Client</span>
                    </a>
                  </div>
                )}

                {status.type === 'error' && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-700/40 bg-red-100/70 p-3.5 text-sm text-red-950 dark:border-red-400/40 dark:bg-red-950/50 dark:text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{status.message}</span>
                  </div>
                )}

                {/* Submit Button & Direct mailto Fallback */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={status.type === 'submitting'}
                    className="inline-flex items-center gap-2 rounded-full bg-forest-deep px-6 py-3 text-sm font-semibold text-cream transition-all duration-200 hover:-translate-y-0.5 hover:bg-olive hover:text-ink disabled:cursor-not-allowed disabled:opacity-70 dark:bg-olive dark:text-dark-canvas dark:hover:bg-cream dark:hover:text-ink"
                  >
                    {status.type === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Transmitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Send Inquiry</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="font-mono text-xs text-ink-muted underline decoration-ink/30 underline-offset-4 transition-colors hover:text-ink dark:text-dark-muted dark:decoration-cream/30 dark:hover:text-cream"
                  >
                    Or email {CONTACT_INFO.email} directly
                  </a>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
