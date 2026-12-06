# Viva & Presentation Guide — ChatoraAF (React)

## 1. CHO 25CSE0203 → where to show it

| CHO topic (lectures) | Show this in the project |
|---|---|
| HTML5, semantic tags, accessibility (1-6) | `nav`, `header`, `main`, `section`, `form`, labelled inputs, skip link, `aria-*`, `FormField` error linking |
| CSS3, Flexbox, Grid, responsive (1-6) | `styles/` — tokens in `theme.css`, per-page CSS, mobile nav, grids in `reviews.css` / `diet.css` |
| ES6+, modules, Promises, async/await, fetch (13-18) | `utils/httpClient.js` (async/await, AbortController, retries), ES modules everywhere |
| DOM, events, browser storage, JSON (13-18) | `useReveal` (IntersectionObserver), `useInfiniteList`, localStorage wrappers in `utils/storage.js` |
| React basics, props, state, lists (25-30) | `MenuCard`, `MenuTabs`, `StarRating`, lists in `Reviews` |
| Hooks, custom hooks, memo (31-36) | `useState/useEffect/useRef/useMemo`, custom: `useDebounce`, `useAsync`, `useInfiniteList`, `useLocalStorage` |
| React Router: nested, dynamic, protected, 404 (37-42) | `App.jsx`, `ProtectedRoute`, `/restaurants/:restaurantId`, `NotFound` |
| Context API, Redux Toolkit, async state (49-54) | 4 contexts; 5 slices; `reviewsSlice` uses `createAsyncThunk` with loading/error status |
| Forms, validation, reusable inputs (55-60) | `Register`, `Reviews` form, `validateReview`, reusable `FormField` |
| Modal, tabs, toasts, search/filter/sort (61-66) | Tiffin modal, menu tabs, `ToastContext`, restaurants/reviews/budget toolbars |
| REST APIs, loading/retry/errors, pagination, debounce, CRUD (67-72) | `WeatherStrip` (Open-Meteo API), reviews CRUD (POST/PUT/DELETE), "Load more" + infinite scroll, 300 ms debounce |
| Testing, performance (73-78) | 60 Vitest + Testing Library tests; `React.lazy` code splitting, `memo`, `useMemo` |
| Build, env vars, Vercel (79-84) | `.env.example`, `vercel.json`, `api/chat.js`, `npm run build` |

## 2. 5-minute presentation outline

1. **Problem (30 s)** — students waste time choosing food, splitting bills and tracking diets.
2. **Demo (2 min)** — demo login → Restaurants (search, cuisine, sort, weather idea) → add dishes → cart bar → promo → checkout → Profile. Then Budget (sort + load more), BMI → diet plan, Tiffin, **Reviews (add / edit / delete)**.
3. **Wow feature (45 s)** — Group order with **two tabs open**: join the room, add food, watch the split update live.
4. **Tech (1 min)** — React + Router (lazy routes), Redux Toolkit vs Context, async thunks, API client with retry.
5. **Quality (30 s)** — 60 tests, ESLint, code splitting, accessibility, Vercel deploy.
6. **Close (15 s)** — future scope: real backend, payments, live tracking.

## 3. Likely viva questions

- **Why Redux for the cart but Context for auth?** Cart changes often and is read by many components (selectors avoid needless re-renders); auth rarely changes.
- **What is a slice / reducer / selector / thunk?** A slice bundles state, reducers and actions; Immer allows "mutating" syntax safely; `createSelector` memoises derived data; `createAsyncThunk` dispatches pending / fulfilled / rejected actions for async work.
- **How is loading and error state handled?** `reviews.status` is `idle | loading | succeeded | failed`; the UI shows a loader, an error message and a retry button. `useAsync` does the same for the weather call.
- **What does `fetchJSON` do?** Adds a timeout, retries network errors / 5xx / 429 with exponential backoff, never retries 4xx, and stops at once when the `AbortSignal` fires.
- **Why debounce the search?** To avoid filtering and URL updates on every keystroke; the value is applied 300 ms after typing stops.
- **How does code splitting work?** `React.lazy(() => import('./pages/X'))` makes each page its own chunk, and `Suspense` shows a fallback while it downloads.
- **How does the group order sync between tabs?** State is saved to `localStorage`; the browser fires a `storage` event in the *other* tabs and we dispatch `roomsSynced`.
- **Why are cart lines keyed by dish id, not name?** Two restaurants sell "Cold Coffee".
- **Why `key` on `MenuContent`?** It resets the active tab when switching restaurants.
- **How is the chatbot safe?** AI text is rendered as React elements (no `innerHTML`); the API key can stay on the server (`api/chat.js`); there is an offline fallback.
- **Can a user edit someone else's review?** No: the API checks the owner and returns 403; the UI also hides the buttons.
- **What are the limitations?** Passwords are not hashed (demo auth) and data lives in localStorage. With a backend: hashed passwords + JWT, a database, payments, WebSockets for group rooms.

## 4. Suggested commit plan (3–4 members)

```
chore: scaffold Vite + React project
feat(data): add restaurants, dishes, diet and tiffin data
feat(store): add cart slice with selectors and tests
feat(ui): navbar, cart bar and menu card components
feat(pages): restaurant list and dynamic menu page
feat(auth): login, register and protected routes (Context API)
feat(group): group ordering with cross-tab sync
feat(tiffin): subscription modal and active plans
feat(diet): BMI calculator and diet plans
feat(budget): budget finder with over-budget warning
feat(chatbot): Gemini chatbot with offline fallback
feat(search): debounced search, cuisine filter and sorting
feat(api): http client with retry, weather strip
feat(reviews): CRUD reviews with async thunks
perf: lazy-loaded routes and vendor chunks
chore(deploy): vercel.json, env example, serverless chat proxy
test: reducer, hook, API and page-flow tests
docs: README and viva guide
```
Each member should author commits for the parts they present.
