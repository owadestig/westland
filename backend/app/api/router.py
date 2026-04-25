from fastapi import APIRouter

from app.api.health import router as health_router
from app.devices.weather.router import router as weather_router
from app.devices.lawnmower.router import router as lawnmower_router

router = APIRouter()
router.include_router(health_router)
router.include_router(weather_router, prefix="/weather", tags=["weather"])
router.include_router(lawnmower_router, prefix="/lawnmower", tags=["lawnmower"])
