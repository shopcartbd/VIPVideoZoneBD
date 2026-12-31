import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          300: "#f6d68a",
          400: "#eec266",
          500: "#e5ab3c",
          600: "#c88b22",
        },
        crimson: {
          400: "#f04454",
          500: "#dc2638",
          600: "#b91c2c",
          700: "#8f1421",
        },
        ink: {
          950: "#08080b",
          900: "#0f1015",
          850: "#15161d",
          800: "#1c1e27",
          700: "#282b37",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(220, 38, 56, 0.45)",
        gold: "0 0 32px -12px rgba(229, 171, 60, 0.5)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-slow": {
          from: { opacity: "0", transform: "scale(1.03)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "slide-up": "slide-up 0.55s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in-slow": "fade-in-slow 0.9s ease-out both",
        shimmer: "shimmer 1.8s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
