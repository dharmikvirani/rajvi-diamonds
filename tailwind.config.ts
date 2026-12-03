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
        rajvi: {
          black: "#111111",
          deepBlack: "#0D0C0A",
          graphite: "#141311",
          charcoal: "#1E1D1A",
          cardDark: "#1A1916",
          borderDark: "#2A2722",
          gold: "#B69A69",
          goldLight: "#DEC89E",
          goldMuted: "#947A4C",
          offWhite: "#F7F5F0",
          ivory: "#F7F5F0",
          lightGrey: "#EAE6DD",
          borderLight: "#E2DDD2",
          textDark: "#111111",
          textMuted: "#777777",
          mutedGrey: "#8A8780",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 10px 30px -10px rgba(0, 0, 0, 0.08)",
        luxuryDark: "0 10px 30px -10px rgba(0, 0, 0, 0.5)",
        goldGlow: "0 0 25px -5px rgba(198, 164, 106, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
