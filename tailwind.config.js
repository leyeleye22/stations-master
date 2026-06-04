/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ember:         "#B10E6B",
        "ember-dark":  "#8B0A54",
        "ember-light": "#EC4899",
        "ember-50":    "#FDF2F8",
        "ember-100":   "#FCE7F3",
        base:    "#F5F4F2",
        surface: "#FFFFFF",
        subtle:  "#F0EEF0",
        border:          "#E4E2E8",
        "border-strong": "#C9C6D0",
        ink:   "#1A1523",
        body:  "#3D2F3B",
        muted: "#7C6B7A",
        success:      "#16A34A",
        "success-bg": "#F0FDF4",
        warning:      "#D97706",
        "warning-bg": "#FFFBEB",
        danger:       "#DC2626",
        "danger-bg":  "#FFF5F5",
        info:         "#0284C7",
        "info-bg":    "#F0F9FF",
      },
      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "0.875rem" }],
      },
      boxShadow: {
        card:        "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card-hover":"0 4px 16px rgba(0,0,0,0.08)",
        "card-ember":"0 2px 8px rgba(177,14,107,0.15)",
        panel:       "0 2px 12px rgba(0,0,0,0.06)",
      },
      animation: {
        "fade-in":   "fadeIn 0.25s ease-out",
        "slide-up":  "slideUp 0.25s ease-out",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn:   { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp:  { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        pulseDot: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.4" } },
      },
    },
  },
  plugins: [],
};

