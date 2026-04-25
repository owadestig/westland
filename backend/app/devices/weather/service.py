import asyncio
from datetime import datetime, timedelta, timezone

import httpx
import structlog
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.devices.weather.models import WeatherSnapshot

log = structlog.get_logger()

# SMHI MetFcst pmp3g v2 — hourly weather forecast
SMHI_URL = (
    "https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2"
    "/geotype/point/lon/17.61/lat/60.43/data.json"
)
POLL_INTERVAL_SECONDS = 30 * 60
RETENTION_DAYS = 365


def parse_params(parameters: list) -> dict:
    """Convert SMHI parameter list → {name: first_value} dict."""
    return {p["name"]: p["values"][0] for p in parameters}


async def fetch_and_store(db: AsyncSession) -> None:
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(SMHI_URL)
        response.raise_for_status()
        data = response.json()

    now = datetime.now(timezone.utc)
    time_series = data["timeSeries"]

    # Find most recent past/current time slot for current conditions
    current_params = parse_params(time_series[0]["parameters"])
    for entry in time_series:
        entry_time = datetime.fromisoformat(entry["validTime"].replace("Z", "+00:00"))
        if entry_time <= now:
            current_params = parse_params(entry["parameters"])
        else:
            break

    # Collect next 24h of hourly forecast
    forecast = []
    for entry in time_series:
        entry_time = datetime.fromisoformat(entry["validTime"].replace("Z", "+00:00"))
        if now <= entry_time <= now + timedelta(hours=24):
            d = parse_params(entry["parameters"])
            forecast.append({
                "valid_time": entry["validTime"],
                "temperature": d.get("t"),
                "precipitation": d.get("pmean"),
                "wind_speed": d.get("ws"),
                "wind_direction": d.get("wd"),
                "weather_symbol": d.get("Wsymb2"),
            })

    snapshot = WeatherSnapshot(
        fetched_at=now,
        temperature=current_params.get("t"),
        precipitation=current_params.get("pmean"),
        wind_speed=current_params.get("ws"),
        wind_direction=current_params.get("wd"),
        humidity=current_params.get("r"),
        weather_symbol=current_params.get("Wsymb2"),
        wind_gust=current_params.get("gust"),
        forecast=forecast,
    )
    db.add(snapshot)

    cutoff = now - timedelta(days=RETENTION_DAYS)
    await db.execute(delete(WeatherSnapshot).where(WeatherSnapshot.fetched_at < cutoff))

    await db.commit()
    log.info("weather_fetched", temperature=snapshot.temperature, symbol=snapshot.weather_symbol)


async def weather_poller() -> None:
    """Background task: poll SMHI immediately on start, then every 30 minutes."""
    while True:
        try:
            async with AsyncSessionLocal() as db:
                await fetch_and_store(db)
        except Exception as e:
            log.error("weather_poll_failed", error=str(e))
        await asyncio.sleep(POLL_INTERVAL_SECONDS)
