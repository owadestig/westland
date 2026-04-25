from datetime import datetime, timedelta, timezone, UTC

import structlog
from authlib.integrations.starlette_client import OAuth
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from jose import jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.models import User
from app.auth.schemas import UserOut
from app.core.config import settings
from app.core.database import get_db

log = structlog.get_logger()
router = APIRouter()

oauth = OAuth()
oauth.register(
    name="google",
    client_id=settings.google_client_id,
    client_secret=settings.google_client_secret,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},
)


def create_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
    return jwt.encode(
        {"sub": str(user_id), "exp": expire},
        settings.secret_key,
        algorithm=settings.jwt_algorithm,
    )


@router.get("/google")
async def google_login(request: Request):
    redirect_uri = str(request.url_for("google_callback"))
    return await oauth.google.authorize_redirect(request, redirect_uri)


@router.get("/google/callback", name="google_callback")
async def google_callback(request: Request, db: AsyncSession = Depends(get_db)):
    token = await oauth.google.authorize_access_token(request)
    user_info = token.get("userinfo")
    if not user_info:
        raise HTTPException(status_code=400, detail="Failed to get user info from Google")

    allowed = settings.get_allowed_emails()
    if allowed and user_info["email"].lower() not in allowed:
        log.warning("login_denied", email=user_info["email"])
        raise HTTPException(status_code=403, detail="Access not permitted")

    result = await db.execute(select(User).where(User.google_id == user_info["sub"]))
    user = result.scalar_one_or_none()

    if user is None:
        user = User(
            email=user_info["email"],
            name=user_info["name"],
            google_id=user_info["sub"],
            picture=user_info.get("picture"),
        )
        db.add(user)
        log.info("user_created", email=user.email)
    else:
        user.last_login = datetime.now(timezone.utc)
        log.info("user_logged_in", email=user.email)

    await db.commit()
    await db.refresh(user)

    access_token = create_token(user.id)
    frontend_url = settings.get_allowed_origins()[0]
    return RedirectResponse(f"{frontend_url}/auth/callback?token={access_token}")


@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user
