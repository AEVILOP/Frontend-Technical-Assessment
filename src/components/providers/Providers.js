"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "@/theme/theme";

/**
 * Providers Component
 * Wraps the entire app with:
 * 1. NextAuth SessionProvider — enables useSession() in client components
 * 2. MUI ThemeProvider — applies the custom dark theme globally
 * 3. CssBaseline — normalizes CSS across browsers
 */
export default function Providers({ children, session }) {
  return (
    <SessionProvider session={session}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </SessionProvider>
  );
}
