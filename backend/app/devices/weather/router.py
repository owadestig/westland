from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.core.database import get_db
from app.devices.weather.models import WeatherSnapshot
from app.devices.weather.schemas import WeatherCurrentOut, WeatherHistoryPoint

router = APIRouter()


@router.get("/current", response_model=WeatherCurrentOut)
async def get_current(
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    result = await db.execute(
        select(WeatherSnapshot).order_by(WeatherSnapshot.fetched_at.desc()).limit(1)
    )
    snapshot = result.scalar_one_or_none()
    if snapshot is None:
        raise HTTPException(status_code=404, detail="No weather data yet — poller may still be starting up")
    return snapshot


@router.get("/history", response_model=list[WeatherHistoryPoint])
async def get_history(
    days: int = 7,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    cutoff = datetime.now(timezone.utc) - timedelta(days=min(days, 365))
    result = await db.execute(
        select(WeatherSnapshot)
        .where(WeatherSnapshot.fetched_at >= cutoff)
        .order_by(WeatherSnapshot.fetched_at.asc())
    )
    return result.scalars().all()
