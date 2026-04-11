import asyncio
import json
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import UPLOAD_DIR, CACHE_DIR
from cache import get_cached, save_cache, get_latest_cache
from llm_client import call_llm
from models import DashboardResponse
from routers import upload, dashboard, alerts, analysis

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# --- In-memory state shared across request handlers ---
app_state: dict = {
    "status": "idle",
    "source": "",
    "error": None,
    "current_hash": None,
    "dashboard_data": None,
}

# Ensure directories exist
Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
Path(CACHE_DIR).mkdir(parents=True, exist_ok=True)

# Track the current analysis task so we can cancel it on shutdown
_analysis_task: asyncio.Task | None = None


def _repair_json(text: str) -> dict:
    """Attempt to fix common LLM JSON output issues."""
    import re

    # Remove any text before the first { or after the last }
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and start < end:
        text = text[start : end + 1]

    # Fix trailing commas before } or ]
    text = re.sub(r",\s*([}\]])", r"\1", text)

    # Fix single quotes to double quotes
    text = text.replace("'", '"')

    # Try again
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        logger.error("JSON repair failed at char %d: %s", e.pos, e.msg)
        raise


async def start_analysis(csv_text: str, csv_hash: str) -> None:
    """Run LLM analysis in the background, update state when done."""
    from prompts import SYSTEM_PROMPT, build_user_prompt

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": build_user_prompt(csv_text)},
    ]

    try:
        app_state["status"] = "processing"
        reply, source = await call_llm(messages)
        app_state["source"] = source

        # Strip markdown fences if LLM wraps them
        text = reply.strip()
        if text.startswith("```"):
            text = text.split("\n", 1)[1] if "\n" in text else text[3:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        # Try direct parse first, then repair
        try:
            data = json.loads(text)
        except json.JSONDecodeError:
            logger.warning("LLM returned invalid JSON, attempting repair")
            data = _repair_json(text)

        # Validate with Pydantic
        validated = DashboardResponse(**data)
        data_dict = validated.model_dump()

        # Save to cache
        save_cache(csv_hash, data_dict)

        # Update state
        app_state["dashboard_data"] = data_dict
        app_state["status"] = "ready"
        app_state["error"] = None
        logger.info("Analysis complete (source=%s, hash=%s)", source, csv_hash[:12])

    except asyncio.CancelledError:
        logger.info("Analysis cancelled (server shutting down)")
        raise
    except Exception as e:
        # Save raw LLM output for debugging
        debug_path = Path(CACHE_DIR) / "_last_llm_output.txt"
        debug_path.write_text(text, encoding="utf-8")
        logger.error("Raw LLM output saved to %s", debug_path)
        logger.exception("Analysis failed")
        app_state["status"] = "error"
        app_state["error"] = str(e)
        # Try to serve last cache as fallback
        fallback = get_latest_cache()
        if fallback:
            app_state["dashboard_data"] = fallback
            app_state["status"] = "ready"
            app_state["error"] = None
            logger.info("Serving fallback cache")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Try to load the most recent cache on startup
    fallback = get_latest_cache()
    if fallback:
        app_state["dashboard_data"] = fallback
        app_state["status"] = "ready"
        hash_key = Path(fallback.get("_cache_path", "")).stem.replace("analysis_", "") if "_cache_path" in fallback else None
        # We don't know the hash from cache content alone — that's fine
        logger.info("Loaded cached dashboard data on startup")
    yield
    # Cancel any in-flight analysis on shutdown
    global _analysis_task
    if _analysis_task and not _analysis_task.done():
        _analysis_task.cancel()
        try:
            await _analysis_task
        except asyncio.CancelledError:
            pass
        logger.info("Cancelled in-flight analysis") = FastAPI(title="SupplySense API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(alerts.router, prefix="/api")
app.include_router(analysis.router, prefix="/api")
