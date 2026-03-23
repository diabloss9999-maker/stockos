/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:        "#08090e",
        surface:   "#0f1117",
        card:      "#141921",
        border:    "#1e2533",
        muted:     "#4a5568",
        subtle:    "#2d3748",
        text:      "#e2e8f0",
        textDim:   "#8892a4",
        up:        "#00d97e",
        down:      "#ff4d6a",
        accent:    "#3b82f6",
        accentDim: "#1d4ed8",
        gold:      "#f59e0b",
      },
      fontFamily: {
        sans:    ["'DM Sans'", "system-ui", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
        display: ["'Syne'", "sans-serif"],
      },
      animation: {
        "fade-in":    "fadeIn 0.3s ease-out",
        "slide-up":   "slideUp 0.4s ease-out",
        "slide-down": "slideDown 0.25s ease-out",
        "ticker-tape":"tickerTape 30s linear infinite",
      },
      keyframes: {
        fadeIn:     { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp:    { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideDown:  { from: { opacity: "0", transform: "translateY(-8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        tickerTape: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
      },
      boxShadow: {
        glow:     "0 0 20px rgba(59,130,246,0.15)",
        glowUp:   "0 0 20px rgba(0,217,126,0.15)",
        glowDn:   "0 0 20px rgba(255,77,106,0.12)",
        card:     "0 4px 24px rgba(0,0,0,0.4)",
        dropdown: "0 8px 32px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
}

