# SupplySense: Backend Wiring & AI Prediction Pipeline — PRD

> **Status:** Planning
> **Branch:** feat/wireBackend
> **Date:** 2026-04-11

---

## 1. Problem Statement

The SupplySense dashboard is a React frontend with **all data hardcoded in `src/data/mockData.ts`**. There is no backend, no API, and no AI-generated predictions. The goal is to wire up a Python FastAPI backend that:

1. Reads CSV supply chain data
2. Sends it through an LLM (Ollama or OpenAI) for structured disruption analysis
3. Caches the results (re-run only when CSV changes)
4. Serves predictions to a dynamic React frontend via REST API

---

## 2. Architecture

```
CSV Data (data/*.csv)
    ↓
Backend (backend/) — FastAPI (port 8000)
    ├─ csv_loader.py     — reads CSV, computes content hash
    ├─ cache.py          — hash-keyed JSON file cache
    ├─ prompts.py        — LLM prompt templates for supply chain analysis
    ├─ llm_client.py     — Ollama + OpenAI HTTP callers
    ├─ models.py         — Pydantic models matching frontend TypeScript types
    ├─ routers/          — REST API endpoints
    ↓
Frontend (React + Vite, port 8080)
    ├─ src/types/api.ts  — shared type definitions
    ├─ src/lib/api.ts    — fetch wrappers
    ├─ src/hooks/useApi.ts — TanStack Query hooks
    ├─ src/pages/        — Dashboard & AlertDetails (dynamic)
    └─ Vite proxy /api → localhost:8000
```

---

## 3. Directory Structure

```
supply-sense/
  backend/
    requirements.txt         # Python dependencies
    .env.example             # Environment variable template
    main.py                  # FastAPI app, CORS, startup analysis
    config.py                # Env vars (Ollama URL, model, OpenAI key)
    csv_loader.py            # Read CSV + compute content hash
    llm_client.py            # Ollama/OpenAI HTTP callers (from PSCDD-Protype)
    prompts.py               # Supply chain analysis prompt templates
    cache.py                 # CSV-hash-keyed JSON file cache
    models.py                # Pydantic response models
    routers/
      __init__.py
      dashboard.py           # GET /api/dashboard
      alerts.py              # GET /api/alerts, GET /api/alerts/{id}
      analysis.py            # POST /api/analyze, GET /api/status
  data/
    rio_tinto_alumina_production_2019_2024.csv   # existing
    rio_tinto_alumina_extended.csv               # NEW: enriched CSV
  cache/                      # gitignored; LLM-generated JSON
  src/
    types/api.ts             # NEW: shared types (from mockData.ts)
    lib/api.ts               # NEW: fetch wrappers
    hooks/useApi.ts          # NEW: TanStack Query hooks
    components/
      LoadingSkeleton.tsx    # NEW: dashboard loading skeleton
      ErrorBanner.tsx        # NEW: error display with retry
    ...existing components updated to use new types...
```

---

## 4. Implementation Phases

### Phase 1: Backend Foundation

| Step | File(s) | Description |
|------|---------|-------------|
| 1.1 | `backend/requirements.txt` | fastapi, uvicorn, httpx, python-dotenv, pydantic |
| 1.2 | `backend/config.py` | Load env vars for Ollama URL/model, OpenAI key/model, timeouts, CSV filename, paths |
| 1.3 | `backend/csv_loader.py` | `load_csv() -> (csv_text, sha256_hash)` |
| 1.4 | `backend/cache.py` | `get_cached()`, `save_cache()`, `get_latest_cache()` — JSON files in `cache/` |
| 1.5 | `backend/llm_client.py` | Adapt Ollama/OpenAI HTTP callers from `PSCDD-Protype/app.py` lines 1626-1734 |
| 1.6 | `backend/prompts.py` | System + user prompts for supply chain analysis requesting structured JSON |
| 1.7 | `backend/models.py` | Pydantic models mirroring all TypeScript interfaces |

### Phase 2: Enhanced CSV Data

| Step | File(s) | Description |
|------|---------|-------------|
| 2.1 | `data/rio_tinto_alumina_extended.csv` | Add columns: Export by destination, pricing, inventory, shipping delays, contracts at risk, gas supply status |

### Phase 3: API Routes & App Wiring

| Step | File(s) | Description |
|------|---------|-------------|
| 3.1 | `backend/routers/dashboard.py` | `GET /api/dashboard` — full dashboard payload |
| 3.2 | `backend/routers/alerts.py` | `GET /api/alerts`, `GET /api/alerts/{id}` |
| 3.3 | `backend/routers/analysis.py` | `POST /api/analyze`, `GET /api/status` |
| 3.4 | `backend/main.py` | CORS, startup event (load CSV → check cache → run analysis), mount routers |

