/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        concept: "#6366f1",
        example: "#f59e0b",
        tips: "#10b981",
        advanced: "#ef4444",
      },
      keyframes: {
        "card-in": {
          "0%": { opacity: "0", transform: "translateY(-12px) scale(0.95)" },
          "60%": { opacity: "1", transform: "translateY(2px) scale(1.01)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "card-glow": {
          "0%": { boxShadow: "0 0 0 0 rgba(99,102,241,0.4)" },
          "50%": { boxShadow: "0 0 12px 4px rgba(99,102,241,0.15)" },
          "100%": { boxShadow: "0 0 0 0 rgba(99,102,241,0)" },
        },
      },
      animation: {
        "card-in":
          "card-in 0.4s cubic-bezier(0.34,1.56,0.64,1), card-glow 1s ease-out",
      },
    },
  },
  plugins: [],
};
