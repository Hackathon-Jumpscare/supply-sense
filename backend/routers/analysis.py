from fastapi import APIRouter

from models import StatusResponse

router = APIRouter()


@router.get("/status", response_model=StatusResponse)
async def get_status():
    from main import app_state

    return StatusResponse(
        status=app_state.get("status", "error"),
        source=app_state.get("source", ""),
        message=app_state.get("error") or "",
        cache_hash=app_state.get("current_hash"),
    )
