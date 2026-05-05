import { create } from "zustand";
import {
  fetchUsers as apiFetchUsers,
  searchUsers as apiSearchUsers,
  fetchUserById as apiFetchUserById,
} from "@/lib/api";

/**
 * CACHING STRATEGY:
 *
 * Why caching is useful:
 * - Prevents redundant API calls when navigating back and forth between pages
 * - Provides instant UI feedback for previously viewed data
 * - Reduces load on the DummyJSON API (rate limiting protection)
 *
 * Implementation:
 * - Cache key = stringified params (limit, skip, query)
 * - Each cached entry stores { data, timestamp }
 * - Cache TTL = 5 minutes (300,000ms) — data is refetched after expiry
 * - Cache is in-memory (Zustand state) — clears on page refresh
 * - Individual user detail pages are also cached by ID
 */

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Check if a cache entry is still valid
 */
function isCacheValid(cacheEntry) {
  if (!cacheEntry) return false;
  return Date.now() - cacheEntry.timestamp < CACHE_TTL;
}

/**
 * Generate a cache key from parameters
 */
function getCacheKey(params) {
  return JSON.stringify(params);
}

const useUsersStore = create((set, get) => ({
  // State
  users: [],
  total: 0,
  skip: 0,
  limit: 10,
  searchQuery: "",
  selectedUser: null,
  loading: false,
  error: null,

  // Cache
  cache: {},

  // ============================================================
  // Actions
  // ============================================================

  /**
   * Fetch paginated users list
   * Uses cache if available and not expired
   */
  fetchUsers: async (limit = 10, skip = 0) => {
    const cacheKey = getCacheKey({ type: "list", limit, skip });
    const { cache } = get();

    // Check cache first
    if (isCacheValid(cache[cacheKey])) {
      const cached = cache[cacheKey].data;
      set({
        users: cached.users,
        total: cached.total,
        skip: cached.skip,
        limit: cached.limit,
        error: null,
      });
      return;
    }

    set({ loading: true, error: null });

    try {
      const data = await apiFetchUsers(limit, skip);
      set((state) => ({
        users: data.users,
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
        error: error.message || "Failed to fetch users",
      });
    }
  },

  /**
   * Search users by query with pagination
   * Uses cache if available
   */
  searchUsers: async (query, limit = 10, skip = 0) => {
    // If query is empty, fallback to regular fetch
    if (!query || !query.trim()) {
      set({ searchQuery: "" });
      return get().fetchUsers(limit, skip);
    }

    const cacheKey = getCacheKey({ type: "search", query, limit, skip });
    const { cache } = get();

    // Check cache first
    if (isCacheValid(cache[cacheKey])) {
      const cached = cache[cacheKey].data;
      set({
        users: cached.users,
        total: cached.total,
        skip: cached.skip,
        searchQuery: query,
        error: null,
      });
      return;
    }

    set({ loading: true, error: null, searchQuery: query });

    try {
      const data = await apiSearchUsers(query, limit, skip);
      set((state) => ({
        users: data.users,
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
        error: error.message || "Failed to search users",
      });
    }
  },

  /**
   * Fetch a single user by ID
   * Uses cache if available
   */
  fetchUserById: async (id) => {
    const cacheKey = getCacheKey({ type: "single", id });
    const { cache } = get();

    // Check cache first
    if (isCacheValid(cache[cacheKey])) {
      set({ selectedUser: cache[cacheKey].data, error: null });
      return;
    }

    set({ loading: true, error: null, selectedUser: null });

    try {
      const data = await apiFetchUserById(id);
      set((state) => ({
        selectedUser: data,
        loading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Failed to fetch user details",
        selectedUser: null,
      });
    }
  },

  /**
   * Update pagination (page number)
   */
  setPage: (page) => {
    const { limit, searchQuery } = get();
    const skip = page * limit;
    if (searchQuery) {
      get().searchUsers(searchQuery, limit, skip);
    } else {
      get().fetchUsers(limit, skip);
    }
  },

  /**
   * Reset store state (useful for cleanup on unmount)
   */
  reset: () => {
    set({
      users: [],
      total: 0,
      skip: 0,
      searchQuery: "",
      selectedUser: null,
      loading: false,
      error: null,
    });
  },

  /**
   * Clear the cache manually (useful for force-refresh)
   */
  clearCache: () => {
    set({ cache: {} });
  },
}));

export default useUsersStore;
