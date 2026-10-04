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
        // Deep Oceanic Blue to Cyan (matches the F mark and Arrow)
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9', // Base bright cyan arrow
          600: '#0284c7', // Mid dark blue
          700: '#0369a1',
          800: '#075985', // Deep navy
          900: '#0c4a6e', // The darkest part of the 'F' mark
          950: '#082f49',
        },
        // Bronze / Gold accent (matches the metallic plate behind the F)
        accent: {
          50: '#fcfaf5',
          100: '#f7f2e6',
          200: '#ede1cd',
          300: '#e0c8a6',
          400: '#cfa676',
          500: '#c18a53',
          600: '#b47444',
          700: '#965a39', // Logo bronze edge
          800: '#7a4a32',
          900: '#623d2b',
          950: '#341f15',
        },
        surface: {
          dark: '#0a0f18', // Slight navy tint to the dark mode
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
