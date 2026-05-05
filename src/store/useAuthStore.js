import { create } from "zustand";

/**
 * Auth Zustand Store
 *
 * WHY ZUSTAND?
 * - Minimal boilerplate compared to Redux (no action types, reducers, dispatch)
 * - Built-in support for async actions without middleware (no redux-thunk needed)
 * - Tiny bundle size (~1KB) — perfect for small-to-medium apps
 * - Simple API: create a store, use it as a hook — done
 * - Works seamlessly with Next.js App Router and React Server Components
 *
 * This store supplements NextAuth's session by providing client-side
 * auth state that can be accessed synchronously without the overhead
 * of useSession()'s loading states in deeply nested components.
 */
const useAuthStore = create((set, get) => ({
  // State
  user: null,
  accessToken: null,
  isInitialized: false,

  // Actions
  /**
   * Set auth state after successful login
   * Also persists token to localStorage for rehydration
   */
  setAuth: (user, accessToken) => {
    try {
      if (typeof window !== "undefined" && accessToken) {
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("user", JSON.stringify(user));
      }
    } catch (e) {
      // localStorage might be unavailable (private browsing, quota exceeded)
      console.warn("[AuthStore] Failed to persist auth to localStorage:", e.message);
    }
    set({ user, accessToken, isInitialized: true });
  },

  /**
   * Clear auth state on logout
   */
  clearAuth: () => {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      }
    } catch (e) {
      console.warn("[AuthStore] Failed to clear localStorage:", e.message);
    }
    set({ user: null, accessToken: null, isInitialized: true });
  },

  /**
   * Rehydrate auth state from localStorage on app mount
   * This allows the auth state to survive page refreshes
   */
  hydrateFromStorage: () => {
    try {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("accessToken");
        const userStr = localStorage.getItem("user");
        if (token && userStr) {
          const user = JSON.parse(userStr);
          set({ user, accessToken: token, isInitialized: true });
          return;
        }
      }
    } catch (e) {
      console.warn("[AuthStore] Failed to hydrate from localStorage:", e.message);
    }
    set({ isInitialized: true });
  },
}));

export default useAuthStore;
