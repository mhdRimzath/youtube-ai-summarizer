"""Health check routes for verifying backend availability."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.health import HealthCheckResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthCheckResponse)
@router.get("/api/health", response_model=HealthCheckResponse, include_in_schema=False)
def health_check() -> HealthCheckResponse:
    """Return backend service status, environment, and Gemini key configuration state."""
    current = get_settings()
    return HealthCheckResponse(
        status="ok",
        service=current.app_name,
        environment=current.environment,
        gemini_configured=current.is_gemini_configured,
    )
