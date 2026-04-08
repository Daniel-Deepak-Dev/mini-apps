# Mini-Apps Navigation Hub

## Context
The project has interactive TSX components (`fortune-teller.tsx`, `tneb-bill-calculator.tsx`) in `src/components/` with more to come. Currently there's no way to run and navigate between them — `App.tsx` is still the Vite boilerplate. We need a main app page that serves as a dark-themed navigation hub with client-side routing.

## Approach
- Install `react-router-dom` for client-side routing
- Use **HashRouter** (works with static hosting, `vite preview`, no server config needed)
- Create a **manual registry** (`src/registry.ts`) — add one object per component
- Build a **dark modern home page** with a card grid
- Each card links to a component route; each route has a back button
- Components with light themes get a light background wrapper via an optional `theme` field in the registry

## Files to Change

### 1. Install dependency
```
npm install react-router-dom
```

### 2. `src/registry.ts` (NEW)
Central registry with type-safe entries:
- `id` — URL slug (route path)
- `name` — display name
- `description` — one-liner for the card
- `icon` — emoji string
- `theme?` — `"light" | "dark"` (default dark). TNEB calculator needs `"light"` since it uses light fallback colors (`#222` text, `#fff` backgrounds) with no root background
- `component` — `React.lazy(() => import(...))` for code-splitting

Two initial entries: MysticMojo (`fortune-teller.tsx`) and TNEBCalc (`tneb-bill-calculator.tsx`).

### 3. `src/components/HomePage.tsx` (NEW)
Dark-themed card grid page:
- Header with gradient title ("mini-apps") and subtitle
- CSS Grid: `repeat(auto-fill, minmax(280px, 1fr))` — responsive 1-3 columns
- Cards: dark glass-like background, purple glow on hover, `translateY(-2px)` lift
- Each card wrapped in a `<Link>` to `/{app.id}`
- Reads from the registry array

### 4. `src/components/MiniAppLayout.tsx` (NEW)
Wrapper for each component route:
- Accepts `theme` prop — if `"light"`, wraps content in a white-background container with `min-height: 100vh`
- Fixed back button (top-left, `z-index: 1000`, semi-transparent dark bg with backdrop blur)
- `<Suspense>` fallback with loading indicator

### 5. `src/App.tsx` (REPLACE)
Replace Vite boilerplate with router setup:
- `HashRouter` wrapping `Routes`
- `/` → `<HomePage />`
- `/{app.id}` → `<MiniAppLayout theme={app.theme}><app.component /></MiniAppLayout>` for each registry entry

### 6. `src/App.css` (REPLACE)
Replace Vite template styles with:
- `#root` override (remove `width: 1126px`, `border-inline`, `text-align: center` from `index.css`)
- Home page: dark background (`#0a0a0f`), subtle purple radial gradient
- Card grid + card styles with hover glow effects
- Back button styles (fixed position, glass effect)
- Light-theme wrapper class for components like TNEB calculator

### 7. `src/index.css` — NO CHANGES
CSS variables and dark mode support stay as-is. `App.css` overrides `#root` via source order.

### 8. `src/main.tsx` — NO CHANGES
Already renders `<App />` with `StrictMode`.

### 9. Existing components — NO CHANGES
Both are self-contained with inline styles and default exports (compatible with `React.lazy`).

## Adding a Future Component
One entry in `src/registry.ts`:
```ts
{
  id: "my-new-app",
  name: "My New App",
  description: "What it does",
  icon: "🎯",
  component: lazy(() => import("./components/my-new-app")),
},
```
That's it — route, card, and back button are automatic.

## Verification
1. `npm install` — ensure react-router-dom installs
2. `npm run dev` — dev server starts
3. Home page loads at `http://localhost:5173` with two cards
4. Click "Mystic Mojo" → navigates to `/#/mystic-mojo`, fortune teller renders with back button
5. Click "TNEB Bill Calculator" → navigates to `/#/tneb-calculator`, calculator renders on white background with back button
6. Back button returns to home page
7. Browser back/forward works
8. `npm run build` succeeds with no TypeScript errors
