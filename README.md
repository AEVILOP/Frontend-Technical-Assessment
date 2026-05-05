# Admin Dashboard — Next.js + MUI + Zustand + NextAuth

A modern, responsive admin dashboard built with **Next.js 14**, **Material-UI (MUI)**, **Zustand** for state management, and **NextAuth.js** for authentication. All data is powered by the [DummyJSON API](https://dummyjson.com/).

---

## 🚀 Features

### Authentication
- **NextAuth.js (v5)** with Credentials Provider
- Authenticates against DummyJSON's `POST /auth/login` API
- JWT-based session management
- Route protection via Next.js middleware
- Token persistence in Zustand + localStorage

### Users Module
- Paginated users table (API-side `limit` & `skip`)
- Debounced search (300ms)
- Detailed user profile view (personal info, address, company, bank)
- Clickable rows → navigate to detail page

### Products Module
- Responsive product card grid layout
- Search + Category filter dropdown
- API-side pagination with MUI `Pagination` component
- Product detail page with image carousel, specs, reviews
- Memoized `ProductCard` component for performance

### State Management (Zustand)
- **3 stores**: Auth, Users, Products
- Async API actions inside stores (no middleware needed)
- 5-minute TTL client-side caching to avoid redundant API calls
- localStorage persistence for auth state

### UI/UX
- **Light mode** with clean slate/indigo/cyan palette
- **Inter** font via Google Fonts
- Glassmorphism effects on login and navbar
- Smooth animations (fade-in, slide-in)
- Custom scrollbar styling
- Responsive layouts for all screen sizes
- Loading skeletons for every data-fetching state
- Error states with retry actions

### Performance
- `React.memo` on ProductCard and Sidebar components
- `useCallback` / `useMemo` for event handlers and derived values
- API-side pagination (never loads full lists)
- Debounced search inputs
- Client-side caching in Zustand stores

---

## 📋 Why Zustand?

> Zustand was chosen over Redux for this project because:
> 
> 1. **Minimal Boilerplate**: No action types, reducers, or dispatch. Just create a store and use it as a hook.
> 2. **Built-in Async Support**: Async actions work natively — no need for `redux-thunk` or `redux-saga`.
> 3. **Tiny Bundle Size**: ~1KB gzipped, compared to Redux + Redux Toolkit (~12KB+).
> 4. **Simpler Mental Model**: Perfect for small-to-medium apps where Redux's ceremony is overkill.
> 5. **No Provider Wrapping**: Zustand stores work without context providers (though we use one for MUI/NextAuth).
> 6. **Selective Re-renders**: Components only re-render when the specific state they subscribe to changes.

---

## 🛠️ Setup Instructions

### Prerequisites
- **Node.js** >= 18.x
- **npm** >= 9.x

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd admin-dashboard

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Or create .env.local manually with:
# NEXTAUTH_SECRET=super-secret-key-for-admin-dashboard-2024
# NEXTAUTH_URL=http://localhost:3000
# AUTH_SECRET=super-secret-key-for-admin-dashboard-2024

# 4. Run the development server
npm run dev
```

### Environment Variables

| Variable | Description | Default |
|---|---|---|
| `NEXTAUTH_SECRET` | Secret key for JWT encryption | Required |
| `NEXTAUTH_URL` | Base URL of the app | `http://localhost:3000` |
| `AUTH_SECRET` | Auth.js v5 secret (same as NEXTAUTH_SECRET) | Required |

### Demo Credentials
```
Username: emilys
Password: emilyspass
```

---

## 📁 Folder Structure

```
src/
├── app/
│   ├── layout.js              # Root layout (Providers + Inter font)
│   ├── page.js                # Root redirect (→ /dashboard or /login)
│   ├── globals.css            # Global CSS, animations, scrollbar
│   ├── login/page.js          # Login page
│   ├── dashboard/
│   │   ├── layout.js          # Dashboard layout (sidebar + navbar)
│   │   ├── page.js            # Dashboard home (stats overview)
│   │   ├── users/
│   │   │   ├── page.js        # Users list (table + search + pagination)
│   │   │   └── [id]/page.js   # User detail view
│   │   └── products/
│   │       ├── page.js        # Products grid (search + category + pagination)
│   │       └── [id]/page.js   # Product detail (carousel + specs + reviews)
│   └── api/auth/[...nextauth]/route.js  # NextAuth API handler
├── auth.js                    # NextAuth v5 configuration
├── middleware.js               # Route protection middleware
├── components/
│   ├── providers/Providers.js # SessionProvider + ThemeProvider
│   └── layout/
│       ├── Sidebar.js         # Navigation sidebar (responsive)
│       └── Navbar.js          # Top app bar (user info + logout)
├── store/
│   ├── useAuthStore.js        # Auth state + localStorage persistence
│   ├── useUsersStore.js       # Users state + caching + async actions
│   └── useProductsStore.js    # Products state + caching + async actions
├── theme/theme.js             # MUI custom dark theme
└── lib/api.js                 # DummyJSON API helper (fetch wrapper)
```

---

## 🔌 API Endpoints Used

| Feature | Method | Endpoint |
|---|---|---|
| Login | `POST` | `/auth/login` |
| Get Users | `GET` | `/users?limit=10&skip=0` |
| Search Users | `GET` | `/users/search?q=...` |
| Single User | `GET` | `/users/{id}` |
| Get Products | `GET` | `/products?limit=10&skip=0` |
| Search Products | `GET` | `/products/search?q=...` |
| Products by Category | `GET` | `/products/category/{slug}` |
| Single Product | `GET` | `/products/{id}` |
| Get Categories | `GET` | `/products/categories` |

---

## 🧪 Caching Strategy

- **In-memory Zustand cache** with Map structure: `cacheKey → { data, timestamp }`
- **TTL-based invalidation**: Entries expire after 5 minutes
- **Cache keys**: Stringified parameters (type, limit, skip, query, category)
- **Categories**: Cached indefinitely (static data, only fetched once per session)
- **Individual records**: User/product detail views are cached by ID

---

## 📦 Available Scripts

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## 📝 License

MIT
