import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Calming palette: soft teal + warm neutrals
        calm: {
          50: "#f0fafa",
          100: "#d8f0f0",
          200: "#b0e0e0",
          300: "#7cc7c8",
          400: "#4aa8aa",
          500: "#328d8f",
          600: "#287173",
          700: "#245c5e",
          800: "#214a4c",
          900: "#1f3e40",
        },
        sand: {
          50: "#faf9f6",
          100: "#f3f0e9",
          200: "#e5dfd2",
        },
        alert: {
          soft: "#fef2f2",
          strong: "#b91c1c",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
