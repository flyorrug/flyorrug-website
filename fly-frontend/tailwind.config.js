/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0ea5e9",       // blu principale
        secondary: "#8b5cf6",     // viola principale
        accent: "#facc15",        // giallo/accents
        background: "#0a0a0a",    // sfondo scuro
        foreground: "#f5f5f5",    // testo chiaro
        grayLight: "#d1d5db",     // grigi chiari
        grayDark: "#1f2937",      // grigi scuri
      },
      fontFamily: {
        sans: ["Geist Sans", "Arial", "Helvetica", "sans-serif"],
        mono: ["Fira Code", "Courier New", "monospace"],
      },
      fontSize: {
        "hero": ["4.5rem", { lineHeight: "1.1" }], // titolo principale
        "section": ["3rem", { lineHeight: "1.2" }], // h2 sezioni
        "subtle": ["0.875rem", { lineHeight: "1.5" }], // testi piccoli
      },
      borderRadius: {
        "xl": "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
      },
      boxShadow: {
        "glow-primary": "0 0 50px rgba(14,165,233,0.5)",
        "glow-secondary": "0 0 50px rgba(139,92,246,0.5)",
      },
    },
  },
  plugins: [],
};