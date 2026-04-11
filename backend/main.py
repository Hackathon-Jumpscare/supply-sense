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
from models import DashboardResponse, Scenario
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

# Lock to prevent concurrent uploads from clobbering analysis state
_analysis_lock = asyncio.Lock()
# Track the current analysis task so we can cancel it on shutdown
_analysis_task: asyncio.Task | None = None


def set_analysis_task(task: asyncio.Task | None) -> None:
    """Set the analysis task — used by routers to register background work."""
    global _analysis_task
    _analysis_task = task


def _repair_json(text: str) -> dict:
    """Attempt to fix common LLM JSON output issues."""
    import re

    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and start < end:
        text = text[start : end + 1]

    text = re.sub(r",\s*([}\]])", r"\1", text)
    # Only replace single quotes that wrap JSON keys/values, not apostrophes
    # inside strings (e.g. quarter labels like "Q2 '26").
    text = re.sub(r"(?<=[{[,]\s*)'([^']*)'(?=\s*:)", r'"\1"', text)  # keys: 'key':
    text = re.sub(r"(?<=:\s*)'([^']*)'(?=\s*[,}])", r'"\1"', text)  # values: 'str',

    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        logger.error("JSON repair failed at char %d: %s", e.pos, e.msg)
        raise


def _strip_fences(text: str) -> str:
    """Strip markdown code fences from LLM output."""
    text = text.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1] if "\n" in text else text[3:]
    if text.endswith("```"):
        text = text[:-3]
    return text.strip()


async def _call_and_parse(system_prompt: str, user_prompt: str) -> tuple[dict, str]:
    """Call LLM, strip fences, parse JSON. Returns (data, source)."""
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]
    reply, source = await call_llm(messages)
    text = _strip_fences(reply)
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        logger.warning("Invalid JSON from %s, attempting repair", source)
        data = _repair_json(text)
    return data, source


async def _orchestrated_analysis(csv_text: str, csv_hash: str, csv_title: str = "", csv_subtitle: str = "") -> None:
    """3-step orchestrated analysis: scenario → parallel sections → assemble."""
    from prompts import (
        SCENARIO_SYSTEM_PROMPT, build_scenario_prompt,
        DASHBOARD_SYSTEM_PROMPT, build_dashboard_prompt,
        RISK_SYSTEM_PROMPT, build_risk_prompt,
        ALERTS_SYSTEM_PROMPT, build_alerts_prompt,
    )

    # Step 1: Analyze disruption scenario
    logger.info("Step 1/3: Analysing disruption scenario...")
    scenario_data, source = await _call_and_parse(
        SCENARIO_SYSTEM_PROMPT, build_scenario_prompt(csv_text)
    )
    scenario = Scenario(**scenario_data)
    app_state["source"] = source
    logger.info(
        "Scenario identified: %s in %s (%s, %d%% impact)",
        scenario.disruptionType, scenario.disruptionQuarter,
        scenario.severity, scenario.predictedImpactPct,
    )

    scenario_dict = scenario.model_dump()

    # Step 2: Generate sections in parallel
    logger.info("Step 2/3: Generating dashboard, risk, and alerts in parallel...")
    results = await asyncio.gather(
        _call_and_parse(DASHBOARD_SYSTEM_PROMPT, build_dashboard_prompt(csv_text, scenario_dict, csv_title, csv_subtitle)),
        _call_and_parse(RISK_SYSTEM_PROMPT, build_risk_prompt(scenario_dict)),
        _call_and_parse(ALERTS_SYSTEM_PROMPT, build_alerts_prompt(csv_text, scenario_dict)),
        return_exceptions=True,
    )

    for i, r in enumerate(results):
        if isinstance(r, Exception):
            raise r

    (dashboard_data, _), (risk_data, _), (alerts_data, _) = results

    # Step 3: Assemble into final dashboard — prefer CSV metadata over AI-generated title/subtitle
    logger.info("Step 3/3: Assembling dashboard...")
    assembled = {
        "title": csv_title or dashboard_data.get("title", ""),
        "subtitle": csv_subtitle or dashboard_data.get("subtitle", ""),
        "metrics": dashboard_data.get("metrics", []),
        "quarterlyChart": dashboard_data.get("quarterlyChart", {}),
        "timeline": dashboard_data.get("timeline", []),
        "risk": risk_data.get("risk", {}),
        "actions": risk_data.get("actions", []),
        "alerts": alerts_data.get("alerts", []),
    }

    validated = DashboardResponse(**assembled)
    data_dict = validated.model_dump()

    save_cache(csv_hash, data_dict)
    app_state["dashboard_data"] = data_dict
    app_state["status"] = "ready"
    app_state["error"] = None
    logger.info("Orchestrated analysis complete (source=%s, hash=%s)", source, csv_hash[:12])


async def _legacy_analysis(csv_text: str, csv_hash: str) -> None:
    """Single-call fallback analysis."""
    from prompts import SYSTEM_PROMPT, build_user_prompt

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": build_user_prompt(csv_text)},
    ]

    reply, source = await call_llm(messages)
    app_state["source"] = source
    text = _strip_fences(reply)

    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        logger.warning("LLM returned invalid JSON, attempting repair")
        data = _repair_json(text)

    validated = DashboardResponse(**data)
    data_dict = validated.model_dump()

    save_cache(csv_hash, data_dict)
    app_state["dashboard_data"] = data_dict
    app_state["status"] = "ready"
    app_state["error"] = None
    logger.info("Legacy analysis complete (source=%s, hash=%s)", source, csv_hash[:12])


async def start_analysis(csv_text: str, csv_hash: str) -> None:
    """Run LLM analysis in the background, update state when done."""
    try:
        app_state["status"] = "processing"

        csv_title = app_state.get("csv_title", "")
        csv_subtitle = app_state.get("csv_subtitle", "")

        try:
            await _orchestrated_analysis(csv_text, csv_hash, csv_title, csv_subtitle)
        except asyncio.CancelledError:
            raise
        except Exception as e:
            logger.warning("Orchestrated analysis failed, falling back to legacy: %s", e)
            try:
                await _legacy_analysis(csv_text, csv_hash)
            except asyncio.CancelledError:
                raise
            except Exception as e2:
                debug_path = Path(CACHE_DIR) / "_last_llm_output.txt"
                debug_path.write_text(str(e2), encoding="utf-8")
                logger.error("Debug info saved to %s", debug_path)
                logger.exception("Legacy analysis also failed")
                app_state["status"] = "error"
                app_state["error"] = str(e2)
                fallback = get_latest_cache()
                if fallback:
                    app_state["dashboard_data"] = fallback
                    app_state["status"] = "ready"
                    app_state["error"] = None
                    logger.info("Serving fallback cache")

    except asyncio.CancelledError:
        logger.info("Analysis cancelled (server shutting down)")
        raise


@asynccontextmanager
async def lifespan(app: FastAPI):
    fallback = get_latest_cache()
    if fallback:
        app_state["dashboard_data"] = fallback
        app_state["status"] = "ready"
        logger.info("Loaded cached dashboard data on startup")
    yield
    global _analysis_task
    if _analysis_task and not _analysis_task.done():
        _analysis_task.cancel()
        try:
            await _analysis_task
        except asyncio.CancelledError:
            pass
        logger.info("Cancelled in-flight analysis")


app = FastAPI(title="SupplySense API", lifespan=lifespan)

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
