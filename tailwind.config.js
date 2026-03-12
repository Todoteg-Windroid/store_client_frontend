module.exports = {
  content: ["./src/**/*.{jsx,js}"],
  darkMode: 'class',

  theme: {
    screens: {
      sm: "576px",
      md: "768px",
      lg: "992px",
      xl: "1200px",
    },
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        roboto: ["Roboto", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#1A73E8",
          50:  "#E8F0FE",
          100: "#D2E3FC",
          200: "#AECBFA",
          300: "#7BAAF7",
          400: "#4D90F0",
          500: "#1A73E8",
          600: "#1557B0",
          700: "#0D3C78",
          800: "#062047",
          900: "#010F23",
        },
        gray: {
          50:  "#F8F9FA",
          100: "#F1F3F5",
          200: "#E9ECEF",
          300: "#DEE2E6",
          400: "#CED4DA",
          500: "#868E96",
          600: "#495057",
          700: "#343A40",
          800: "#212529",
          900: "#121416",
        },
        success: {
          DEFAULT: "#2E7D32",
          light:   "#E8F5E9",
        },
        warning: {
          DEFAULT: "#E65100",
          light:   "#FFF3E0",
        },
        danger: {
          DEFAULT: "#C62828",
          light:   "#FFEBEE",
        },
        hoverFavorite: "#4D90F0",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/typography"),
  ],
};
