import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--p, #7425E0)",
          dark: "var(--pd, #5b1db3)",
        },
        ink: "var(--ink, #F4F1FA)",
        canvas: "var(--bg, #050507)",
        surface: {
          dark: "var(--w, #0b0a0f)",
          card: "var(--card, #0e0c14)",
          soft: "var(--soft, #1b1428)",
        },
        line: "var(--line, rgba(255, 255, 255, 0.14))",
        muted: "var(--mute, #a29bb0)",
      },
      fontFamily: {
        sans: ["var(--font-ui)", "system-ui", "sans-serif"],
        ui: ["var(--font-ui)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      fontSize: {
        "display-h1": [
          "clamp(2.8rem, 6.6vw, 5.6rem)",
          { lineHeight: "0.98", letterSpacing: "-0.05em", fontWeight: "500" },
        ],
        "display-h2": [
          "clamp(2.3rem, 5.4vw, 4.4rem)",
          { lineHeight: "1.02", letterSpacing: "-0.045em", fontWeight: "500" },
        ],
        "editorial-h3": [
          "clamp(1.8rem, 3.6vw, 2.9rem)",
          { lineHeight: "1.05", letterSpacing: "-0.02em", fontWeight: "400" },
        ],
      },
      borderRadius: {
        btn: "12px",
        nav: "18px",
        card: "22px",
        avatar: "28px",
        panel: "44px",
      },
      transitionTimingFunction: {
        reveal: "cubic-bezier(0.2, 0.7, 0.2, 1)",
        spring: "cubic-bezier(0.3, 1.5, 0.5, 1)",
      },
      boxShadow: {
        glass: "inset 0 1px 0 rgba(255, 255, 255, 0.16)",
        glow: "0 12px 24px -10px rgba(116, 37, 224, 0.6)",
        "card-glow": "0 30px 50px -28px rgba(116, 37, 224, 0.5)",
      },
      keyframes: {
        "aurora-drift-1": {
          "0%, 100%": { transform: "translate(-50%, -50%) translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate(-50%, -50%) translate3d(50px, -35px, 0) scale(1.08)" },
          "66%": { transform: "translate(-50%, -50%) translate3d(-40px, 30px, 0) scale(0.95)" },
        },
        "aurora-drift-2": {
          "0%, 100%": { transform: "translate(-50%, -50%) translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate(-50%, -50%) translate3d(-55px, 40px, 0) scale(1.06)" },
          "66%": { transform: "translate(-50%, -50%) translate3d(35px, -45px, 0) scale(0.94)" },
        },
        "aurora-drift-3": {
          "0%, 100%": { transform: "translate(-50%, -50%) translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate(-50%, -50%) translate3d(40px, -50px, 0) scale(1.07)" },
        },
        morph: {
          "0%": {
            borderRadius: "58% 42% 55% 45% / 48% 55% 45% 52%",
            transform: "rotate(0deg)",
          },
          "100%": {
            borderRadius: "42% 58% 46% 54% / 56% 42% 58% 44%",
            transform: "rotate(6deg)",
          },
        },
        "mascot-bob": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "mascot-breath": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.015)" },
        },
        "mascot-wave": {
          "0%, 100%": { transform: "rotate(0deg)" },
          "30%": { transform: "rotate(-50deg)" },
          "60%": { transform: "rotate(-20deg)" },
        },
        "mascot-drop": {
          "0%": { transform: "translateY(-80px) scale(0.8, 1.25)", opacity: "0" },
          "65%": { transform: "translateY(12px) scale(1.15, 0.85)", opacity: "1" },
          "80%": { transform: "translateY(-6px) scale(0.95, 1.05)" },
          "100%": { transform: "translateY(0) scale(1, 1)", opacity: "1" },
        },
        "card-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-9px)" },
        },
        panelShine: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "cursor-ripple": {
          "0%": { transform: "translate(-50%, -50%) scale(1)", opacity: "0.8" },
          "100%": { transform: "translate(-50%, -50%) scale(2.6)", opacity: "0" },
        },
      },
      animation: {
        "aurora-drift-1": "aurora-drift-1 75s ease-in-out infinite",
        "aurora-drift-2": "aurora-drift-2 90s ease-in-out infinite",
        "aurora-drift-3": "aurora-drift-3 60s ease-in-out infinite",
        blob: "morph 14s ease-in-out infinite alternate",
        "mascot-bob": "mascot-bob 4.5s ease-in-out infinite",
        "mascot-breath": "mascot-breath 4.5s ease-in-out infinite",
        "mascot-wave": "mascot-wave 1.1s ease-in-out 4",
        "mascot-drop": "mascot-drop 0.85s cubic-bezier(0.3, 1.5, 0.5, 1) forwards",
        "card-float": "card-float 6s ease-in-out infinite",
        panelShine: "panelShine 8s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "cursor-ripple": "cursor-ripple 0.45s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
