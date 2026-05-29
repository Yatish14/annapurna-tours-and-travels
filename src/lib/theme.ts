import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1e3a8a", // Deep Navy Blue
      light: "#3b82f6", // Ocean Sky Blue
      dark: "#1e40af",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#10b981", // Emerald Green (for travel accents/success/availability)
      light: "#34d399",
      dark: "#047857",
      contrastText: "#ffffff",
    },
    background: {
      default: "#f8fafc", // Cool light gray
      paper: "#ffffff",
    },
    text: {
      primary: "#0f172a", // Slate 900
      secondary: "#475569", // Slate 600
    },
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", sans-serif',
    h1: {
      fontWeight: 800,
      fontSize: "2.5rem",
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 700,
      fontSize: "2rem",
    },
    h5: {
      fontWeight: 600,
      fontSize: "1.25rem",
    },
    h6: {
      fontWeight: 600,
      fontSize: "1.1rem",
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.5,
    },
    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.43,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 16, // Airbnb / Ola / Uber rounded card styles
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 24, // Pill buttons
          padding: "8px 20px",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0px 4px 10px rgba(30, 58, 138, 0.15)",
          },
          "&.MuiButton-containedPrimary": {
            background: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
          },
          "&.MuiButton-containedSecondary": {
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.04)",
          border: "1px solid #f1f5f9",
          overflow: "hidden",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
          },
        },
      },
    },
  },
});
