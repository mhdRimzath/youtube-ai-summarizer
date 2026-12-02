"""FastAPI application entry point for ClipBrief."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routes.health import router as health_router

app = FastAPI(
    title=settings.app_name,
    description="Backend API for ClipBrief – YouTube AI Summarizer",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")


@app.get("/", tags=["Root"])
def root() -> dict[str, str]:
    """Provide basic API metadata and documentation link."""
    return {
        "message": "Welcome to ClipBrief API",
        "docs": "/docs",
        "health": "/api/health",
    }
