
<div align="center">
  <h1>SupplySense (FRONTEND ONLY)</h1>
</div>

<div align="center">
  <img src="./public/SupplySense.svg" alt="SupplySense Logo" width="300" height="300">
</div>

<div align="center">
  <p>AI-powered supply chain disruption analysis. Upload a CSV of commodity production or logistics data and get a structured risk assessment with interactive dashboards.</p>
</div>

---
> THIS IS THE FRONTEND ONLY VERSION WITH STATIC DATA

This project was built for the [Visiago Hackathon](https://www.ventureuwa.com.au/event-details/visagiox-venture-uwa-hackathon-1).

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
