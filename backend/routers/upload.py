from fastapi import APIRouter, UploadFile, File, HTTPException
import logging

from config import MAX_UPLOAD_SIZE
from csv_loader import parse_csv
from cache import get_cached, clear_other_caches
from models import UploadResponse

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted")

    csv_bytes = await file.read()
    if len(csv_bytes) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=413, detail="File too large (max 5MB)")

    try:
        csv_text, title, subtitle, sha = parse_csv(csv_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Import here to avoid circular import
    from main import app_state, start_analysis, set_analysis_task, _analysis_lock

    cached = get_cached(sha)
    if cached:
        logger.info(
            "Cache HIT for hash %s — skipping LLM calls, serving cached analysis",
            sha[:12],
        )
        app_state["dashboard_data"] = cached
        app_state["status"] = "ready"
        app_state["source"] = "cache"
        app_state["current_hash"] = sha
        return UploadResponse(
            status="cached",
            hash=sha,
            message="Using cached analysis",
        )

    logger.info(
        "Cache MISS for hash %s — starting LLM analysis",
        sha[:12],
    )

    deleted = clear_other_caches(sha)
    if deleted:
        logger.info("Cleared %d stale cache file(s) from previous analyses", deleted)

    # Acquire lock to prevent concurrent uploads from racing
    if _analysis_lock.locked():
        raise HTTPException(status_code=409, detail="Analysis already in progress — please wait for it to finish")

    async with _analysis_lock:
        import asyncio

        app_state["current_hash"] = sha
        app_state["status"] = "processing"
        app_state["error"] = None
        app_state["csv_title"] = title
        app_state["csv_subtitle"] = subtitle

        task = asyncio.create_task(start_analysis(csv_text, sha))
        set_analysis_task(task)

        return UploadResponse(
            status="processing",
            hash=sha,
            message="Analysis started",
        )
