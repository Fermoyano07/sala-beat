import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0a0a",
        neonCyan: "#00f5ff",
        neonViolet: "#bf5fff"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        grotesk: ["Space Grotesk", "system-ui", "sans-serif"]
      },
      boxShadow: {
        neon: "0 0 20px rgba(0,245,255,0.6)",
        "neon-soft": "0 0 12px rgba(191,95,255,0.6)"
      }
    }
  },
  plugins: []
};

export default config;
