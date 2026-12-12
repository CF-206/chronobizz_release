/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#1C3A5B",
        "navy-soft": "#4A6482",
        orange: "#F7931E",
        "orange-dark": "#D97A0B",
        green: "#2FA35B",
        amber: "#F2A33C",
        red: "#E04F4F",
        sky: "#D7ECF8",
        "sky-light": "#F1F9FD",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Barlow Condensed", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        carte: "0 8px 24px rgba(28, 58, 91, 0.08)",
      },
      keyframes: {
        pulseur: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(247, 148, 30, 0.45)" },
          "50%": { boxShadow: "0 0 0 18px rgba(247, 148, 30, 0)" },
        },
      },
      animation: { pulseur: "pulseur 2.4s ease-in-out infinite" },
    },
  },
  plugins: [],
};
