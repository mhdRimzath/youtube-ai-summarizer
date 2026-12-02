"""API route for summarizing YouTube videos."""

from fastapi import APIRouter

from app.schemas.summarize import SummarizeRequest, SummarizeResponse
from app.services.summary_service import summarize_youtube_video

router = APIRouter(tags=["Summarize"])


@router.post("/summarize", response_model=SummarizeResponse)
def summarize_video_endpoint(payload: SummarizeRequest) -> SummarizeResponse:
    """Extract a YouTube transcript and generate an AI summary in English or Tamil."""
    return summarize_youtube_video(payload)
