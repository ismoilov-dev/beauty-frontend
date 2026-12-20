import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--tg-theme-bg-color, #ffffff)",
        "bg-2": "var(--tg-theme-secondary-bg-color, #f2f2f7)",
        text: "var(--tg-theme-text-color, #000000)",
        hint: "var(--tg-theme-hint-color, #8e8e93)",
        link: "var(--tg-theme-link-color, #2481cc)",
        accent: "var(--tg-theme-button-color, #2481cc)",
        "accent-text": "var(--tg-theme-button-text-color, #ffffff)",
        danger: "var(--tg-theme-destructive-text-color, #e53935)",
      },
      fontSize: { title: "20px", base: "16px", small: "14px" },
    },
  },
  plugins: [],
} satisfies Config;
