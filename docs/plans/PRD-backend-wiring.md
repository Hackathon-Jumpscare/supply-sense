# SupplySense: Backend Wiring & AI Prediction Pipeline — PRD

> **Status:** Planning
> **Branch:** feat/wireBackend
> **Date:** 2026-04-11

---

## 1. Problem Statement

The SupplySense dashboard is a React frontend with **all data hardcoded in `src/data/mockData.ts`** (419 lines, 10 TypeScript interfaces, 3 mock alerts). There is no backend, no API, and no AI-generated predictions. The goal is to wire up a Python FastAPI backend where users **upload a CSV** of supply chain data, the backend sends it through an LLM for structured disruption analysis, caches the results, and serves predictions to a dynamic React frontend via REST API.

This is for a **hackathon demo** — keeping it simple with CSV upload instead of fixed backend files.

---

## 2. Architecture

```
User uploads CSV on landing page
    ↓
POST /api/upload → parse CSV, compute SHA-256 hash
    ↓
Cache HIT (same CSV before) → instant response
Cache MISS → background LLM analysis
    ↓
Frontend polls GET /api/status until "ready"
    ↓
Redirect to /dashboard (not backable)
    ↓
GET /api/dashboard → cached analysis JSON
GET /api/alerts/{id} → individual alert detail
```

### Component Diagram

```
Backend (backend/) — FastAPI (port 8000)
    ├─ routers/upload.py    — POST /api/upload (CSV file)
    ├─ routers/dashboard.py — GET /api/dashboard
    ├─ routers/alerts.py    — GET /api/alerts, GET /api/alerts/{id}
    ├─ routers/analysis.py  — GET /api/status
    ├─ csv_loader.py        — parse CSV + compute content hash
    ├─ cache.py             — hash-keyed JSON file cache
    ├─ llm_client.py        — Ollama + OpenAI HTTP callers
    ├─ prompts.py           — supply chain analysis prompt templates
    ├─ models.py            — Pydantic models matching TS types
    ↓
Frontend (React + Vite, port 8080)
    ├─ src/pages/UploadPage.tsx  — CSV upload + processing screen
    ├─ src/pages/Dashboard.tsx   — dynamic predictions from API
    ├─ src/pages/AlertDetails.tsx — dynamic alert from API
    ├─ src/types/api.ts          — shared type definitions
    ├─ src/lib/api.ts            — fetch wrappers
    ├─ src/hooks/useApi.ts       — TanStack Query hooks
    └─ Vite proxy /api → localhost:8000
```

---

## 3. User Flow

```
1. User opens app → lands on Upload Page (/)
2. Drag-and-drop or select CSV file
3. Frontend calls POST /api/upload with CSV
4. Backend: compute SHA-256 hash → check cache
   a. Cache HIT → return {status: "cached"} → immediate redirect to /dashboard
   b. Cache MISS → start background LLM analysis → return {status: "processing"}
5. Frontend polls GET /api/status every 3 seconds:
   a. "processing" → animated progress screen
   b. "ready" → navigate("/dashboard", { replace: true })
6. Dashboard loads from GET /api/dashboard
7. Alert details from GET /api/alerts/{id}
```

---

## 4. Directory Structure

```
supply-sense/
  backend/
    requirements.txt         # Python dependencies
    .env.example             # Environment variable template
    main.py                  # FastAPI app, CORS, background tasks
    config.py                # Env vars (Ollama URL, model, OpenAI key)
    csv_loader.py            # Parse CSV + compute content hash
    llm_client.py            # Ollama/OpenAI HTTP callers (from PSCDD-Protype)
    prompts.py               # Supply chain analysis prompt templates
    cache.py                 # CSV-hash-keyed JSON file cache
    models.py                # Pydantic response models
    routers/
      __init__.py
      upload.py              # POST /api/upload
      dashboard.py           # GET /api/dashboard
      alerts.py              # GET /api/alerts, GET /api/alerts/{id}
      analysis.py            # GET /api/status
  uploads/                    # gitignored; temp CSV storage
  cache/                      # gitignored; LLM-generated JSON
  data/
    sample_supply_chain.csv   # Demo CSV for download
  src/
    types/api.ts             # NEW: shared types (from mockData.ts)
    lib/api.ts               # NEW: fetch wrappers
    hooks/useApi.ts          # NEW: TanStack Query hooks
    pages/
      UploadPage.tsx         # NEW: CSV upload + processing
      Dashboard.tsx          # MODIFIED: dynamic from API
      AlertDetails.tsx       # MODIFIED: dynamic from API
    components/
      LoadingSkeleton.tsx    # NEW: dashboard loading skeleton
      ErrorBanner.tsx        # NEW: error display with retry
    ...existing components updated to use new types...
```

