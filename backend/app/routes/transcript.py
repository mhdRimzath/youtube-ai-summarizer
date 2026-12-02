"""API route for extracting YouTube transcripts."""

from fastapi import APIRouter

from app.schemas.transcript import TranscriptRequest, TranscriptResponse
from app.services.transcript_service import YouTubeTranscriptService

router = APIRouter(tags=["Transcript"])


@router.post("/transcript", response_model=TranscriptResponse)
def extract_transcript_endpoint(payload: TranscriptRequest) -> TranscriptResponse:
    """Retrieve YouTube captions with preserved timestamps, preferring English or Tamil."""
    service = YouTubeTranscriptService()
    return service.get_transcript_response(payload)
