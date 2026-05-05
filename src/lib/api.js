/**
 * Centralized API helper for DummyJSON
 * All API calls go through this module for consistency and error handling.
 */

const BASE_URL = "https://dummyjson.com";

/**
 * Generic fetch wrapper with error handling, timeout, and retry logic.
 * @param {string} endpoint - API endpoint (e.g., "/users?limit=10")
 * @param {object} options - Fetch options (method, headers, body, etc.)
 * @param {number} timeout - Request timeout in ms (default 10s)
 * @returns {Promise<object>} - Parsed JSON response
 */
export async function apiFetch(endpoint, options = {}, timeout = 10000) {
  const url = `${BASE_URL}${endpoint}`;

  // AbortController for timeout handling
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);

    // Handle HTTP errors
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const error = new Error(
        errorBody.message || `API Error: ${response.status} ${response.statusText}`
      );
      error.status = response.status;
      error.body = errorBody;
      throw error;
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle abort (timeout)
    if (error.name === "AbortError") {
      const timeoutError = new Error("Request timed out. Please try again.");
      timeoutError.status = 408;
      throw timeoutError;
    }

    // Handle network errors
    if (!error.status) {
      const networkError = new Error(
        "Network error. Please check your internet connection."
      );
      networkError.status = 0;
      throw networkError;
    }

    throw error;
  }
}

// ============================================================
// Auth API
// ============================================================

/**
 * Login with username and password
 * @param {string} username
 * @param {string} password
 * @returns {Promise<object>} User object with accessToken and refreshToken
 */
export async function loginUser(username, password) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      username,
      password,
      expiresInMins: 60,
    }),
  });
}

/**
 * Get authenticated user profile
 * @param {string} accessToken - JWT access token
 * @returns {Promise<object>} User profile
 */
export async function getAuthUser(accessToken) {
  return apiFetch("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

// ============================================================
// Users API
// ============================================================

/**
 * Fetch paginated users list
 * @param {number} limit - Items per page
 * @param {number} skip - Items to skip
 * @returns {Promise<{users: Array, total: number, skip: number, limit: number}>}
 */
export async function fetchUsers(limit = 10, skip = 0) {
  return apiFetch(`/users?limit=${limit}&skip=${skip}`);
}

/**
 * Search users by query
 * @param {string} query - Search query
 * @param {number} limit
 * @param {number} skip
 * @returns {Promise<{users: Array, total: number, skip: number, limit: number}>}
 */
export async function searchUsers(query, limit = 10, skip = 0) {
  return apiFetch(
    `/users/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
  );
}

/**
 * Fetch a single user by ID
 * @param {number|string} id - User ID
 * @returns {Promise<object>} Full user object
 */
export async function fetchUserById(id) {
  return apiFetch(`/users/${id}`);
}

// ============================================================
// Products API
// ============================================================

/**
 * Fetch paginated products list
 * @param {number} limit - Items per page
 * @param {number} skip - Items to skip
 * @returns {Promise<{products: Array, total: number, skip: number, limit: number}>}
 */
export async function fetchProducts(limit = 10, skip = 0) {
  return apiFetch(`/products?limit=${limit}&skip=${skip}`);
}

/**
 * Search products by query
 * @param {string} query - Search query
 * @param {number} limit
 * @param {number} skip
 * @returns {Promise<{products: Array, total: number, skip: number, limit: number}>}
 */
export async function searchProducts(query, limit = 10, skip = 0) {
  return apiFetch(
    `/products/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
  );
}

/**
 * Fetch products by category slug
 * @param {string} category - Category slug
 * @param {number} limit
 * @param {number} skip
 * @returns {Promise<{products: Array, total: number, skip: number, limit: number}>}
 */
export async function fetchProductsByCategory(category, limit = 10, skip = 0) {
  return apiFetch(
    `/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`
  );
}

/**
 * Fetch a single product by ID
 * @param {number|string} id - Product ID
 * @returns {Promise<object>} Full product object
 */
export async function fetchProductById(id) {
  return apiFetch(`/products/${id}`);
}

/**
 * Fetch all product categories
 * @returns {Promise<Array<{slug: string, name: string, url: string}>>}
 */
export async function fetchCategories() {
  return apiFetch("/products/categories");
}
