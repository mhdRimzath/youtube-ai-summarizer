"""FastAPI application entry point for ClipBrief."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.routes.health import router as health_router
from app.routes.quiz import router as quiz_router
from app.routes.summarize import router as summarize_router
from app.routes.transcript import router as transcript_router
from app.schemas.health import RootStatusResponse

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    description="Backend API for ClipBrief – YouTube AI Summarizer",
    version=settings.app_version,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

app.include_router(health_router)
app.include_router(transcript_router, prefix="/api")
app.include_router(summarize_router, prefix="/api")
app.include_router(quiz_router, prefix="/api")


@app.get("/", response_model=RootStatusResponse, tags=["Status"])
def root() -> RootStatusResponse:
    """Return API status and primary endpoint references."""
    current = get_settings()
    return RootStatusResponse(
        status="running",
        service=current.app_name,
        version=current.app_version,
        docs="/docs",
        health="/health",
    )
