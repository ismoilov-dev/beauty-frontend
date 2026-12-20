import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--c-bg) / <alpha-value>)",
        "bg-2": "rgb(var(--c-bg-2) / <alpha-value>)",
        text: "rgb(var(--c-text) / <alpha-value>)",
        hint: "rgb(var(--c-hint) / <alpha-value>)",
        link: "rgb(var(--c-accent) / <alpha-value>)",
        accent: "rgb(var(--c-accent) / <alpha-value>)",
        "accent-text": "rgb(var(--c-accent-text) / <alpha-value>)",
        danger: "rgb(var(--c-danger) / <alpha-value>)",
        brand: "rgb(var(--c-brand) / <alpha-value>)",
      },
      fontFamily: { serif: ["\"Cormorant Garamond\"", "Georgia", "serif"] },
      fontSize: { title: "20px", base: "16px", small: "14px" },
    },
  },
  plugins: [],
} satisfies Config;
