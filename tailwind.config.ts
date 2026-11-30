import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F4ED',
        'paper-2': '#EFEAE0',
        'paper-3': '#E7E0D3',
        ink: '#1E231D',
        'ink-2': '#5B6158',
        'ink-3': '#8B9086',
        forest: '#22402F',
        'forest-2': '#2E563C',
        'forest-deep': '#152A1E',
        sage: '#C9D6C3',
        clay: '#BC613D',
        cream: '#F7F4ED',
      },
      fontFamily: {
        display: ['var(--font-display)', 'League Spartan', 'Helvetica Neue', 'sans-serif'],
        sans: ['var(--font-sans)', 'Source Sans 3', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
