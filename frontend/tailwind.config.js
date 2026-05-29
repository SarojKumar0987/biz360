const { Colors } = require("./constants/colors");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: Colors.brand,
        accent: Colors.accent,
        bharat: Colors.bharat,
        surface: Colors.surface,
      },
      boxShadow: {
        soft: "0 4px 15px -2px rgba(0, 0, 0, 0.04)",
        hover: "0 8px 20px -4px rgba(0, 0, 0, 0.08)",
        glow: "0 0 15px rgba(12, 71, 124, 0.15)",
        "glow-success": "0 0 20px rgba(16, 185, 129, 0.25)",
      },
    },
  },
  plugins: [],
  safelist: [
    "max-w-[1200px]",
    "max-w-full",
    "flex-row",
    "flex-col",
    "w-1/2",
    "w-full",
    "text-[28px]",
    "text-[40px]",
    "text-left",
    "text-center",
    "px-2",
    "text-lg",
    "text-base",
    "items-start",
    "items-center",
    "gap-4",
    "gap-6",
    "gap-10",
    "rounded-2xl",
    "bg-white",
    "bg-black",
    "bg-green-600",
    "text-white",
    "font-extrabold",
    "font-semibold",
    "font-bold",
    "shadow-lg",
    "px-6",
    "py-3",
    "py-10"
  ],
};
