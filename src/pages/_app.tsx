import "@/styles/globals.css";
import "@/styles/fonts.css";
import '@/styles/qv-dnd.css';
import type { AppProps } from "next/app";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const theme = createTheme({
  typography: {
    fontFamily: '"Filson Soft", sans-serif',
  },
  palette: {
    primary: { main: "#003088" },
  },
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
