"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Skeleton,
} from "@mui/material";
import {
  People as PeopleIcon,
  ShoppingBag as ShoppingBagIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
} from "@mui/icons-material";

/**
 * Dashboard Home Page
 * Shows summary cards with total users, products, and quick-access links.
 * Fetches totals from API on mount for live stats.
 */
export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [usersRes, productsRes] = await Promise.all([
          fetch("https://dummyjson.com/users?limit=1"),
          fetch("https://dummyjson.com/products?limit=1"),
        ]);
        const usersData = await usersRes.json();
        const productsData = await productsRes.json();
        setStats({
          totalUsers: usersData.total || 0,
          totalProducts: productsData.total || 0,
        });
      } catch (err) {
        console.error("[Dashboard] Failed to fetch stats:", err);
        setStats({ totalUsers: "—", totalProducts: "—" });
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? "—",
      icon: <PeopleIcon sx={{ fontSize: 36 }} />,
      gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)",
      href: "/dashboard/users",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts ?? "—",
      icon: <ShoppingBagIcon sx={{ fontSize: 36 }} />,
      gradient: "linear-gradient(135deg, #06b6d4, #0ea5e9)",
      href: "/dashboard/products",
    },
    {
      title: "Active Sessions",
      value: 1,
      icon: <TrendingUpIcon sx={{ fontSize: 36 }} />,
      gradient: "linear-gradient(135deg, #10b981, #34d399)",
      href: "/dashboard",
    },
    {
      title: "App Rating",
      value: "4.9",
      icon: <StarIcon sx={{ fontSize: 36 }} />,
      gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)",
      href: "/dashboard",
    },
  ];

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" fontWeight={700} gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome back, {session?.user?.firstName || "Admin"}! Here&apos;s your
          overview.
        </Typography>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3}>
        {statCards.map((card, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={card.title}>
            <Card
              component={Link}
              href={card.href}
              className="fade-in"
              sx={{
                textDecoration: "none",
                animationDelay: `${index * 0.1}s`,
                animationFillMode: "backwards",
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: card.gradient,
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    mb: 2,
                  }}
                >
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      fontWeight={500}
                      sx={{ mb: 0.5, textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: "0.05em" }}
                    >
                      {card.title}
                    </Typography>
                    {loading ? (
                      <Skeleton width={60} height={40} />
                    ) : (
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{ lineHeight: 1 }}
                      >
                        {card.value}
                      </Typography>
                    )}
                  </Box>
                  <Avatar
                    sx={{
                      width: 52,
                      height: 52,
                      background: card.gradient,
                      boxShadow: `0 4px 14px ${card.gradient.includes("6366f1") ? "rgba(99,102,241,0.3)" : "rgba(6,182,212,0.3)"}`,
                    }}
                  >
                    {card.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Access Section */}
      <Box sx={{ mt: 5 }}>
        <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
          Quick Access
        </Typography>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              component={Link}
              href="/dashboard/users"
              sx={{
                textDecoration: "none",
                cursor: "pointer",
                p: 3,
                display: "flex",
                alignItems: "center",
                gap: 3,
                background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(99,102,241,0.05))",
                border: "1px solid rgba(99,102,241,0.2)",
              }}
            >
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: "rgba(99,102,241,0.15)",
                }}
              >
                <PeopleIcon sx={{ color: "primary.main", fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  Manage Users
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  View, search, and manage all user accounts
                </Typography>
              </Box>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              component={Link}
              href="/dashboard/products"
              sx={{
                textDecoration: "none",
                cursor: "pointer",
                p: 3,
                display: "flex",
                alignItems: "center",
                gap: 3,
                background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(6,182,212,0.05))",
                border: "1px solid rgba(6,182,212,0.2)",
              }}
            >
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: "rgba(6,182,212,0.15)",
                }}
              >
                <ShoppingBagIcon
                  sx={{ color: "secondary.main", fontSize: 28 }}
                />
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  Manage Products
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Browse products, filter by category, search inventory
                </Typography>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
