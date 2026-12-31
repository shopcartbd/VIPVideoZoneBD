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
        // One accent, one neutral ramp. Restraint reads as "professionally built".
        crimson: {
          300: "#FF7A85",
          400: "#F2415A",
          500: "#E11D38",
          600: "#B7142C",
          700: "#8A0F21",
        },
        gold: {
          300: "#F0D292",
          400: "#E3BC6A",
          500: "#CFA047",
          600: "#A87C2C",
        },
        ink: {
          950: "#0A0B0E",
          900: "#101216",
          850: "#15181E",
          800: "#1C2027",
          700: "#282D36",
          600: "#363C47",
        },
        line: {
          DEFAULT: "rgba(255,255,255,0.08)",
          strong: "rgba(255,255,255,0.16)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        btn: "10px",
        card: "14px",
      },
      boxShadow: {
        glow: "0 12px 32px -14px rgba(225, 29, 56, 0.55)",
        gold: "0 12px 32px -16px rgba(207, 160, 71, 0.5)",
        card: "0 1px 2px rgba(0,0,0,0.4), 0 12px 28px -20px rgba(0,0,0,0.9)",
        lift: "0 2px 6px rgba(0,0,0,0.35), 0 22px 48px -28px rgba(0,0,0,0.95)",
      },
      transitionTimingFunction: {
        soft: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-slow": {
          from: { opacity: "0", transform: "scale(1.02)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out both",
        "slide-up": "slide-up 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in-slow": "fade-in-slow 0.6s ease-out both",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