---

## 5. Implementation Phases

### Phase 1: Backend Foundation

| Step | File(s) | Description |
|------|---------|-------------|
| 1.1 | `backend/requirements.txt` | fastapi, uvicorn, httpx, python-dotenv, pydantic, python-multipart |
| 1.2 | `backend/config.py` | Load env vars for Ollama URL/model, OpenAI key/model, timeouts, paths |
| 1.3 | `backend/csv_loader.py` | `parse_csv(csv_bytes) -> (csv_text, sha256_hash)` + basic validation |
| 1.4 | `backend/cache.py` | `get_cached()`, `save_cache()`, `get_latest_cache()` — JSON files in `cache/` |
| 1.5 | `backend/llm_client.py` | Adapt Ollama/OpenAI HTTP callers from `PSCDD-Protype/app.py` lines 1626-1734 |
| 1.6 | `backend/prompts.py` | System + user prompts for supply chain analysis requesting structured JSON |
| 1.7 | `backend/models.py` | Pydantic models mirroring all 10 TypeScript interfaces + DashboardResponse + UploadResponse |

### Phase 2: API Routes & App Wiring

| Step | File(s) | Description |
|------|---------|-------------|
| 2.1 | `backend/routers/upload.py` | `POST /api/upload` — accepts CSV, validates, checks cache, triggers analysis |
| 2.2 | `backend/routers/dashboard.py` | `GET /api/dashboard` — full dashboard payload from in-memory state |
| 2.3 | `backend/routers/alerts.py` | `GET /api/alerts`, `GET /api/alerts/{id}` |
| 2.4 | `backend/routers/analysis.py` | `GET /api/status` — processing state + source |
| 2.5 | `backend/main.py` | CORS, in-memory state, background LLM task, mount routers |

### Phase 3: Frontend Upload Page & Routing

| Step | File(s) | Description |
|------|---------|-------------|
| 3.1 | `src/App.tsx` | Add routes: `/` → UploadPage, `/dashboard` → Dashboard, `/alert/:id` → AlertDetails |
| 3.2 | `src/pages/UploadPage.tsx` | CSV drag-drop zone, upload, processing screen, auto-redirect |
| 3.3 | `data/sample_supply_chain.csv` | Demo CSV for download link on upload page |

### Phase 4: Frontend Type Refactoring

| Step | File(s) | Description |
|------|---------|-------------|
| 4.1 | `src/types/api.ts` | Move all interfaces from `mockData.ts`, add composite `DashboardData` |
| 4.2 | All components | Update imports from `@/data/mockData` to `@/types/api` |

### Phase 5: Frontend API Integration

| Step | File(s) | Description |
|------|---------|-------------|
| 5.1 | `vite.config.ts` | Add proxy: `/api` → `http://localhost:8000` |
| 5.2 | `src/lib/api.ts` | `uploadCsv()`, `fetchDashboard()`, `fetchAlerts()`, `fetchAlert(id)`, `fetchStatus()` |
| 5.3 | `src/hooks/useApi.ts` | `useDashboard()`, `useAlerts()`, `useAlert(id)` |
| 5.4 | `src/components/LoadingSkeleton.tsx` | Skeleton layout for dashboard loading state |
| 5.5 | `src/components/ErrorBanner.tsx` | Error card with retry button |
| 5.6 | `src/pages/Dashboard.tsx` | Route `/dashboard`, use `useDashboard()` hook + loading/error states |
| 5.7 | `src/pages/AlertDetails.tsx` | Use `useAlert(alertId)` hook + loading/error states |

### Phase 6: Integration & Cleanup

| Step | File(s) | Description |
|------|---------|-------------|
| 6.1 | `.gitignore` | Add `cache/` and `uploads/` directories |
| 6.2 | `data/sample_supply_chain.csv` | Create demo CSV for download |
| 6.3 | — | End-to-end testing: upload → process → dashboard → alert details |

---

## 6. API Contract

### `POST /api/upload`
- **Request:** multipart/form-data with `file` field (CSV)
- **Response (cached):** `{ "status": "cached", "hash": "abc123", "message": "Using cached analysis" }`
- **Response (processing):** `{ "status": "processing", "hash": "def456", "message": "Analysis started" }`

### `GET /api/status`
- **Response:** `{ "status": "ready" | "processing" | "error", "source": "cache" | "ollama" | "openai", "message": "", "cache_hash": "abc123" }`

