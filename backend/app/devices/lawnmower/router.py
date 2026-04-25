from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.devices.lawnmower.schemas import LawnmowerStatusOut

router = APIRouter()


@router.get("/status", response_model=LawnmowerStatusOut)
async def get_status(_=Depends(get_current_user)):
    # TODO: Replace mock data with real Husqvarna API call once credentials are in .env
    # See app/devices/lawnmower/service.py for the integration.
    return LawnmowerStatusOut(
        name="Husqvarna",
        model="AUTOMOWER® 430X",
        activity="CHARGING",
        state="IN_OPERATION",
        battery_percent=87,
        next_start=None,
        error_code=None,
        error_description=None,
    )


@router.post("/action/{action}")
async def send_action(action: str, _=Depends(get_current_user)):
    # TODO: Forward command to mower via Husqvarna API
    # Valid actions: Start, Pause, Park
    return {"status": "not_connected", "action": action}
