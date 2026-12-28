const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Qiymatlar styles.css da: yorug' va qorong'i rejim bitta joyda almashadi.
      colors: {
        page: token('page'), panel: token('panel'), ink: token('ink'), muted: token('muted'),
        line: token('line'), field: token('field'), brand: token('brand'), coin: '#ffc928', night: '#17143a',
      },
      fontFamily: { sans: ['"Onest Variable"', 'system-ui', 'sans-serif'] },
      maxWidth: { page: '1160px' },
    },
  },
  plugins: [],
};
