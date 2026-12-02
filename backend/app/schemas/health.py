"""Health and root API status response schemas."""

from pydantic import BaseModel


class RootStatusResponse(BaseModel):
    """Response model for the root API status endpoint."""

    status: str
    service: str
    version: str
    docs: str
    health: str


class HealthCheckResponse(BaseModel):
    """Response model for backend health checks."""

    status: str
    service: str
    environment: str
    gemini_configured: bool
