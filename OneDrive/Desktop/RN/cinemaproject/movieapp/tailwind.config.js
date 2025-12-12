/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#030014",
        secondary: "#151312",
        light:{
          100:'#D6C6FF',
          200: "#A8B5D8",
          300: "9C8A4AB",
        },
        dark:{
          100:'#21F3D',
          200: "#0F0D23",
          
        }
      },

    },
  },
  plugins: [],
}