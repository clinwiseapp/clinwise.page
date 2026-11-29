import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.75rem", screens: { "2xl": "1200px" } },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--border))",
        ring: "hsl(var(--signal))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        subtle: "hsl(var(--subtle))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        signal: "hsl(var(--signal))",
        // fixed brand colors (same in both themes)
        brand: { DEFAULT: "#009B9E", bright: "oklch(0.72 0.12 195)" },
        ink: "#10171C",
        paper: "#F7F8F7",
        record: "#D24D42",
        danger: "#A43C2F",
        // App web (handoff de design, docs/design_handoff_clinwise_app). Fixos: o app não tem tema escuro.
        line: { DEFAULT: "#E4E8E6", soft: "#EDF0EE", strong: "#DCE0DE", dashed: "#C8CFCB" },
        tone: { 1: "#2B373C", 2: "#46545A", 3: "#6B7A80", 4: "#8A9599", 5: "#B4BFC4" },
        night: { 2: "#1E272C", 3: "#222E34", 4: "#3A464C" },
        teal: {
          DEFAULT: "#009B9E",
          bright: "#16BBBC",
          text: "#007C7D",
          tint: "oklch(0.95 0.03 195)",
          "tint-text": "oklch(0.45 0.1 195)",
          hover: "oklch(0.97 0.02 195)",
          tip: "oklch(0.96 0.025 195)",
        },
        warn: { DEFAULT: "oklch(0.62 0.15 45)", text: "oklch(0.48 0.14 45)", bg: "oklch(0.95 0.04 45)" },
        positive: "oklch(0.5 0.12 150)",
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 2px)", sm: "calc(var(--radius) - 4px)" },
      fontFamily: {
        sans: ["var(--font-instrument)", "Helvetica", "sans-serif"],
        display: ["var(--font-bricolage)", "Helvetica", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
        app: ["var(--font-manrope)", "Helvetica", "sans-serif"],
      },
      keyframes: {
        bar: { from: { transform: "scaleY(0.35)" }, to: { transform: "scaleY(1)" } },
        "pulse-dot": { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.25" } },
        "cw-bar": { from: { transform: "scaleY(0.2)" }, to: { transform: "scaleY(1)" } },
        "cw-pulse": { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.2" } },
        "cw-in": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "pulse-dot": "pulse-dot 1.4s ease-in-out infinite",
        "cw-pulse": "cw-pulse 1.2s ease-in-out infinite",
        "cw-in": "cw-in 240ms ease-out",
        "cw-in-slow": "cw-in 300ms ease-out",
        "cw-spin": "spin 0.9s linear infinite",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
