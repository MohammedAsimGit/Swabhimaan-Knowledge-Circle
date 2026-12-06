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
        teal: {
          950: "#08323C",
          900: "#0B4653",
          800: "#0E5A6B",
          700: "#0F766E",
          600: "#127E8E",
        },
        navy: {
          900: "#161D33",
          800: "#1C2442",
          700: "#273052",
        },
        sand: {
          400: "#F0B457",
          500: "#E9A63D",
        },
        canvas: "#DDE4EA",
      },
      boxShadow: {
        card: "0 18px 40px -24px rgba(15, 23, 42, 0.35)",
        panel: "0 30px 70px -40px rgba(8, 50, 60, 0.55)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "drawer-in": {
          from: { transform: "translateX(24px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "card-in": {
          from: { transform: "translateY(10px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "modal-in": {
          from: { transform: "translateY(10px) scale(0.96)", opacity: "0" },
          to: { transform: "translateY(0) scale(1)", opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 180ms ease-out",
        "drawer-in": "drawer-in 280ms cubic-bezier(0.16, 1, 0.3, 1)",
        "card-in": "card-in 420ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "modal-in": "modal-in 200ms cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
