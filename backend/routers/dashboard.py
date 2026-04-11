from fastapi import APIRouter, HTTPException

from models import DashboardResponse

router = APIRouter()


@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard():
    # Imported here to avoid circular import
    from main import app_state

    data = app_state.get("dashboard_data")
    if not data:
        raise HTTPException(status_code=404, detail="No dashboard data available. Upload a CSV first.")

    return data
