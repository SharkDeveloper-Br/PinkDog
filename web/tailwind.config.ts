import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F1ECDE',
        'paper-dark': '#E6DFCE',
        'paper-light': '#F7F4EB',
        ink: '#181818',
        'pink-pop': '#F05D84',
        'pink-soft': '#FFAEC0',
        'salmon-tag': '#E2596A',
        'retro-cyan': '#6EBDC3',
        'retro-gold': '#E6A535',
        'retro-green': '#2E8B57',
      },
      fontFamily: {
        title: ['var(--font-title)', 'Bebas Neue', 'sans-serif'],
        body: ['var(--font-body)', 'Space Grotesk', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
        hand: ['var(--font-hand)', 'Architects Daughter', 'cursive'],
        syne: ['var(--font-syne)', 'Syne', 'sans-serif'],
      },
      boxShadow: {
        brutal: '4px 4px 0px #181818',
        'brutal-lg': '7px 7px 0px #181818',
        'brutal-sm': '2px 2px 0px #181818',
        'brutal-pink': '4px 4px 0px #F05D84',
      },
    },
  },
  plugins: [],
};

export default config;
