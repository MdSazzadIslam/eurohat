from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_ROOT / ".env", extra="ignore")

    app_name: str = "EuroHat"
    api_v1_prefix: str = "/api"
    database_url: str = "postgresql+psycopg://sazzad@127.0.0.1:5432/eurohat"
    secret_key: str = "eurohat-dev-secret-change-me-32b"
    access_token_expire_minutes: int = 60 * 24 * 7
    cors_origins: str = "http://localhost:3000"
    admin_email: str = "tina.r@example.net"
    admin_password: str = "Admin123!"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
