"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Rating,
  Divider,
  Avatar,
  Skeleton,
  Alert,
  IconButton,
  Paper,
} from "@mui/material";
import {
  ArrowBack,
  ArrowBackIos,
  ArrowForwardIos,
  LocalShipping,
  Inventory,
  Star,
  Shield,
  Assignment,
} from "@mui/icons-material";
import useProductsStore from "@/store/useProductsStore";

/**
 * Image Carousel Component
 * Displays product images with navigation arrows and dot indicators.
 * Handles edge cases: no images, single image, broken images.
 */
function ImageCarousel({ images = [], title = "" }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageError, setImageError] = useState({});

  // Reset index when images change. Using images[0] prevents infinite loops from array recreation
  const firstImage = images?.[0];
  useEffect(() => {
    setCurrentIndex(0);
    setImageError({});
  }, [firstImage]);

  // Guard: no images
  if (!images || images.length === 0) {
    return (
      <Box
        sx={{
          width: "100%",
          height: 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "rgba(255,255,255,0.05)",
          borderRadius: 3,
        }}
      >
        <Typography color="text.secondary">No images available</Typography>
      </Box>
    );
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleImageError = (index) => {
    setImageError((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <Box sx={{ position: "relative", borderRadius: 3, overflow: "hidden" }}>
      {/* Main Image */}
      <Box
        sx={{
          width: "100%",
          height: { xs: 300, md: 400 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "rgba(255,255,255,0.05)",
          position: "relative",
        }}
      >
        {imageError[currentIndex] ? (
          <Typography color="text.secondary">Image failed to load</Typography>
        ) : (
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: "100%",
            }}
          >
            <Image
              src={images[currentIndex]}
              alt={`${title} - Image ${currentIndex + 1}`}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 50vw"
              onError={() => handleImageError(currentIndex)}
              style={{
                objectFit: "contain",
                transition: "opacity 0.3s ease",
              }}
            />
          </Box>
        )}
      </Box>

      {/* Navigation Arrows (only if multiple images) */}
      {images.length > 1 && (
        <>
          <IconButton
            onClick={handlePrev}
            aria-label="Previous image"
            sx={{
              position: "absolute",
              left: 8,
              top: "50%",
              transform: "translateY(-50%)",
              bgcolor: "rgba(0,0,0,0.5)",
              color: "white",
              "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
            }}
          >
            <ArrowBackIos fontSize="small" />
          </IconButton>
          <IconButton
            onClick={handleNext}
            aria-label="Next image"
            sx={{
              position: "absolute",
              right: 8,
              top: "50%",
              transform: "translateY(-50%)",
              bgcolor: "rgba(0,0,0,0.5)",
              color: "white",
              "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
            }}
          >
            <ArrowForwardIos fontSize="small" />
          </IconButton>
        </>
      )}

      {/* Dot Indicators */}
      {images.length > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            gap: 0.8,
            py: 1.5,
            bgcolor: "rgba(0,0,0,0.3)",
          }}
        >
          {images.map((_, idx) => (
            <Box
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              sx={{
                width: idx === currentIndex ? 24 : 8,
                height: 8,
                borderRadius: 4,
                bgcolor:
                  idx === currentIndex
                    ? "primary.main"
                    : "rgba(255,255,255,0.3)",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

/**
 * Single Product Detail Page
 *
 * Displays:
 * - Image carousel
 * - Title, price, discount, category, brand
 * - Description
 * - Specifications (dimensions, weight, SKU)
 * - Stock & shipping info
 * - Reviews section
 */
export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const {
    selectedProduct: product,
    loading,
    error,
    fetchProductById,
  } = useProductsStore();

  const productId = params?.id;

  useEffect(() => {
    if (productId) {
      fetchProductById(productId);
    }
  }, [productId, fetchProductById]);

  // Loading state
  if (loading || !product) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => router.push("/dashboard/products")}
          sx={{ mb: 3 }}
        >
          Back to Products
        </Button>
        {error ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        ) : (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3 }} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Skeleton width="60%" height={40} sx={{ mb: 1 }} />
              <Skeleton width="40%" height={30} sx={{ mb: 2 }} />
              <Skeleton width="100%" height={100} />
            </Grid>
          </Grid>
        )}
      </Box>
    );
  }

  const hasDiscount = product.discountPercentage && Math.round(product.discountPercentage) > 0;
  const discountedPrice = hasDiscount
    ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
    : null;

  return (
    <Box className="fade-in">
      {/* Back Button */}
      <Button
        id="back-to-products-button"
        startIcon={<ArrowBack />}
        onClick={() => router.push("/dashboard/products")}
        sx={{ mb: 3 }}
        variant="text"
      >
        Back to Products
      </Button>

      <Grid container spacing={4}>
        {/* Left: Image Carousel */}
        <Grid size={{ xs: 12, md: 6 }}>
          <ImageCarousel images={product.images} title={product.title} />
        </Grid>

        {/* Right: Product Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          {/* Category & Brand */}
          <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap", alignItems: "center" }}>
            <Chip
              label={product.category}
              sx={{
                bgcolor: "rgba(99,102,241,0.1)",
                color: "primary.main",
                textTransform: "capitalize",
              }}
            />
            {product.brand && (
              <Chip 
                label={product.brand} 
                sx={{ bgcolor: "rgba(15,23,42,0.05)", color: "text.primary" }} 
              />
            )}
            {product.availabilityStatus && (
              <Chip
                label={product.availabilityStatus}
                sx={{
                  bgcolor:
                    product.availabilityStatus === "In Stock"
                      ? "rgba(16,185,129,0.15)"
                      : product.availabilityStatus === "Low Stock"
                      ? "rgba(245,158,11,0.15)"
                      : "rgba(239,68,68,0.15)",
                  color:
                    product.availabilityStatus === "In Stock"
                      ? "#10b981"
                      : product.availabilityStatus === "Low Stock"
                      ? "#f59e0b"
                      : "#ef4444",
                  fontWeight: 600,
                }}
              />
            )}
          </Box>

          {/* Title */}
          <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
            {product.title}
          </Typography>

          {/* Rating */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Rating
              value={product.rating || 0}
              precision={0.1}
              readOnly
              sx={{ "& .MuiRating-iconFilled": { color: "#f59e0b" } }}
            />
            <Typography variant="body2" color="text.secondary">
              {product.rating?.toFixed(1)} / 5
            </Typography>
          </Box>

          {/* Price */}
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 2, mb: 3 }}>
            {discountedPrice ? (
              <>
                <Typography
                  variant="h3"
                  fontWeight={800}
                  sx={{ color: "primary.light" }}
                >
                  ${discountedPrice}
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    textDecoration: "line-through",
                    color: "text.secondary",
                  }}
                >
                  ${product.price?.toFixed(2)}
                </Typography>
                <Chip
                  label={`Save ${product.discountPercentage?.toFixed(0)}%`}
                  sx={{
                    bgcolor: "rgba(16,185,129,0.15)",
                    color: "#10b981",
                    fontWeight: 600,
                  }}
                />
              </>
            ) : (
              <Typography
                variant="h3"
                fontWeight={800}
                sx={{ color: "primary.light" }}
              >
                ${product.price?.toFixed(2)}
              </Typography>
            )}
          </Box>

          {/* Description */}
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
            {product.description || "No description available."}
          </Typography>

          <Divider sx={{ my: 2 }} />

          {/* Specs Grid */}
          <Grid container spacing={2}>
            <Grid size={{ xs: 6 }}>
              <SpecItem
                icon={<Inventory />}
                label="Stock"
                value={`${product.stock ?? "—"} units`}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <SpecItem
                icon={<LocalShipping />}
                label="Shipping"
                value={product.shippingInformation || "—"}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <SpecItem
                icon={<Shield />}
                label="Warranty"
                value={product.warrantyInformation || "—"}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <SpecItem
                icon={<Assignment />}
                label="Return Policy"
                value={product.returnPolicy || "—"}
              />
            </Grid>
          </Grid>

          {/* Dimensions & Weight */}
          {product.dimensions && (
            <Box sx={{ mt: 2 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textTransform: "uppercase", letterSpacing: "0.05em" }}
              >
                Dimensions
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {product.dimensions.width}W × {product.dimensions.height}H ×{" "}
                {product.dimensions.depth}D &nbsp;|&nbsp; Weight:{" "}
                {product.weight ?? "—"} oz
              </Typography>
            </Box>
          )}

          {product.sku && (
            <Box sx={{ mt: 1 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textTransform: "uppercase", letterSpacing: "0.05em" }}
              >
                SKU
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {product.sku}
              </Typography>
            </Box>
          )}
        </Grid>
      </Grid>

      {/* Reviews Section */}
      {product.reviews && product.reviews.length > 0 && (
        <Box sx={{ mt: 5 }}>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
            Customer Reviews ({product.reviews.length})
          </Typography>
          <Grid container spacing={2}>
            {product.reviews.map((review, index) => (
              <Grid size={{ xs: 12, md: 4 }} key={index}>
                <Card
                  sx={{
                    height: "100%",
                    background: "rgba(30,41,59,0.5)",
                  }}
                >
                  <CardContent sx={{ p: 2.5 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mb: 1.5,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: "primary.dark",
                          fontSize: "0.85rem",
                        }}
                      >
                        {review.reviewerName?.charAt(0) || "?"}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {review.reviewerName || "Anonymous"}
                        </Typography>
                        <Rating
                          value={review.rating}
                          size="small"
                          readOnly
                          sx={{
                            "& .MuiRating-iconFilled": { color: "#f59e0b" },
                          }}
                        />
                      </Box>
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontStyle: "italic" }}
                    >
                      &ldquo;{review.comment}&rdquo;
                    </Typography>
                    {review.date && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mt: 1, display: "block" }}
                      >
                        {new Date(review.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
}

/**
 * Reusable spec item for product specs
 */
function SpecItem({ icon, label, value }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Box sx={{ color: "text.secondary" }}>{icon}</Box>
      <Box>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", lineHeight: 1 }}
        >
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={500}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}
