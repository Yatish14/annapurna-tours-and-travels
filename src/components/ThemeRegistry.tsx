"use client";

import React, { useEffect } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { theme } from "@/lib/theme";
import { useAuthStore } from "@/lib/store";

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const fetchSession = useAuthStore((state) => state.fetchSession);

  // Auto-fetch session when app mounts
  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  return (
    <ThemeProvider theme={theme}>
      {/* CssBaseline kickstarts an elegant, consistent, and simple baseline build */}
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
