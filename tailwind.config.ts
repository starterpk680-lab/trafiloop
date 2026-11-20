import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          canvas: "#090D16",
          card: "#111827",
          border: "#1F2937",
          subtle: "#161F30",
        },
        alabaster: {
          canvas: "#F8FAFC",
          card: "#FFFFFF",
          border: "#E2E8F0",
          subtle: "#F1F5F9",
        },
        brand: {
          DEFAULT: "#6366F1",
          hover: "#4F46E5",
          light: "#818CF8",
        },
        semantic: {
          emerald: "#10B981",
          amber: "#F59E0B",
          crimson: "#F43F5E",
        },
        channel: {
          website: "#0EA5E9",
          youtube: "#EF4444",
          instagram: "#EC4899",
          tiktok: "#14B8A6",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
