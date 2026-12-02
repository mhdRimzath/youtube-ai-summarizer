"""Health check routes for verifying backend availability."""

from fastapi import APIRouter

from app.core.config import settings

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict[str, str]:
    """Return service status and current environment."""
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.environment,
    }
