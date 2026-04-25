from datetime import datetime

from pydantic import BaseModel


class ForecastHour(BaseModel):
    valid_time: str
    temperature: float | None
    precipitation: float | None
    wind_speed: float | None
    wind_direction: int | None
    weather_symbol: int | None


class WeatherCurrentOut(BaseModel):
    fetched_at: datetime
    temperature: float | None
    precipitation: float | None
    wind_speed: float | None
    wind_direction: int | None
    humidity: int | None
    weather_symbol: int | None
    wind_gust: float | None
    forecast: list[ForecastHour]

    model_config = {"from_attributes": True}


class WeatherHistoryPoint(BaseModel):
    fetched_at: datetime
    temperature: float | None
    precipitation: float | None
    wind_speed: float | None

    model_config = {"from_attributes": True}
