from datetime import datetime

from pydantic import BaseModel


class LawnmowerStatusOut(BaseModel):
    name: str
    model: str
    # Husqvarna API activity values:
    # MOWING, GOING_HOME, CHARGING, LEAVING, PARKED_IN_CS, STOPPED_IN_GARDEN
    activity: str
    # Husqvarna API state values:
    # IN_OPERATION, PAUSED, WAIT_FOR_SAFETYPIN, OFF, STOPPED, ERROR, FATAL_ERROR
    state: str
    battery_percent: int
    next_start: datetime | None = None
    error_code: int | None = None
    error_description: str | None = None
