"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  InputAdornment,
  CircularProgress,
  Alert,
  Chip,
  Rating,
  Skeleton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Stack,
} from "@mui/material";
import { Search as SearchIcon, FilterList } from "@mui/icons-material";
import useProductsStore from "@/store/useProductsStore";
import React from "react";
import Image from "next/image";

/**
 * Product Card Component (memoized for performance)
 * Renders a single product in the grid layout.
 */
const ProductCard = React.memo(function ProductCard({ product, onClick }) {
  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
        },
      }}
    >
      <CardActionArea
        onClick={() => onClick(product.id)}
        sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "stretch" }}
      >
        {/* Product Image */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: 200,
            bgcolor: "#f8fafc",
            p: 2,
          }}
        >
          <Image
            src={product.thumbnail || "https://dummyjson.com/image/400x200?text=No+Image"}
            alt={product.title}
            fill
            sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
            style={{
              objectFit: "contain",
              padding: "16px",
            }}
          />
        </Box>

        <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", p: 2.5 }}>
          {/* Category Chip */}
          <Chip
            label={product.category}
            size="small"
            sx={{
              alignSelf: "flex-start",
              mb: 1,
              bgcolor: "rgba(99,102,241,0.1)",
              color: "primary.main",
              textTransform: "capitalize",
              fontSize: "0.7rem",
            }}
          />

          {/* Title */}
          <Typography
            variant="body1"
            fontWeight={600}
            sx={{
              mb: 1,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              lineHeight: 1.4,
            }}
          >
            {product.title}
          </Typography>

          {/* Rating */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1.5 }}>
            <Rating
              value={product.rating || 0}
              precision={0.1}
              size="small"
              readOnly
              sx={{
                "& .MuiRating-iconFilled": { color: "#f59e0b" },
              }}
            />
            <Typography variant="caption" color="text.secondary">
              ({product.rating?.toFixed(1) || "N/A"})
            </Typography>
          </Box>

          {/* Price */}
          <Box sx={{ mt: "auto", display: "flex", alignItems: "baseline", gap: 1 }}>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ color: "primary.main" }}
            >
              ${product.price?.toFixed(2)}
            </Typography>
            {Math.round(product.discountPercentage) > 0 && (
              <Chip
                label={`-${product.discountPercentage?.toFixed(0)}%`}
                size="small"
                sx={{
                  bgcolor: "rgba(16,185,129,0.15)",
                  color: "#10b981",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                  height: 22,
                }}
              />
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
});

/**
 * Products List Page
 *
 * Features:
 * - Responsive grid layout with product cards
 * - Search with 300ms debounce
 * - Category filter dropdown
 * - API-side pagination
 * - Loading skeletons
 * - Error handling with retry
 */
export default function ProductsListPage() {
  const router = useRouter();
  const {
    products,
    total,
    skip,
    limit,
    loading,
    error,
    searchQuery,
    selectedCategory,
    categories,
    fetchProducts,
    searchProducts,
    fetchProductsByCategory,
    fetchCategories,
    setCategory,
    setSearch,
  } = useProductsStore();

  const [searchInput, setSearchInput] = useState(searchQuery || "");

  // Fetch products and categories on mount
  useEffect(() => {
    fetchCategories();
    if (products.length === 0 && !loading) {
      fetchProducts(10, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchQuery) {
        setSearch(searchInput.trim());
      }
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Current page (derived)
  const currentPage = useMemo(
    () => Math.floor(skip / limit) + 1,
    [skip, limit]
  );
  const totalPages = useMemo(
    () => Math.ceil(total / limit),
    [total, limit]
  );

  /**
   * Handle pagination change
   */
  const handlePageChange = useCallback(
    (_event, page) => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      const newSkip = (page - 1) * limit;
      if (searchQuery) {
        searchProducts(searchQuery, limit, newSkip);
      } else if (selectedCategory) {
        fetchProductsByCategory(selectedCategory, limit, newSkip);
      } else {
        fetchProducts(limit, newSkip);
      }
    },
    [limit, searchQuery, selectedCategory, searchProducts, fetchProductsByCategory, fetchProducts]
  );

  /**
   * Handle category filter change
   */
  const handleCategoryChange = useCallback(
    (event) => {
      const value = event.target.value;
      setSearchInput(""); // Clear search when filtering by category
      setCategory(value);
    },
    [setCategory]
  );

  /**
   * Navigate to product detail page
   */
  const handleProductClick = useCallback(
    (productId) => {
      router.push(`/dashboard/products/${productId}`);
    },
    [router]
  );

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" fontWeight={700} gutterBottom>
          Products
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Browse and manage all products ({total} total)
        </Typography>
      </Box>

      {/* Filters Row */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 3,
        }}
      >
        {/* Search */}
        <TextField
          id="product-search-input"
          placeholder="Search products..."
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            // Clear category when searching
            if (selectedCategory) {
              useProductsStore.setState({ selectedCategory: "" });
            }
          }}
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
          sx={{ flex: 1, maxWidth: { sm: 400 } }}
        />

        {/* Category Filter */}
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="category-filter-label">
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <FilterList fontSize="small" />
              Category
            </Box>
          </InputLabel>
          <Select
            id="category-filter"
            labelId="category-filter-label"
            value={selectedCategory}
            onChange={handleCategoryChange}
            label="Category Filter"
            sx={{ borderRadius: 2.5 }}
          >
            <MenuItem value="">
              <em>All Categories</em>
            </MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat.slug} value={cat.slug}>
                {cat.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Error State */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Chip
              label="Retry"
              onClick={() => fetchProducts(limit, 0)}
              size="small"
              color="error"
              sx={{ cursor: "pointer" }}
            />
          }
        >
          {error}
        </Alert>
      )}

      {/* Products Grid */}
      <Grid container spacing={3}>
        {loading
          ? // Loading skeletons
            Array.from({ length: 8 }).map((_, i) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={`skeleton-${i}`}>
                <Card>
                  <Skeleton variant="rectangular" height={200} />
                  <CardContent>
                    <Skeleton width="40%" height={24} sx={{ mb: 1 }} />
                    <Skeleton width="80%" height={24} sx={{ mb: 1 }} />
                    <Skeleton width="60%" height={20} sx={{ mb: 1 }} />
                    <Skeleton width="30%" height={32} />
                  </CardContent>
                </Card>
              </Grid>
            ))
          : products.map((product) => (
              <Grid
                size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                key={product.id}
              >
                <ProductCard
                  product={product}
                  onClick={handleProductClick}
                />
              </Grid>
            ))}
      </Grid>

      {/* Empty State */}
      {!loading && products.length === 0 && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            {searchInput
              ? `No products found for "${searchInput}"`
              : selectedCategory
              ? `No products in this category`
              : "No products available"}
          </Typography>
        </Box>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Stack
          direction="row"
          sx={{ mt: 4, mb: 2, justifyContent: "center" }}
        >
          <Pagination
            id="products-pagination"
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
            size="large"
            showFirstButton
            showLastButton
          />
        </Stack>
      )}
    </Box>
  );
}
