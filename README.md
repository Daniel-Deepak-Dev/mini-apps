# mini-apps

A collection of interactive tools and experiments built with React + TypeScript + Vite.

## Apps

| App | Description |
|-----|-------------|
| Mystic Mojo | AI-powered fortune teller that roasts you lovingly |
| TNEB Bill Calculator | Calculate your Tamil Nadu electricity bill with slab breakdown |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20 or higher)
- npm (comes with Node.js)

### Setup

```bash
git clone https://github.com/xD3ADC0D3/mini-apps.git
cd mini-apps
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Adding a New Component

Add one entry to `src/registry.ts`:

```ts
{
  id: "my-app",
  name: "My App",
  description: "What it does",
  icon: "🎯",
  component: lazy(() => import("./components/my-app")),
},
```

Place your component file in `src/components/` with a default export. That's it — the route, card, and back button are handled automatically.

Use `theme: "light"` in the registry entry if your component uses light-colored text/backgrounds.

## Tech Stack

- React 19
- TypeScript 6
- Vite 8
- react-router-dom (HashRouter)
