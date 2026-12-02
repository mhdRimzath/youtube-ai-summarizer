"""Application configuration loaded from environment variables."""

import os
from dataclasses import dataclass, field
from dotenv import load_dotenv

load_dotenv()


def _parse_origins(raw_origins: str) -> list[str]:
    """Split a comma-separated origin string into clean URLs."""
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    """Centralized settings for the ClipBrief backend."""

    app_name: str = os.getenv("APP_NAME", "ClipBrief API")
    app_version: str = os.getenv("APP_VERSION", "0.2.0")
    environment: str = os.getenv("ENVIRONMENT", "development")
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
    max_transcript_chars: int = int(os.getenv("MAX_TRANSCRIPT_CHARS", "30000"))
    allowed_origins: list[str] = field(
        default_factory=lambda: _parse_origins(
            os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )

    @property
    def is_gemini_configured(self) -> bool:
        """Return True when a non-placeholder Gemini API key is present."""
        return bool(
            self.gemini_api_key
            and self.gemini_api_key != "your_gemini_api_key_here"
        )


def get_settings() -> Settings:
    """Read current environment configuration dynamically."""
    load_dotenv(override=False)
    return Settings(
        app_name=os.getenv("APP_NAME", "ClipBrief API"),
        app_version=os.getenv("APP_VERSION", "0.2.0"),
        environment=os.getenv("ENVIRONMENT", "development"),
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip(),
        max_transcript_chars=int(os.getenv("MAX_TRANSCRIPT_CHARS", "30000")),
        allowed_origins=_parse_origins(
            os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        ),
    )


settings = get_settings()
