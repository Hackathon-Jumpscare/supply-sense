from fastapi import APIRouter, HTTPException

from models import Alert, AlertsResponse

router = APIRouter()


@router.get("/alerts", response_model=AlertsResponse)
async def get_alerts():
    from main import app_state

    data = app_state.get("dashboard_data")
    if not data:
        raise HTTPException(status_code=404, detail="No data available. Upload a CSV first.")

    return AlertsResponse(alerts=data["alerts"])


@router.get("/alerts/{alert_id}", response_model=Alert)
async def get_alert(alert_id: str):
    from main import app_state

    data = app_state.get("dashboard_data")
    if not data:
        raise HTTPException(status_code=404, detail="No data available. Upload a CSV first.")

    for alert in data["alerts"]:
        if alert["id"] == alert_id:
            return alert

    raise HTTPException(status_code=404, detail=f"Alert '{alert_id}' not found")
