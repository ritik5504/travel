import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080808",
        charcoal: "#111111",
        card: "#191919",
        gold: "#D4AF37",
        "gold-muted": "#B89645",
        cream: "#111111",
        muted: "#A3A3A3",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 20px 60px rgba(0, 0, 0, 0.45)",
        gold: "0 10px 30px rgba(212, 175, 55, 0.15)",
      },
    },
  },
  safelist: ["bg-[#25D366]"],
  plugins: [],
};

export default config;