### `GET /api/dashboard`
- **Response:** Full `DashboardResponse` matching all frontend types:
```json
{
  "title": "Rio Tinto — alumina export monitor",
  "subtitle": "Historical replay: Q1 2020 – Q4 2024 · Queensland operations",
  "metrics": [
    { "label": "PEAK PRODUCTION", "value": "2.0M t", "delta": "Q1 2024 (pre-disruption)", "deltaType": "neutral", "valueSize": "default" }
  ],
  "quarterlyChart": {
    "data": [{ "quarter": "Q1 20", "normal": 1.8, "disrupted": null }],
    "disruptionQuarter": "Q1 24"
  },
  "timeline": [
    { "date": "March 2024", "headline": "Queensland gas pipeline damaged by fire", "tagLabel": "Infrastructure", "tagVariant": "infra" }
  ],
  "risk": {
    "overallScore": 74,
    "overallLabel": "High disruption risk · Q2 2024",
    "bars": [
      { "label": "Supply continuity", "value": 85, "color": "bg-destructive", "textColor": "text-destructive", "alertId": "supply-continuity" }
    ]
  },
  "actions": [
    { "number": 1, "text": "Activate alternative supply agreements...", "meta": "Estimated gap: ~200kt", "alertId": "supply-continuity" }
  ],
  "alerts": [
    {
      "id": "supply-continuity",
      "title": "Alumina Supply Continuity Risk",
      "mineral": "Alumina",
      "riskScore": 85,
      "riskLevel": "High",
      "description": "...",
      "predictedDrop": "10%",
      "timeframe": "Q2 2024",
      "cause": "QLD gas pipeline fire",
      "signals": [{ "icon": "satellite", "title": "...", "description": "..." }],
      "actions": [{ "priority": 1, "title": "...", "description": "...", "urgency": "Immediate" }],
      "partners": [{ "country": "Canada", "reliability": 88, "leadTime": "30 days", "notes": "..." }],
      "chartData": [{ "date": "Q4 23", "historical": 1.9, "predicted": null }]
    }
  ]
}
```

### `GET /api/alerts` → `{ "alerts": [...] }`
### `GET /api/alerts/{id}` → single Alert object or 404

---

## 7. Caching Strategy

```
Upload flow:
  1. parse_csv(csv_bytes) → (text, hash)
  2. get_cached(hash) → found? → serve immediately (status: "cached")
  3. not found → start background LLM analysis (status: "processing")
  4. LLM completes → validate with Pydantic → save_cache(hash, result) → update state

Cache invalidation:
  - SHA-256 hash of CSV bytes = cache key
  - Different CSV = different hash = new analysis
  - Same CSV = cache hit = instant response

Cache files:
  - Located in cache/ directory (gitignored)
  - Named analysis_{hash}.json
  - Can be manually deleted to force re-analysis
```

---

## 8. Key Design Decisions

| Decision | Rationale |
|---|---|
| CSV upload instead of fixed file | Hackathon demo — simpler UX, users bring their own data |
| Upload page as landing (`/`) | Natural first step; `/dashboard` keeps URLs clean |
| `navigate("/dashboard", { replace: true })` | Prevents back-button returning to upload mid-analysis |
| Single `/api/dashboard` endpoint | LLM generates all data atomically; splitting = multiple expensive calls |
| Pydantic mirrors TS types exactly | Typed contract catches LLM output errors before frontend |
| Cache by CSV content hash | Automatic invalidation on data change |
| Ollama preferred, OpenAI fallback | Free local dev vs cloud when no GPU |
| No web search deps from prototype | Data source is CSV, not live web |
| Polling for status (not SSE) | Simpler for hackathon; SSE is overkill for one processing step |

---

## 9. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| LLM returns invalid JSON | Low temp (0.3), explicit schema in prompt, Pydantic validation, fallback to last valid cache |
| First-run latency (30-120s) | Processing screen with animated status, cached = instant on repeat |
| Ollama not running | Clear error on upload page, OpenAI fallback, .env for API key |
| Large CSV uploads | 5MB file size limit, validate before processing |

---

## 10. Verification Checklist

- [ ] Upload page: drop CSV → processing screen → auto-redirect to dashboard
- [ ] Cached upload: same CSV → instant redirect (no re-processing)
- [ ] `GET /api/dashboard` returns valid JSON matching all component prop types
- [ ] Dashboard renders dynamically from API data with loading skeletons
- [ ] Click risk bar → navigates to `/alert/supply-continuity` → renders full alert
- [ ] Browser back from dashboard does NOT return to upload page
- [ ] Stop Ollama → upload page shows clear error (or OpenAI fallback works)
- [ ] Sample CSV download link works and produces valid analysis