"""Application configuration loaded from environment variables."""

import os
from dataclasses import dataclass, field
from pathlib import Path
from dotenv import load_dotenv

_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=_ENV_PATH, override=False)


def _parse_csv(raw_value: str) -> list[str]:
    """Split a comma-separated string into stripped non-empty items."""
    return [item.strip() for item in raw_value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    """Centralized settings for the ClipBrief backend."""

    app_name: str = os.getenv("APP_NAME", "ClipBrief API")
    app_version: str = os.getenv("APP_VERSION", "0.3.0")
    environment: str = os.getenv("ENVIRONMENT", "development")
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    gemini_fallback_models: list[str] = field(
        default_factory=lambda: _parse_csv(os.getenv("GEMINI_FALLBACK_MODELS", ""))
    )
    gemini_max_retries: int = int(os.getenv("GEMINI_MAX_RETRIES", "3"))
    gemini_chunk_chars: int = int(os.getenv("GEMINI_CHUNK_CHARS", "12000"))
    gemini_chunk_overlap_segments: int = int(
        os.getenv("GEMINI_CHUNK_OVERLAP_SEGMENTS", "2")
    )
    allowed_origins: list[str] = field(
        default_factory=lambda: _parse_csv(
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
    if os.environ.get("GEMINI_API_KEY") == "your_gemini_api_key_here":
        load_dotenv(dotenv_path=_ENV_PATH, override=True)
    else:
        load_dotenv(dotenv_path=_ENV_PATH, override=False)

    return Settings(
        app_name=os.getenv("APP_NAME", "ClipBrief API"),
        app_version=os.getenv("APP_VERSION", "0.3.0"),
        environment=os.getenv("ENVIRONMENT", "development"),
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
        or "gemini-3.5-flash-lite",
        gemini_fallback_models=_parse_csv(os.getenv("GEMINI_FALLBACK_MODELS", "")),
        gemini_max_retries=max(0, int(os.getenv("GEMINI_MAX_RETRIES", "3"))),
        gemini_chunk_chars=max(2000, int(os.getenv("GEMINI_CHUNK_CHARS", "12000"))),
        gemini_chunk_overlap_segments=max(
            0, int(os.getenv("GEMINI_CHUNK_OVERLAP_SEGMENTS", "2"))
        ),
        allowed_origins=_parse_csv(
            os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        ),
    )


settings = get_settings()
