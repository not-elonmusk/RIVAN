import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F5F2EB',
        surface: '#FFFFFF',
        ink: '#111111',
        inkMuted: '#6B6862',
        line: '#1A1A1A',
        border: '#DCD7CB',
        pv: '#E8A91C',
        bus: '#C8531E',
        safe: '#2F6F4E',
        fault: '#B22C2C',
        earth: '#4A4A47',
        link: '#1F5FBF',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
