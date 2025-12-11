# ChronoTrack — Railway Track Lifespan Predictor

AI-inspired single-page app that simulates remaining lifespan, health score, and maintenance plans for railway tracks using weather data, material types, usage, and track imagery.

## Stack
- React + Vite + TypeScript
- Tailwind CSS + shadcn-style UI components
- React Hook Form + Zod validation
- Zustand for lightweight state
- Recharts for trend visualization
- react-leaflet (optional map), html2canvas + jsPDF for exports

## Quick start
```bash
npm install
npm run dev
# open http://localhost:5173
```

## Features
- Upload weather dataset (CSV/JSON) with preview of first 50 rows (virtualized).
- Upload 1–5 track images with thumbnails and lightbox.
- Zod-validated predictor form with saved defaults in local storage.
- Mock API with deterministic scoring, simulated latency, and locally persisted history.
- Results: lifespan + health summary, risk badge, confidence bar, trend chart, maintenance plan, savings estimator, and export to PDF/CSV/share link.
- History view with risk/date filters and local delete/export.
- Light/dark/system themes and accessible, keyboard-friendly components.

## Mock API
All calls are local (`src/lib/mockApi.ts`) with 800–1200ms simulated latency. Prediction logic lives in `src/lib/prediction.ts`.
- To replace with a real backend, swap the functions in `mockApi.ts` to call your API and update the store shape if needed.

## Testing / linting
```bash
npm run lint   # ESLint over src
npm run build  # type-checks then builds
```

## Project structure (key files)
- `src/App.tsx` — routes.
- `src/pages/*` — Landing, Predictor, History, About.
- `src/components/*` — UI library, layout shell, predictor widgets.
- `src/lib/*` — mock API, prediction logic, utils.
- `src/store/useHistoryStore.ts` — history cache with Zustand.

## Notes
- History and form defaults persist only in this browser (localStorage).
- Leaflet tiles use OpenStreetMap; ensure network access for tiles/icons.
- Exports rely on the DOM; run in a browser (not SSR).

