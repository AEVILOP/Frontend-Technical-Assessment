import { create } from "zustand";
import {
  fetchProducts as apiFetchProducts,
  searchProducts as apiSearchProducts,
  fetchProductsByCategory as apiFetchProductsByCategory,
  fetchProductById as apiFetchProductById,
  fetchCategories as apiFetchCategories,
} from "@/lib/api";

/**
 * CACHING STRATEGY:
 *
 * Why caching is useful:
 * - Product lists and categories rarely change, making them ideal for caching
 * - Prevents repeated API calls when switching between list and detail views
 * - Category list is cached indefinitely (until page refresh) since it's static
 * - Product lists use a 5-minute TTL cache keyed by (type, limit, skip, query, category)
 *
 * What caching strategy is implemented:
 * - In-memory cache stored in Zustand state (Map of cacheKey → { data, timestamp })
 * - TTL-based invalidation: entries older than 5 minutes are refetched
 * - Cache keys are stringified parameter objects for uniqueness
 * - Category list uses a separate cache flag to avoid refetching
 */

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function isCacheValid(cacheEntry) {
  if (!cacheEntry) return false;
  return Date.now() - cacheEntry.timestamp < CACHE_TTL;
}

function getCacheKey(params) {
  return JSON.stringify(params);
}

const useProductsStore = create((set, get) => ({
  // State
  products: [],
  total: 0,
  skip: 0,
  limit: 10,
  searchQuery: "",
  selectedCategory: "",
  selectedProduct: null,
  categories: [],
  categoriesLoaded: false,
  loading: false,
  error: null,

  // Cache
  cache: {},

  // ============================================================
  // Actions
  // ============================================================

  /**
   * Fetch paginated products list
   */
  fetchProducts: async (limit = 10, skip = 0) => {
    const cacheKey = getCacheKey({ type: "list", limit, skip });
    const { cache } = get();

    if (isCacheValid(cache[cacheKey])) {
      const cached = cache[cacheKey].data;
      set({
        products: cached.products,
        total: cached.total,
        skip: cached.skip,
        limit: cached.limit,
        error: null,
      });
      return;
    }

    set({ loading: true, error: null });

    try {
      const data = await apiFetchProducts(limit, skip);
      set((state) => ({
        products: data.products,
        total: data.total,
        skip: data.skip,
        limit: data.limit,
        loading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Failed to fetch products",
      });
    }
  },

  /**
   * Search products by query with pagination
   */
  searchProducts: async (query, limit = 10, skip = 0) => {
    if (!query || !query.trim()) {
      set({ searchQuery: "" });
      return get().fetchProducts(limit, skip);
    }

    const cacheKey = getCacheKey({ type: "search", query, limit, skip });
    const { cache } = get();

    if (isCacheValid(cache[cacheKey])) {
      const cached = cache[cacheKey].data;
      set({
        products: cached.products,
        total: cached.total,
        skip: cached.skip,
        searchQuery: query,
        error: null,
      });
      return;
    }

    set({ loading: true, error: null, searchQuery: query });

    try {
      const data = await apiSearchProducts(query, limit, skip);
      set((state) => ({
        products: data.products,
        total: data.total,
        skip: data.skip,
        loading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Failed to search products",
      });
    }
  },

  /**
   * Fetch products by category with pagination
   */
  fetchProductsByCategory: async (category, limit = 10, skip = 0) => {
    if (!category) {
      set({ selectedCategory: "" });
      return get().fetchProducts(limit, skip);
    }

    const cacheKey = getCacheKey({ type: "category", category, limit, skip });
    const { cache } = get();

    if (isCacheValid(cache[cacheKey])) {
      const cached = cache[cacheKey].data;
      set({
        products: cached.products,
        total: cached.total,
        skip: cached.skip,
        selectedCategory: category,
        error: null,
      });
      return;
    }

    set({ loading: true, error: null, selectedCategory: category });

    try {
      const data = await apiFetchProductsByCategory(category, limit, skip);
      set((state) => ({
        products: data.products,
        total: data.total,
        skip: data.skip,
        loading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Failed to fetch products by category",
      });
    }
  },

  /**
   * Fetch a single product by ID
   */
  fetchProductById: async (id) => {
    const cacheKey = getCacheKey({ type: "single", id });
    const { cache } = get();

    if (isCacheValid(cache[cacheKey])) {
      set({ selectedProduct: cache[cacheKey].data, error: null });
      return;
    }

    set({ loading: true, error: null, selectedProduct: null });

    try {
      const data = await apiFetchProductById(id);
      set((state) => ({
        selectedProduct: data,
        loading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Failed to fetch product details",
        selectedProduct: null,
      });
    }
  },

  /**
   * Fetch all product categories
   * Categories are cached indefinitely (until page refresh) since they rarely change
   */
  fetchCategories: async () => {
    const { categoriesLoaded } = get();
    if (categoriesLoaded) return;

    try {
      const data = await apiFetchCategories();
      set({ categories: data, categoriesLoaded: true });
    } catch (error) {
      console.error("[ProductsStore] Failed to fetch categories:", error.message);
      // Don't set error state — categories failing shouldn't block the page
    }
  },

  /**
   * Update pagination
   */
  setPage: (page) => {
    const { limit, searchQuery, selectedCategory } = get();
    const skip = page * limit;

    if (searchQuery) {
      get().searchProducts(searchQuery, limit, skip);
    } else if (selectedCategory) {
      get().fetchProductsByCategory(selectedCategory, limit, skip);
    } else {
      get().fetchProducts(limit, skip);
    }
  },

  /**
   * Set category filter — resets pagination to page 0
   */
  setCategory: (category) => {
    set({ searchQuery: "", skip: 0 });
    if (category) {
      get().fetchProductsByCategory(category, get().limit, 0);
    } else {
      get().fetchProducts(get().limit, 0);
    }
  },

  /**
   * Set search query — resets category filter and pagination
   */
  setSearch: (query) => {
    set({ selectedCategory: "", skip: 0 });
    get().searchProducts(query, get().limit, 0);
  },

  /**
   * Reset store
   */
  reset: () => {
    set({
      products: [],
      total: 0,
      skip: 0,
      searchQuery: "",
      selectedCategory: "",
      selectedProduct: null,
      loading: false,
      error: null,
    });
  },

  clearCache: () => {
    set({ cache: {}, categoriesLoaded: false });
  },
}));

export default useProductsStore;
