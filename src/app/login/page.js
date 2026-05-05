"use client";

import { Suspense, useState, useCallback } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Avatar,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  LockOutlined,
  PersonOutlined,
  AdminPanelSettings,
} from "@mui/icons-material";
import useAuthStore from "@/store/useAuthStore";

/**
 * Login Form Component (uses useSearchParams, so must be inside Suspense)
 */
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const setAuth = useAuthStore((state) => state.setAuth);

  // Form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /**
   * Handle form submission
   * Uses NextAuth signIn with redirect: false to handle errors manually
   */
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError("");

      // Client-side validation
      if (!username.trim()) {
        setError("Username is required");
        return;
      }
      if (!password.trim()) {
        setError("Password is required");
        return;
      }

      setLoading(true);

      try {
        const result = await signIn("credentials", {
          username: username.trim(),
          password: password.trim(),
          redirect: false,
        });

        if (result?.error) {
          // NextAuth returns error messages from the authorize function
          setError(
            result.error === "CredentialsSignin"
              ? "Invalid username or password. Try: emilys / emilyspass"
              : result.error
          );
          setLoading(false);
          return;
        }

        if (result?.ok) {
          // Fetch the session to get user data for Zustand
          const sessionRes = await fetch("/api/auth/session");
          const session = await sessionRes.json();

          if (session?.user) {
            setAuth(session.user, session.accessToken);
          }

          // Redirect to dashboard or callback URL
          router.push(callbackUrl);
          router.refresh();
        }
      } catch (err) {
        console.error("[Login] Unexpected error:", err);
        setError("An unexpected error occurred. Please try again.");
        setLoading(false);
      }
    },
    [username, password, callbackUrl, router, setAuth]
  );

  return (
    <Card
      className="fade-in"
      sx={{
        width: "100%",
        maxWidth: 440,
        position: "relative",
        zIndex: 1,
        borderRadius: 4,
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)",
        backdropFilter: "blur(40px)",
        border: "1px solid rgba(255,255,255,0.5)",
        boxShadow:
          "0 32px 64px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,1), 0 0 120px rgba(99,102,241,0.1)",
      }}
    >
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Avatar
            sx={{
              mx: "auto",
              mb: 2,
              width: 64,
              height: 64,
              bgcolor: "rgba(99,102,241,0.15)",
              border: "2px solid rgba(99,102,241,0.3)",
            }}
          >
            <AdminPanelSettings
              sx={{ fontSize: 32, color: "primary.main" }}
            />
          </Avatar>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              background: "linear-gradient(135deg, #4f46e5, #0891b2)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Admin Dashboard
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Sign in to manage users and products
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
              "& .MuiAlert-message": { width: "100%" },
            }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {/* Login Form */}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            id="username-input"
            fullWidth
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            disabled={loading}
            autoComplete="username"
            autoFocus
            sx={{
              mb: 2.5,
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                bgcolor: "rgba(0,0,0,0.02)",
                transition: "all 0.3s ease",
                "&:hover": { bgcolor: "rgba(0,0,0,0.04)" },
                "&.Mui-focused": {
                  bgcolor: "#ffffff",
                  "& fieldset": { borderColor: "#4f46e5" },
                },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlined sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            id="password-input"
            fullWidth
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            disabled={loading}
            autoComplete="current-password"
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                bgcolor: "rgba(0,0,0,0.02)",
                transition: "all 0.3s ease",
                "&:hover": { bgcolor: "rgba(0,0,0,0.04)" },
                "&.Mui-focused": {
                  bgcolor: "#ffffff",
                  "& fieldset": { borderColor: "#4f46e5" },
                },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                      disabled={loading}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            id="login-button"
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              py: 1.5,
              fontSize: "1rem",
              borderRadius: 3,
              fontWeight: 600,
              textTransform: "none",
              boxShadow: "0 8px 24px rgba(99,102,241,0.3)",
              background: loading
                ? undefined
                : "linear-gradient(135deg, #4f46e5, #3730a3)",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 12px 32px rgba(99,102,241,0.3)",
                background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              },
              transition: "all 0.3s ease",
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Sign In"
            )}
          </Button>
        </Box>

        {/* Demo credentials hint */}
        <Box
          sx={{
            mt: 3,
            p: 2,
            borderRadius: 2,
            bgcolor: "rgba(99,102,241,0.05)",
            border: "1px solid rgba(99,102,241,0.1)",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            component="div"
            sx={{ textAlign: "center" }}
          >
            <strong>Demo Credentials:</strong>
            <br />
            Username: <code>emilys</code> &nbsp;|&nbsp; Password:{" "}
            <code>emilyspass</code>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

/**
 * Login Page
 * Wraps LoginForm in Suspense as required by Next.js for useSearchParams()
 */
export default function LoginPage() {
  return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#f8fafc", // slate-50
          backgroundImage: `
            radial-gradient(circle at 15% 50%, rgba(99, 102, 241, 0.08), transparent 40%),
            radial-gradient(circle at 85% 30%, rgba(6, 182, 212, 0.08), transparent 40%),
            radial-gradient(circle at 50% 80%, rgba(139, 92, 246, 0.08), transparent 40%)
          `,
          padding: 2,
          position: "relative",
          overflow: "hidden",
          // Animated background orbs
          "&::before": {
            content: '""',
            position: "absolute",
            width: "60vw",
            height: "60vw",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 60%)",
            top: "-20%",
            left: "-10%",
            animation: "pulse 8s ease-in-out infinite alternate",
          },
          "&::after": {
            content: '""',
            position: "absolute",
            width: "50vw",
            height: "50vw",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 60%)",
            bottom: "-10%",
            right: "-10%",
            animation: "pulse 10s ease-in-out infinite alternate-reverse",
          },
        }}
      >
      <Suspense
        fallback={
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress sx={{ color: "primary.main" }} />
          </Box>
        }
      >
        <LoginForm />
      </Suspense>
    </Box>
  );
}
