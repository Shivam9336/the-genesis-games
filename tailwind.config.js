/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cyber: {
          black: "#07080d",
          darker: "#0d1019",
          dark: "#121724",
          card: "#161d2e",
          border: "#232c42",
          neonGreen: "#6366f1", // Sleek Electric Indigo as primary
          emerald: "#4f46e5",
          neonCyan: "#38bdf8", // Sky / Arctic Cyan
          cyan: "#0ea5e9",
          neonYellow: "#f59e0b", // Solar Amber Gold
          neonPink: "#f43f5e", // Rose Coral
          neonPurple: "#a855f7", // Radiant Violet
          muted: "#64748b",
        },
        genesis: {
          indigo: "#6366f1",
          violet: "#8b5cf6",
          purple: "#a855f7",
          sky: "#38bdf8",
          cyan: "#06b6d4",
          gold: "#f59e0b",
          amber: "#fbbf24",
          rose: "#f43f5e",
          bg: "#07080d",
          surface: "#0d1019",
          card: "#121724",
          border: "#20283c",
          muted: "#64748b",
        },
      },
      fontFamily: {
        mono: [
          "JetBrains Mono",
          "Fira Code",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        glowGreen: "0 0 25px -4px rgba(99, 102, 241, 0.4)",
        glowCyan: "0 0 25px -4px rgba(56, 189, 248, 0.4)",
        glowPurple: "0 0 25px -4px rgba(168, 85, 247, 0.4)",
        glowRed: "0 0 25px -4px rgba(244, 63, 94, 0.4)",
        glowIndigo: "0 0 30px -4px rgba(99, 102, 241, 0.5)",
        glowSky: "0 0 30px -4px rgba(56, 189, 248, 0.5)",
        glowGold: "0 0 30px -4px rgba(245, 158, 11, 0.5)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", filter: "drop-shadow(0 0 10px rgba(99,102,241,0.6))" },
          "50%": { opacity: "0.7", filter: "drop-shadow(0 0 3px rgba(99,102,241,0.2))" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2.5s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
      },
    },
  },
  plugins: [],
};
