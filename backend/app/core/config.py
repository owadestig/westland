from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    environment: str = "development"
    database_url: str = "postgresql+asyncpg://westland:westland_dev@localhost:5432/westland"
    secret_key: str = "change-me"
    google_client_id: str = ""
    google_client_secret: str = ""
    allowed_origins: str = "http://localhost:5173"
    allowed_emails: str = "owadestig@gmail.com"  # comma-separated; empty = allow all
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7  # 1 week

    def get_allowed_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    def get_allowed_emails(self) -> list[str]:
        if not self.allowed_emails.strip():
            return []
        return [e.strip().lower() for e in self.allowed_emails.split(",")]

    model_config = {"env_file": ".env"}


settings = Settings()
