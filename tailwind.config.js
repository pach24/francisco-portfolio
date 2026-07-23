/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        serif: ['Manrope', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        bg: '#090909',
        'bg-2': '#0d0f13',
        panel: '#111317',
        line: '#1f222a',
        'line-2': '#2a2e38',
        fg: '#F4F5F0',
        muted: '#8a8f98',
        'muted-2': '#5c6068',
      },
      borderRadius: {
        xl2: '18px',
        'sm2': '10px',
      },
    },
  },
  plugins: [],
}
