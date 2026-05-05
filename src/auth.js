import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

/**
 * NextAuth v5 Configuration
 * Uses DummyJSON's auth API as the credentials backend.
 *
 * Flow:
 * 1. User submits username/password on login page
 * 2. `authorize()` calls DummyJSON POST /auth/login
 * 3. On success, user object + tokens are stored in JWT
 * 4. Session callback exposes user data to client components
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          // Validate that credentials are provided
          if (!credentials?.username || !credentials?.password) {
            throw new Error("Username and password are required");
          }

          const res = await fetch("https://dummyjson.com/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: credentials.username,
              password: credentials.password,
              expiresInMins: 60,
            }),
          });

          const user = await res.json();

          // DummyJSON returns a message field on error
          if (!res.ok || user.message) {
            throw new Error(user.message || "Invalid credentials");
          }

          // Return user object — this gets passed to the JWT callback
          return {
            id: String(user.id),
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            image: user.image,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            gender: user.gender,
            accessToken: user.accessToken,
            refreshToken: user.refreshToken,
          };
        } catch (error) {
          // Log server-side for debugging, throw for client-side error display
          console.error("[NextAuth] Authorization error:", error.message);
          throw new Error(error.message || "Authentication failed");
        }
      },
    }),
  ],
  callbacks: {
    /**
     * JWT Callback — store additional user data + tokens in the JWT
     * Runs on sign-in, session access, and token refresh
     */
    async jwt({ token, user }) {
      // On initial sign-in, user object is available
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.gender = user.gender;
        token.image = user.image;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
      }
      return token;
    },
    /**
     * Session Callback — expose JWT data to client via useSession()
     */
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        session.user.gender = token.gender;
        session.user.image = token.image;
        session.accessToken = token.accessToken;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login", // Custom login page
  },
  session: {
    strategy: "jwt", // Required for Credentials provider
    maxAge: 60 * 60, // 1 hour (matches DummyJSON token expiry)
  },
  // Suppress detailed errors in production
  debug: process.env.NODE_ENV === "development",
});
