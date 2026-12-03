import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/premium.css";
import {
  createTheme,
  CssBaseline,
  ThemeProvider,
} from "@mui/material";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

const theme = createTheme({
  typography: {
    fontFamily: [
      "Inter",
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "Roboto",
      "Arial",
      "sans-serif",
    ].join(","),

    h1: {
      fontFamily: "Inter, sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.035em",
    },

    h2: {
      fontFamily: "Inter, sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.03em",
    },

    h3: {
      fontFamily: "Inter, sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.025em",
    },

    h4: {
      fontFamily: "Inter, sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.025em",
    },

    h5: {
      fontFamily: "Inter, sans-serif",
      fontWeight: 650,
      letterSpacing: "-0.02em",
    },

    h6: {
      fontFamily: "Inter, sans-serif",
      fontWeight: 650,
      letterSpacing: "-0.015em",
    },

    body1: {
      fontFamily: "Inter, sans-serif",
      fontSize: "0.95rem",
      fontWeight: 400,
    },

    body2: {
      fontFamily: "Inter, sans-serif",
      fontSize: "0.875rem",
      fontWeight: 400,
    },

    button: {
      fontFamily: "Inter, sans-serif",
      fontSize: "0.875rem",
      fontWeight: 600,
      letterSpacing: "0",
      textTransform: "none",
    },

    caption: {
      fontFamily: "Inter, sans-serif",
      fontSize: "0.75rem",
      fontWeight: 400,
    },
  },

  shape: {
    borderRadius: 12,
  },

  palette: {
    primary: {
      main: "#4f46e5",
    },

    success: {
      main: "#16a34a",
    },

    warning: {
      main: "#f97316",
    },

    error: {
      main: "#ef4444",
    },

    background: {
      default: "#f8f9ff",
      paper: "#ffffff",
    },

    text: {
      primary: "#11152a",
      secondary: "#6c7389",
    },
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          fontFamily: "Inter, sans-serif",
        },

        body: {
          fontFamily: "Inter, sans-serif",
          backgroundColor: "#f8f9ff",
          color: "#11152a",
        },

        button: {
          fontFamily: "Inter, sans-serif",
        },

        input: {
          fontFamily: "Inter, sans-serif",
        },

        textarea: {
          fontFamily: "Inter, sans-serif",
        },
      },
    },

    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: "Inter, sans-serif",
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 42,
          borderRadius: 10,
          fontFamily: "Inter, sans-serif",
          fontWeight: 600,
          textTransform: "none",
          letterSpacing: 0,
        },
      },
    },

    MuiInputBase: {
      styleOverrides: {
        root: {
          fontFamily: "Inter, sans-serif",
        },

        input: {
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
        },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: "Inter, sans-serif",
          fontSize: "0.75rem",
          fontWeight: 500,
          borderRadius: 7,
        },
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: "Inter, sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.02em",
        },
      },
    },
  },
});

createRoot(
  document.getElementById("root")!,
).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);