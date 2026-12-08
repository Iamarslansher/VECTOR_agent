/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: "#070B0E",
        neon: "#10B981",
        cyan: "#06B6D4",
      },
      fontFamily: {
        mono: ["'IBM Plex Mono'", "monospace"],
        sans: ["'Space Grotesk'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
