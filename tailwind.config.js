/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        cream: '#f2e8cf',
        'cream-elevated': '#f7f0de',
        'cream-subtle': '#ebe0c4',
        forest: '#6a994e',
        'forest-ink': '#3f622b',
        'forest-deep': '#486c32',
        olive: '#a7c957',
        lavender: '#dabfff',
        violet: '#907ad6',
        'violet-ink': '#5b44a8',
        ink: '#1E241E',
        'ink-muted': '#4E584E',
        'dark-canvas': '#151715',
        'dark-surface': '#1E221E',
        'dark-elevated': '#252A25',
        'dark-muted': '#B4BCAE',
      },
      boxShadow: {
        pill: '0 8px 30px -10px rgba(30, 36, 30, 0.14)',
        'pill-dark': '0 10px 32px -10px rgba(0, 0, 0, 0.55)',
        card: '0 12px 32px -18px rgba(30, 36, 30, 0.14)',
        'card-dark': '0 14px 36px -18px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
};