### Phase 4: Frontend Type Refactoring

| Step | File(s) | Description |
|------|---------|-------------|
| 4.1 | `src/types/api.ts` | Move all interfaces from `mockData.ts`, add composite `DashboardData` |
| 4.2 | All components | Update imports from `@/data/mockData` to `@/types/api` |

### Phase 5: Frontend API Integration

| Step | File(s) | Description |
|------|---------|-------------|
| 5.1 | `vite.config.ts` | Add proxy: `/api` → `http://localhost:8000` |
| 5.2 | `src/lib/api.ts` | `fetchDashboard()`, `fetchAlerts()`, `fetchAlert(id)`, `triggerAnalysis()`, `fetchStatus()` |
| 5.3 | `src/hooks/useApi.ts` | `useDashboard()`, `useAlerts()`, `useAlert(id)`, `useTriggerAnalysis()` |
| 5.4 | `src/components/LoadingSkeleton.tsx` | Skeleton layout for dashboard loading state |
| 5.5 | `src/components/ErrorBanner.tsx` | Error card with retry button |
| 5.6 | `src/pages/Dashboard.tsx` | Replace static imports with `useDashboard()` hook + loading/error states |
| 5.7 | `src/pages/AlertDetails.tsx` | Replace `alerts.find()` with `useAlert(alertId)` hook + loading/error states |

### Phase 6: Integration & Cleanup

| Step | File(s) | Description |
|------|---------|-------------|
| 6.1 | `.gitignore` | Add `cache/` directory |
| 6.2 | — | End-to-end testing: CSV → LLM → cache → API → frontend |
| 6.3 | `src/data/mockData.ts` | Remove or repurpose as test fixture |

---

## 5. API Contract

### `GET /api/dashboard`

Returns all dashboard data in a single response:

```json
{
  "title": "Rio Tinto — alumina export monitor",
  "subtitle": "Historical replay: Q1 2020 – Q4 2024 · Queensland operations",
  "metrics": [
    { "label": "PEAK PRODUCTION", "value": "2.0M t", "delta": "Q1 2024 (pre-disruption)", "deltaType": "neutral", "valueSize": "default" }
  ],
  "quarterlyChart": {
    "data": [
      { "quarter": "Q1 20", "normal": 1.8, "disrupted": null }
    ],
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
### `GET /api/alerts/{id}` → single Alert object
### `POST /api/analyze` → `{ "status": "running" }`
### `GET /api/status` → `{ "status": "ready", "source": "cache", "message": "", "cache_hash": "abc123" }`

---

## 6. Caching Strategy

```
Startup:
  1. load_csv() → (text, hash)
  2. get_cached(hash) → found? → serve immediately
  3. not found → get_latest_cache() → serve stale (if exists)
  4. background: run LLM analysis → save_cache(hash, result) → update state

CSV change detection:
  - SHA-256 hash of CSV content = cache key
  - New/different CSV = new hash = cache miss = re-run LLM
  - Same CSV = cache hit = instant serve

Cache files:
  - Located in `cache/` directory (gitignored)
  - Named `analysis_{hash}.json`
  - Can be manually deleted to force re-analysis
```

---

## 7. Key Design Decisions

| Decision | Rationale |
|---|---|
| Single `/api/dashboard` endpoint | LLM generates all data atomically; splitting = multiple expensive calls |
| Pydantic mirrors TS types exactly | Typed contract catches LLM output errors before frontend |
| Cache by CSV content hash | Automatic invalidation on data change |
| One comprehensive LLM prompt | Consistent analysis; multiple calls risk contradictory data |
| Ollama preferred, OpenAI fallback | Free local dev vs cloud when no GPU |
| No web search deps from prototype | Data source is CSV, not live web |

---

## 8. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| LLM returns invalid JSON | Low temp (0.3), explicit schema in prompt, Pydantic validation, fallback to last valid cache |
| First-run latency (30-120s) | Background analysis, stale cache served immediately, `/api/status` for progress |
| Ollama model not pulled | Clear error messages, OpenAI fallback, documented prerequisites |

---

## 9. Verification Checklist

- [ ] `curl localhost:8000/api/dashboard` returns valid JSON
- [ ] CSV edit → `POST /api/analyze` → new LLM call → new cache
- [ ] Frontend dashboard renders from API data
- [ ] Loading skeletons appear during data fetch
- [ ] `/alert/{id}` loads individual alert from API
- [ ] Stop Ollama → backend serves cached data with stale indicator
- [ ] Change CSV → backend detects new hash → triggers re-analysis
