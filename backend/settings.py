from pathlib import Path
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
        enable_decoding=False,
    )

    DEBUG: bool = False

    HOST: str = "127.0.0.1"
    PORT: int = 8000

    WHISPER_MODEL: str = "turbo"
    DEFAULT_LANGUAGE: str = ""

    CORS_ALLOWED_ORIGINS: List[str] = Field(default_factory=lambda: ["*"])

    MAX_UPLOAD_MB: int = 25
    ALLOWED_MIME_PREFIXES: List[str] = Field(
        default_factory=lambda: ["audio/", "video/"]
    )

    @field_validator("CORS_ALLOWED_ORIGINS", "ALLOWED_MIME_PREFIXES", mode="before")
    @classmethod
    def split_csv(cls, value):
        if isinstance(value, str):
            return [v.strip() for v in value.split(",") if v.strip()]
        return value


settings = Settings()
