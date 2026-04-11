# Setup

Prerequisites: [Node.js](https://nodejs.org) (or [Bun](https://bun.sh)) and [Python 3.11+](https://python.org).

## 1. Frontend (React + Vite)

```bash
npm install
npm run dev
```

Or with Bun:

```bash
bun install
bun dev
```

The dev server starts at **http://localhost:8080**. It proxies `/api` requests to the backend automatically.

## 2. Backend (FastAPI + Python)

**macOS / Linux:**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

**Windows:**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Edit `.env` — you need **at least one** of:

- **Ollama** (free, local): leave defaults, make sure Ollama is running (`ollama serve`) and a model is pulled (`ollama pull gemma4:e4b`)
- **OpenAI** (cloud): set `OPENAI_API_KEY` to your API key

### Then run the backend:
```
uvicorn main:app --reload --port 8000
```

## 3. Run both

Start the backend and frontend in separate terminals. Then open **http://localhost:8080**, upload a CSV, and the dashboard will load once analysis completes.

A [sample CSV](public/sample_supply_chain.csv) is available from the upload page.
