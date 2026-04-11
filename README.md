# Supply Sentinel

A supply chain monitoring and predictive disruption intelligence dashboard for Australian mineral exports. Provides real-time analytics and alerts for potential disruptions in mining and export operations.

## Features

- **Export volume analytics** — interactive charts comparing historical and predicted export volumes across all minerals
- **Disruption alerts** — color-coded risk severity cards (High / Medium / Low) with detailed breakdowns
- **Signal detection** — multi-source intelligence including satellite imagery, vessel tracking, and weather data
- **Action planning** — prioritized recommendations with urgency levels (Immediate, 24h, This Week)
- **Alternative partners** — trade partner suggestions with reliability scores when disruptions are detected
- **Dark theme** — optimized for dashboard use with a dark blue-gray design system

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Dashboard | Aggregate export charts and active alert cards |
| `/alert/:alertId` | Alert Details | Full breakdown of a disruption alert with signals, actions, and forecasts |
| `*` | 404 | Not found page with navigation back to dashboard |

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 18, TypeScript |
| Routing | React Router v6 |
| Data fetching | TanStack React Query |
| UI components | shadcn/ui, Radix UI |
| Styling | Tailwind CSS, CSS Variables |
| Charts | Recharts |
| Icons | Lucide React |
| Forms | React Hook Form, Zod |
| Build tool | Vite |
| Testing | Vitest, React Testing Library |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (port 8080)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run build:dev` | Development build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components (48 components)
│   ├── AlertCard.tsx     # Disruption alert card
│   ├── ExportChart.tsx   # Interactive export volume chart
│   ├── Navbar.tsx        # Top navigation bar
│   └── NavLink.tsx       # Styled navigation link
├── data/
│   └── mockData.ts       # Mock alerts, signals, and chart data
├── pages/
│   ├── Dashboard.tsx     # Main dashboard page
│   ├── AlertDetails.tsx  # Alert detail page
│   └── NotFound.tsx      # 404 page
├── lib/
│   └── utils.ts          # Utility functions (cn helper)
├── App.tsx               # Router and providers
└── main.tsx              # Entry point
```

## Status

Currently using mock data. Structured for API integration via TanStack React Query.
