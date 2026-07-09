import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Approved brand palette (docs/brand/color-system.md):
        // calm = trust navy (#2F5D7C core) · sand = warm ivory/lotus beige.
        // Same scale names as before so every component re-themes without code changes.
        calm: {
          50: "#f2f6f9",
          100: "#e2ecf2",
          200: "#c3d8e4",
          300: "#94b8cc",
          400: "#5f8dab",
          500: "#40708f",
          600: "#2F5D7C",
          700: "#274d67",
          800: "#213f54",
          900: "#1c3546",
        },
        sand: {
          50: "#FFF8ED",
          100: "#F7EDDA",
          200: "#E8D8BD",
        },
        saffron: {
          soft: "#FBE3C6",
          DEFAULT: "#F6B56B",
          deep: "#D98F3A",
        },
        leaf: {
          soft: "#E3F4EA",
          DEFAULT: "#8BCFA3",
          deep: "#4E9A6E",
        },
        surface: {
          warm: "#FBFAF7",
          card: "#FFFFFF",
          muted: "#F5F7F8",
        },
        charcoal: "#263238",
        // Emergency/alert colors are deliberately OUTSIDE the brand palette —
        // urgency keeps its own unmistakable channel (never soften these).
        alert: {
          soft: "#fef2f2",
          strong: "#b91c1c",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 36px rgba(47, 93, 124, 0.08)",
        lift: "0 20px 52px rgba(47, 93, 124, 0.12)",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
