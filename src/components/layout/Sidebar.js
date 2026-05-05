"use client";

import React, { memo } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  ShoppingBag as ShoppingBagIcon,
  AdminPanelSettings,
} from "@mui/icons-material";

const DRAWER_WIDTH = 260;

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: <DashboardIcon />,
  },
  {
    label: "Users",
    href: "/dashboard/users",
    icon: <PeopleIcon />,
  },
  {
    label: "Products",
    href: "/dashboard/products",
    icon: <ShoppingBagIcon />,
  },
];

/**
 * Sidebar Component
 * Permanent drawer on desktop, toggleable on mobile.
 * Highlights the active route with an indigo accent.
 */
function Sidebar({ mobileOpen, onClose }) {
  const pathname = usePathname();

  /**
   * Check if a nav item is active
   * Exact match for dashboard, startsWith for sub-routes
   */
  const isActive = (href) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "#ffffff",
      }}
    >
      {/* Logo / Brand */}
      <Box
        sx={{
          p: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <AdminPanelSettings
          sx={{
            fontSize: 32,
            color: "primary.main",
            filter: "drop-shadow(0 0 8px rgba(99,102,241,0.4))",
          }}
        />
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            background: "linear-gradient(135deg, #4f46e5, #0891b2)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          AdminPanel
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "rgba(148,163,184,0.1)" }} />

      {/* Navigation Links */}
      <List sx={{ px: 1.5, py: 2, flex: 1 }}>
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                href={item.href}
                onClick={onClose}
                sx={{
                  borderRadius: 2,
                  py: 1.2,
                  px: 2,
                  transition: "all 0.2s ease",
                  bgcolor: active
                    ? "rgba(99,102,241,0.08)"
                    : "transparent",
                  borderLeft: active
                    ? "3px solid #4f46e5"
                    : "3px solid transparent",
                  "&:hover": {
                    bgcolor: active
                      ? "rgba(99,102,241,0.12)"
                      : "rgba(0,0,0,0.04)",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: active ? "primary.main" : "text.secondary",
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  disableTypography
                  primary={
                    <Typography
                      fontWeight={active ? 600 : 500}
                      color={active ? "primary.main" : "text.secondary"}
                      fontSize="0.9rem"
                    >
                      {item.label}
                    </Typography>
                  }
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography variant="caption" color="text.secondary">
          © {new Date().getFullYear()} AdminPanel
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: 0 }}>
      {/* Mobile Drawer (temporary) */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }} // Better performance on mobile
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer (permanent) */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}

// React.memo to prevent re-renders when parent state changes
export default memo(Sidebar);
export { DRAWER_WIDTH };
