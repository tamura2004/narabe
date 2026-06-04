"use client";

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#5b6cff" },
    secondary: { main: "#ff5d8f" },
    success: { main: "#2e9e5b" },
    error: { main: "#e0464f" },
    background: { default: "#f3f5fb" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: ['"Hiragino Sans"', '"Noto Sans JP"', "sans-serif"].join(","),
  },
});

export default theme;
