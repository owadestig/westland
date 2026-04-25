"""
Husqvarna Automower Connect API integration.

Once credentials are available, set in .env:
  HUSQVARNA_CLIENT_ID=...
  HUSQVARNA_CLIENT_SECRET=...
  HUSQVARNA_USERNAME=...       # Husqvarna account email
  HUSQVARNA_PASSWORD=...       # Husqvarna account password

Auth flow:
  1. POST https://api.authentication.husqvarna.com/v1/oauth2/token
     with grant_type=password + credentials → get access_token
  2. GET https://amc-api.dss.husqvarna.net/v1/mowers
     with Authorization: Bearer <token> + X-Api-Key: <client_id>
  3. GET /v1/mowers/{id} for detailed status
  4. POST /v1/mowers/{id}/control for start/pause/park commands

See: https://developer.husqvarna.com/api-details#api=Authentication&operation=oauth2Token
"""

import httpx
import structlog

log = structlog.get_logger()

HUSQVARNA_AUTH_URL = "https://api.authentication.husqvarna.com/v1/oauth2/token"
HUSQVARNA_API_URL = "https://amc-api.dss.husqvarna.net/v1"


async def get_access_token(client_id: str, client_secret: str, username: str, password: str) -> str:
    """Exchange credentials for an access token."""
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            HUSQVARNA_AUTH_URL,
            data={
                "grant_type": "password",
                "client_id": client_id,
                "client_secret": client_secret,
                "username": username,
                "password": password,
            },
        )
        resp.raise_for_status()
        return resp.json()["access_token"]


async def fetch_mower_status(client_id: str, access_token: str) -> dict:
    """Fetch status of the first registered mower."""
    headers = {
        "Authorization": f"Bearer {access_token}",
        "X-Api-Key": client_id,
    }
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{HUSQVARNA_API_URL}/mowers", headers=headers)
        resp.raise_for_status()
        mowers = resp.json()["data"]
        if not mowers:
            raise ValueError("No mowers found on this account")
        mower = mowers[0]
        attrs = mower["attributes"]
        planner = attrs.get("planner", {})
        next_ts = planner.get("nextStartTimestamp")
        return {
            "name": attrs["system"]["name"],
            "model": attrs["system"]["model"],
            "activity": attrs["mower"]["activity"],
            "state": attrs["mower"]["state"],
            "battery_percent": attrs["battery"]["batteryPercent"],
            "next_start": next_ts / 1000 if next_ts else None,
            "error_code": attrs["mower"].get("errorCode") or None,
            "error_description": attrs["mower"].get("errorCodeTimestamp") and "Check mower" or None,
        }


async def send_command(client_id: str, access_token: str, mower_id: str, action: str) -> None:
    """Send a control command: Start, Pause, or Park."""
    headers = {
        "Authorization": f"Bearer {access_token}",
        "X-Api-Key": client_id,
        "Content-Type": "application/vnd.api+json",
    }
    body = {"data": {"type": "mowers", "attributes": {"action": action}}}
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{HUSQVARNA_API_URL}/mowers/{mower_id}/actions",
            headers=headers,
            json=body,
        )
        resp.raise_for_status()
        log.info("mower_command_sent", action=action)
