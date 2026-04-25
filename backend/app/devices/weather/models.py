from datetime import datetime

from sqlalchemy import DateTime, Float, Integer, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class WeatherSnapshot(Base):
    __tablename__ = "weather_snapshots"

    id: Mapped[int] = mapped_column(primary_key=True)
    fetched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    temperature: Mapped[float | None] = mapped_column(Float, nullable=True)
    precipitation: Mapped[float | None] = mapped_column(Float, nullable=True)
    wind_speed: Mapped[float | None] = mapped_column(Float, nullable=True)
    wind_direction: Mapped[int | None] = mapped_column(Integer, nullable=True)
    humidity: Mapped[int | None] = mapped_column(Integer, nullable=True)
    weather_symbol: Mapped[int | None] = mapped_column(Integer, nullable=True)
    wind_gust: Mapped[float | None] = mapped_column(Float, nullable=True)
    # 24h hourly forecast stored as JSON list
    forecast: Mapped[list | None] = mapped_column(JSON, nullable=True)
