import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#ffffff",
        "paper-raised": "#ffffff",
        ink: "#1a1a1a",
        "ink-muted": "#5c5c5c",
        rule: "#e3e3e3",
        accent: "#c8102e",
        "accent-soft": "#fbe9ec",
        warning: "#b45309",
        "warning-soft": "#fdf5ea",
        ok: "#1f6f43",
        "ok-soft": "#e6f4ea",
        blue: "#1d4ed8",
        "blue-soft": "#e8f0fe",
        amber: "#b45309",
        "amber-soft": "#fef3c7",
        violet: "#6d28d9",
        "violet-soft": "#f1e8fd",
        teal: "#0f766e",
        "teal-soft": "#e0f2f1",
      },
      fontFamily: {
        display: ['ui-serif', '"Songti SC"', "STSong", '"Noto Serif CJK SC"', "serif"],
        sans: ['ui-sans-serif', "-apple-system", '"PingFang SC"', '"Microsoft YaHei"', '"Noto Sans CJK SC"', "sans-serif"],
        mono: ["ui-monospace", "Menlo", "Consolas", "monospace"],
      },
      spacing: {
        "safe-b": "env(safe-area-inset-bottom)",
      },
    },
  },
  plugins: [],
};

export default config;
