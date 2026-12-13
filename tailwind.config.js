/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: { DEFAULT: '#0F1222', soft: '#3A3F55', mute: '#6B7089' },
        canvas: { DEFAULT: '#F7F7FB', card: '#FFFFFF', line: '#E6E6F0' },
        brand: { DEFAULT: '#5B4BF5', soft: '#EEEBFF', deep: '#3D2FD1', glow: '#8B7CFF' },
        spark: { DEFAULT: '#FFB020', soft: '#FFF3D6' },
        mint: { DEFAULT: '#12B886', soft: '#E3F9F1' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,18,34,.04), 0 8px 24px -12px rgba(15,18,34,.12)',
        pop: '0 20px 50px -20px rgba(91,75,245,.45)',
      },
      keyframes: {
        talk: { '0%,100%': { transform: 'scaleY(.35)' }, '50%': { transform: 'scaleY(1)' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        fadeup: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { talk: 'talk .28s ease-in-out infinite', floaty: 'floaty 5s ease-in-out infinite', fadeup: 'fadeup .45s ease-out both' },
    },
  },
  plugins: [],
};
