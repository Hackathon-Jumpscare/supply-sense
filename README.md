# SupplySense

AI-powered supply chain disruption analysis. Upload a CSV of commodity production or logistics data and get a structured risk assessment with interactive dashboards.

## How it works

1. Upload a CSV of supply chain data on the landing page
2. The backend sends it to an LLM (Ollama or OpenAI) for structured disruption analysis
3. Results are cached and served to a dynamic React dashboard

## Quick start

See [SETUP.md](./SETUP.md) for installation and running instructions.

The frontend (React + Vite) and backend (FastAPI + Python) run separately — see the setup guide for details on each.

## Tech stack

| | |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, TanStack Query, Recharts, Shadcn UI, Tailwind CSS |
| **Backend** | Python, FastAPI, httpx, Ollama / OpenAI |
