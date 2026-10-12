/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      colors: {
        // Luxury Crimson Red Palette (Matches Sign In / Sign Up theme)
        brand: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e50914', // Base signature red
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
          950: '#4c0519',
        },
        // Bronze / Warm Charcoal accents
        accent: {
          50: '#fcfaf5',
          100: '#f7f2e6',
          200: '#ede1cd',
          300: '#e0c8a6',
          400: '#cfa676',
          500: '#c18a53',
          600: '#b47444',
          700: '#965a39',
          800: '#7a4a32',
          900: '#623d2b',
          950: '#341f15',
        },
        surface: {
          dark: '#1b1b1b', // Matches login luxury dark backdrop
          light: '#ffffff',
          gray: '#f4f5f8'
        }
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'soft': '0 4px 40px rgba(0, 0, 0, 0.03)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        }
      }
    },
  },
  plugins: [],
}
