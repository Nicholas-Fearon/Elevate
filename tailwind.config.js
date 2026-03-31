/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        sand: "#f5efe6",
        court: "#d97706",
        courtDark: "#9a3412",
        slateBlue: "#1e293b",
        mist: "#e2e8f0",
        success: "#15803d",
        danger: "#b91c1c"
      },
      boxShadow: {
        panel: "0 18px 50px rgba(15, 23, 42, 0.10)"
      },
      backgroundImage: {
        courtGlow:
          "radial-gradient(circle at top left, rgba(249, 115, 22, 0.22), transparent 26%), radial-gradient(circle at right 20%, rgba(59, 130, 246, 0.12), transparent 24%), linear-gradient(180deg, #fffaf4 0%, #f5efe6 100%)"
      }
    }
  },
  plugins: []
};
