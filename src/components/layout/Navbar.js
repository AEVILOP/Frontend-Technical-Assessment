"use client";

import React, { memo, useCallback } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Button,
  Tooltip,
  Chip,
} from "@mui/material";
import { Menu as MenuIcon, Logout as LogoutIcon } from "@mui/icons-material";
import { DRAWER_WIDTH } from "./Sidebar";
import useAuthStore from "@/store/useAuthStore";

/**
 * Navbar Component
 * Top app bar with menu toggle (mobile), user info, and logout.
 */
function Navbar({ onMenuToggle }) {
  const { data: session } = useSession();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const user = session?.user;

  /**
   * Handle logout
   * Clears Zustand state + localStorage, then calls NextAuth signOut
   */
  const handleLogout = useCallback(async () => {
    clearAuth();
    await signOut({ callbackUrl: "/login" });
  }, [clearAuth]);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` },
        bgcolor: "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(12px)",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", px: { xs: 1, sm: 3 } }}>
        {/* Left: Menu toggle (mobile only) */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton
            aria-label="Toggle navigation menu"
            onClick={onMenuToggle}
            sx={{ display: { md: "none" }, color: "text.primary" }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            noWrap
            sx={{
              fontWeight: 600,
              display: { xs: "none", sm: "block" },
              color: "text.secondary",
              fontSize: "0.95rem",
            }}
          >
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""} 👋
          </Typography>
        </Box>

        {/* Right: User info + Logout */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {user && (
            <Chip
              avatar={
                <Avatar
                  src={user.image}
                  alt={user.name || "User"}
                  sx={{ width: 28, height: 28 }}
                />
              }
              label={user.name || user.username || "Admin"}
              variant="outlined"
              sx={{
                borderColor: "rgba(148,163,184,0.2)",
                color: "text.primary",
                display: { xs: "none", sm: "flex" },
                "& .MuiChip-label": { fontWeight: 500 },
              }}
            />
          )}

          <Tooltip title="Sign out">
            <Button
              id="logout-button"
              color="error"
              variant="outlined"
              size="small"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              sx={{
                borderColor: "rgba(239,68,68,0.3)",
                "&:hover": {
                  borderColor: "rgba(239,68,68,0.6)",
                  bgcolor: "rgba(239,68,68,0.08)",
                  transform: "none",
                  boxShadow: "none",
                },
              }}
            >
              <Box sx={{ display: { xs: "none", sm: "block" } }}>Logout</Box>
            </Button>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default memo(Navbar);
