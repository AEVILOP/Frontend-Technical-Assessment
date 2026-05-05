"use client";

import { useState, useCallback, useEffect } from "react";
import { Box, Toolbar } from "@mui/material";
import Sidebar, { DRAWER_WIDTH } from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import useAuthStore from "@/store/useAuthStore";
import { useSession } from "next-auth/react";

/**
 * Dashboard Layout
 * Wraps all /dashboard/* pages with a sidebar and top navbar.
 * Handles responsive sidebar toggle and auth state hydration.
 */
export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const setAuth = useAuthStore((state) => state.setAuth);
  const hydrateFromStorage = useAuthStore((state) => state.hydrateFromStorage);

  // Hydrate Zustand auth store from localStorage on mount
  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  // Sync NextAuth session to Zustand store
  useEffect(() => {
    if (session?.user) {
      setAuth(session.user, session.accessToken);
    }
  }, [session, setAuth]);

  const handleMenuToggle = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sidebar mobileOpen={mobileOpen} onClose={handleDrawerClose} />

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          bgcolor: "background.default",
          minHeight: "100vh",
        }}
      >
        {/* Navbar */}
        <Navbar onMenuToggle={handleMenuToggle} />

        {/* Toolbar spacer (pushes content below the fixed AppBar) */}
        <Toolbar />

        {/* Page Content */}
        <Box
          sx={{
            p: { xs: 2, sm: 3 },
            maxWidth: 1400,
            mx: "auto",
          }}
          className="fade-in"
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
