# 🍔 ChatoraAF — Campus Food Delivery (React)

ChatoraAF is a food-delivery and diet-management platform for students of **Chitkara University, Patiala**,
built with **React 18, Vite, React Router, Redux Toolkit and the Context API**.

> Front End Engineering-II (25CSE0203) · BECSE (AIML) · Project-Based Evaluation

## ✨ Features

| Feature | What it does |
|---|---|
| 🍽️ **18 restaurants / 174 dishes** | One data file drives menus, budget finder, group orders and the chatbot |
| 🔎 **Search, filter, sort** | Debounced restaurant search, cuisine filter, sort by rating / delivery time / name |
| 🌤️ **Live weather + food idea** | Third-party REST API (Open-Meteo) with loading, error and retry states |
| 🛒 **Smart cart** | Quantity counters, sticky cart bar, 5 % tax, promo `CHATORA50` (first order, per account) |
| 👥 **Group ordering** | Create/join a room, shared cart, equal split, **live sync between browser tabs** |
| 🍱 **Tiffin subscriptions** | 3 plans × 3 durations × 3 meal options, active-plan tracker, cancel flow |
| 🥗 **Diet plans + BMI** | BMI calculator auto-selects a plan |
| 💸 **Budget finder** | Dishes under a budget, sortable, revealed 12 at a time (infinite scroll + *Load more*) |
| ⭐ **Reviews & ratings (CRUD)** | Post / edit / delete reviews, owner-only rules, search + filter + sort, async loading and error states |
| 🤖 **ChatoraBot** | Gemini chatbot with offline fallback; key can stay on the server (Vercel function) |
| 👤 **Auth + profile** | Register / login, protected routes, editable profile, per-account order history |

## 🧰 Tech stack

React 18 · Vite 5 · React Router 6 (lazy, nested, protected routes) · Redux Toolkit (slices, selectors, `createAsyncThunk`) ·
Context API · Vitest + Testing Library (60 tests) · ESLint (react-hooks rules) · plain CSS · Font Awesome · Google Fonts

## 🚀 Run in VS Code

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 60 tests
npm run lint       # ESLint
npm run build      # production build in /dist
npm run preview    # serve the production build
```
Demo login: **“Use demo account”** on the login page (`yashika@example.com` / `demo123`) or register a new account.

## ▲ Deploy on Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com → **Add New → Project** → import the repo. Vercel detects **Vite** automatically
   (`vercel.json` already sets the build command, output folder, SPA rewrites and cache headers).
3. *(Optional)* enable the AI chatbot safely: in **Project → Settings → Environment Variables** add
   `GEMINI_API_KEY` (server-side, no `VITE_` prefix) and `VITE_USE_GEMINI_PROXY=true`, then redeploy.
   The browser then calls `/api/chat` (`api/chat.js`) and the key is never exposed.
4. Click **Deploy**. Deep links such as `/restaurants/blue-tokai` work because of the rewrite in `vercel.json`.

Netlify also works (`public/_redirects`). For GitHub Pages build with `VITE_BASE=/repo-name/ npm run build`.

## 📁 Folder structure

```
api/chat.js              Vercel serverless function (Gemini proxy)
src/
├── main.jsx             entry: providers, router, error boundary
├── App.jsx              route table, lazy-loaded pages (code splitting)
├── components/          Navbar, Layout, CartBar, MenuCard, MenuTabs, Chatbot, FormField,
│                        StarRating, WeatherStrip, RouteFallback, ErrorBoundary …
├── pages/               Welcome, Login, Register, Home, Restaurants, RestaurantMenu, Cart, Budget,
│                        DietPlan, GroupOrder, Tiffin, Reviews, Profile, NotFound
├── store/               Redux Toolkit: cart, group, tiffin, orders, reviews slices + persistence
├── context/             Auth, Location, Budget, Toast
├── hooks/               useLocalStorage, useReveal, useDocumentTitle, useDebounce, useAsync, useInfiniteList
├── data/                restaurants (single source of truth), foodDatabase, dietPlans, tiffinPlans
├── utils/               httpClient (retry/timeout), reviewsApi (mock REST), weather, listTools, gemini …
├── styles/              theme.css, themed.css, app.css, extras.css, pages/*.css
└── __tests__/           logic.test.js, app.test.jsx, extras.test.jsx
```

## 🧠 State architecture

| State | Where | Why |
|---|---|---|
| Cart, group rooms, tiffin, orders, reviews | **Redux Toolkit** | Shared by many pages, persisted, synced across tabs |
| User, location, budget limit, toasts | **Context API** | App-wide, rarely changing |
| Forms, modals, tabs, filters, chat messages | **`useState`** | Local to one component |
| Scroll reveal, auto-scroll, IntersectionObserver | **`useRef` + `useEffect`** | Direct DOM work |

## ⚡ Performance & quality

- **Code splitting:** every page is a separate chunk (`React.lazy` + `Suspense`); vendor chunks are cached.
  The entry bundle dropped from ~300 kB to ~60 kB (about 21 kB gzipped).
- `React.memo` (`MenuCard`), `useMemo` (filters, totals), debounced search, paged lists.
- Accessibility: skip link, labelled controls with linked error text, `role`/`aria-*`, visible focus, reduced-motion support.
- Resilience: error boundary, safe storage wrappers, API client with timeout + retry + abort.

## 🔧 Fixes and improvements in this version

- Orders, promo eligibility and tiffin subscriptions are now **per account** (before, every user saw everyone's orders).
- `gemini.js` no longer ships the key when the proxy is used; request validation + size limits on the server.
- ESLint added; fixed a hooks-rule violation and an unused variable.
- `vercel.json`, `.env.example`, `.gitignore`, `.nvmrc` added; README paths corrected.

## ⚠️ Known limitations (explain these in the viva)

- Auth is a **front-end demo**: accounts live in localStorage and passwords are **not hashed**. A real app needs a backend (hashed passwords + JWT).
- Reviews use a **mock REST API** backed by localStorage (with simulated latency). `utils/reviewsApi.js` is the only file to replace when a real backend exists.
- Group "multiplayer" works between tabs of the same browser only.

---
Built with ❤️ for Chitkara University students.
