"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Avatar,
  Chip,
  InputAdornment,
  CircularProgress,
  Alert,
  Skeleton,
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import useUsersStore from "@/store/useUsersStore";
import Image from "next/image";

/**
 * Users List Page
 *
 * Features:
 * - Responsive MUI table displaying user data
 * - Search with 300ms debounce to prevent API spam
 * - API-side pagination using limit/skip
 * - Click to navigate to user detail page
 * - Loading skeletons for better UX
 * - Error handling with retry option
 */
export default function UsersListPage() {
  const router = useRouter();
  const {
    users,
    total,
    skip,
    limit,
    loading,
    error,
    searchQuery,
    fetchUsers,
    searchUsers,
  } = useUsersStore();

  const [searchInput, setSearchInput] = useState(searchQuery || "");

  // Fetch users on mount
  useEffect(() => {
    if (users.length === 0 && !loading) {
      fetchUsers(10, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced search — waits 300ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchQuery) {
        if (searchInput.trim()) {
          searchUsers(searchInput.trim(), limit, 0);
        } else if (searchQuery) {
          // Cleared search — fetch regular list
          fetchUsers(limit, 0);
        }
      }
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Current page number (derived from skip and limit)
  const currentPage = useMemo(() => Math.floor(skip / limit), [skip, limit]);

  /**
   * Handle pagination change
   */
  const handlePageChange = useCallback(
    (_event, newPage) => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      const newSkip = newPage * limit;
      if (searchQuery) {
        searchUsers(searchQuery, limit, newSkip);
      } else {
        fetchUsers(limit, newSkip);
      }
    },
    [limit, searchQuery, searchUsers, fetchUsers]
  );

  /**
   * Handle rows per page change
   */
  const handleRowsPerPageChange = useCallback(
    (event) => {
      const newLimit = parseInt(event.target.value, 10);
      if (searchQuery) {
        searchUsers(searchQuery, newLimit, 0);
      } else {
        fetchUsers(newLimit, 0);
      }
    },
    [searchQuery, searchUsers, fetchUsers]
  );

  /**
   * Navigate to single user page
   */
  const handleRowClick = useCallback(
    (userId) => {
      router.push(`/dashboard/users/${userId}`);
    },
    [router]
  );

  /**
   * Render gender chip with appropriate color
   */
  const renderGenderChip = useCallback((gender) => {
    const color = gender === "female" ? "secondary" : "primary";
    return (
      <Chip
        label={gender}
        size="small"
        color={color}
        variant="outlined"
        sx={{ textTransform: "capitalize", fontSize: "0.75rem" }}
      />
    );
  }, []);

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" fontWeight={700} gutterBottom>
          Users
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage and view all user accounts ({total} total)
        </Typography>
      </Box>

      {/* Search Bar */}
      <Box sx={{ mb: 3 }}>
        <TextField
          id="user-search-input"
          fullWidth
          placeholder="Search users by name, email, or username..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
              endAdornment: loading ? (
                <InputAdornment position="end">
                  <CircularProgress size={20} />
                </InputAdornment>
              ) : null,
            },
          }}
          sx={{ maxWidth: 500 }}
        />
      </Box>

      {/* Error State */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Chip
              label="Retry"
              onClick={() => fetchUsers(limit, skip)}
              size="small"
              color="error"
              sx={{ cursor: "pointer" }}
            />
          }
        >
          {error}
        </Alert>
      )}

      {/* Users Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 3,
          border: "1px solid rgba(148,163,184,0.1)",
          backgroundImage: "none",
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Company</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? // Loading skeletons
                Array.from({ length: limit }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Skeleton variant="circular" width={36} height={36} />
                        <Box>
                          <Skeleton variant="text" width={120} />
                          <Skeleton variant="text" width={80} />
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell><Skeleton variant="text" width={150} /></TableCell>
                    <TableCell><Skeleton variant="rounded" width={60} height={24} /></TableCell>
                    <TableCell><Skeleton variant="text" width={100} /></TableCell>
                    <TableCell>
                      <Skeleton variant="text" width={120} />
                      <Skeleton variant="text" width={80} />
                    </TableCell>
                  </TableRow>
                ))
              : users.map((user, i) => (
                  <TableRow
                    key={user.id}
                    onClick={() => handleRowClick(user.id)}
                    sx={{
                      cursor: "pointer",
                      "&:last-child td, &:last-child th": { border: 0 },
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            border: "2px solid rgba(99,102,241,0.3)",
                            position: "relative",
                            overflow: "hidden",
                          }}
                        >
                          <Image
                            src={user.image}
                            alt={`${user.firstName} ${user.lastName}`}
                            fill
                            sizes="36px"
                            priority={i < 5}
                            style={{ objectFit: "cover" }}
                          />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {user.firstName} {user.lastName}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            @{user.username}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{user.email}</Typography>
                    </TableCell>
                    <TableCell>{renderGenderChip(user.gender)}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{user.phone}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {user.company?.name || "—"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user.company?.title || ""}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}

            {/* Empty State */}
            {!loading && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                  <Typography variant="body1" color="text.secondary">
                    {searchInput
                      ? `No users found for "${searchInput}"`
                      : "No users available"}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <TablePagination
          id="users-pagination"
          component="div"
          count={total}
          page={currentPage}
          onPageChange={handlePageChange}
          rowsPerPage={limit}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 20, 30]}
          sx={{
            borderTop: "1px solid rgba(148,163,184,0.1)",
            "& .MuiTablePagination-toolbar": { px: 2 },
          }}
        />
      </TableContainer>
    </Box>
  );
}
