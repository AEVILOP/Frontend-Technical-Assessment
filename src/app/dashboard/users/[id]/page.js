"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  Button,
  Divider,
  Skeleton,
  Alert,
  Paper,
} from "@mui/material";
import {
  ArrowBack,
  Email,
  Phone,
  LocationOn,
  Business,
  School,
  Cake,
  Bloodtype,
  CreditCard,
} from "@mui/icons-material";
import useUsersStore from "@/store/useUsersStore";

/**
 * Single User Detail Page
 *
 * Displays comprehensive user information in organized sections:
 * - Personal Info (avatar, name, email, phone, gender)
 * - Address
 * - Company & Work
 * - Education
 * - Bank Details
 */
export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { selectedUser: user, loading, error, fetchUserById } = useUsersStore();

  const userId = params?.id;

  // Fetch user on mount or ID change
  useEffect(() => {
    if (userId) {
      fetchUserById(userId);
    }
  }, [userId, fetchUserById]);

  // Loading state
  if (loading || !user) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => router.push("/dashboard/users")}
          sx={{ mb: 3 }}
        >
          Back to Users
        </Button>
        {error ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        ) : (
          <Card sx={{ p: 4 }}>
            <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
              <Skeleton variant="circular" width={100} height={100} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="40%" height={40} />
                <Skeleton width="30%" height={24} />
                <Skeleton width="25%" height={24} />
              </Box>
            </Box>
            <Skeleton width="100%" height={200} />
          </Card>
        )}
      </Box>
    );
  }

  const fullName = `${user.firstName} ${user.lastName}`;
  const address = user.address;
  const company = user.company;

  return (
    <Box className="fade-in">
      {/* Back Button */}
      <Button
        id="back-to-users-button"
        startIcon={<ArrowBack />}
        onClick={() => router.push("/dashboard/users")}
        sx={{ mb: 3 }}
        variant="text"
      >
        Back to Users
      </Button>

      {/* User Header Card */}
      <Card sx={{ mb: 3, overflow: "visible" }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "center", sm: "flex-start" },
              gap: 3,
            }}
          >
            {/* Avatar */}
            <Avatar
              src={user.image}
              alt={fullName}
              sx={{
                width: 100,
                height: 100,
                border: "3px solid rgba(99,102,241,0.3)",
                boxShadow: "0 4px 20px rgba(99,102,241,0.2)",
              }}
            />

            {/* Name & Basic Info */}
            <Box sx={{ textAlign: { xs: "center", sm: "left" }, flex: 1 }}>
              <Typography variant="h4" fontWeight={700}>
                {fullName}
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ mb: 1 }}
              >
                @{user.username}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  flexWrap: "wrap",
                  justifyContent: { xs: "center", sm: "flex-start" },
                }}
              >
                <Chip
                  label={user.role || "user"}
                  color="primary"
                  size="small"
                  sx={{ textTransform: "capitalize" }}
                />
                <Chip
                  label={user.gender}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: "capitalize" }}
                />
                {user.age && (
                  <Chip
                    label={`Age: ${user.age}`}
                    variant="outlined"
                    size="small"
                  />
                )}
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Detail Sections */}
      <Grid container spacing={3}>
        {/* Contact Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Contact Information
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <InfoRow icon={<Email />} label="Email" value={user.email} />
              <InfoRow icon={<Phone />} label="Phone" value={user.phone} />
              <InfoRow
                icon={<Cake />}
                label="Birthday"
                value={user.birthDate || "—"}
              />
              <InfoRow
                icon={<Bloodtype />}
                label="Blood Group"
                value={user.bloodGroup || "—"}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Address */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Address
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {address ? (
                <>
                  <InfoRow
                    icon={<LocationOn />}
                    label="Street"
                    value={address.address}
                  />
                  <InfoRow label="City" value={address.city} />
                  <InfoRow
                    label="State"
                    value={`${address.state} (${address.stateCode})`}
                  />
                  <InfoRow label="Postal Code" value={address.postalCode} />
                  <InfoRow label="Country" value={address.country} />
                </>
              ) : (
                <Typography color="text.secondary">
                  No address available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Company */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Company
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {company ? (
                <>
                  <InfoRow
                    icon={<Business />}
                    label="Company"
                    value={company.name}
                  />
                  <InfoRow label="Department" value={company.department} />
                  <InfoRow label="Title" value={company.title} />
                  {company.address && (
                    <InfoRow
                      label="Office"
                      value={`${company.address.address}, ${company.address.city}`}
                    />
                  )}
                </>
              ) : (
                <Typography color="text.secondary">
                  No company data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Education & Bank */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Additional Info
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <InfoRow
                icon={<School />}
                label="University"
                value={user.university || "—"}
              />
              {user.bank && (
                <>
                  <InfoRow
                    icon={<CreditCard />}
                    label="Card Type"
                    value={user.bank.cardType}
                  />
                  <InfoRow
                    label="Card Number"
                    value={`****${user.bank.cardNumber?.slice(-4) || "****"}`}
                  />
                  <InfoRow label="Currency" value={user.bank.currency} />
                </>
              )}
              {user.ein && <InfoRow label="EIN" value={user.ein} />}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

/**
 * Reusable info row component for key-value display
 */
function InfoRow({ icon, label, value }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        mb: 1.5,
        "&:last-child": { mb: 0 },
      }}
    >
      {icon && (
        <Box sx={{ color: "text.secondary", display: "flex" }}>{icon}</Box>
      )}
      <Box sx={{ minWidth: 100 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      </Box>
      <Typography variant="body2" fontWeight={500} sx={{ wordBreak: "break-word" }}>
        {value || "—"}
      </Typography>
    </Box>
  );
}
