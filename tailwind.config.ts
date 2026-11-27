import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        pixel: ["var(--font-press-start)", "ui-monospace", "monospace"],
        mono: ["var(--font-terminal)", "ui-monospace", "monospace"],
      },
    },
  },
};

export default config;
