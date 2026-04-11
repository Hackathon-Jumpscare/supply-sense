# Setup

Prerequisites: [Node.js](https://nodejs.org) (or [Bun](https://bun.sh)) and [Python 3.11+](https://python.org).

## 1. Backend (FastAPI + Python)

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

## 2. Frontend (React + Vite)

Open a **second terminal**, then:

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

## 3. Run both

Start the **backend first**, then the **frontend** in a separate terminal. Then open **http://localhost:8080** and upload a CSV — the dashboard will load once analysis completes.

## 4. Sample CSVs

A default alumina sample is available to download directly from the upload page.

Additional Australian supply chain CSVs are in the [`data/`](data/) folder — these can be dragged and dropped or selected from the file picker for demo purposes:

| File | Commodity | Disruption Scenario |
|---|---|---|
| `default_supply_chain.csv` | Alumina | La Niña cyclone season — Gladstone operations |
| `australian_thermal_coal.csv` | Thermal Coal | CFMEU nationwide miners strike — carbon pricing dispute |
| `australian_gold_mining.csv` | Gold | Cadia ventilation remediation + EPA tailings delays |
| `australian_lng.csv` | LNG | Iran-Israel conflict — Strait of Hormuz disruption |
| `australian_iron_ore.csv` | Iron Ore | Chinese tariff escalation + demand collapse — Pilbara |
| `australian_copper.csv` | Copper | SA water allocation restrictions — Olympic Dam |

Uploading the same CSV twice will serve the cached result instantly. Uploading a different CSV clears previous caches and runs a fresh analysis.
