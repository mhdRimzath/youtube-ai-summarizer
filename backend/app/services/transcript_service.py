"""Reusable service class for extracting and formatting YouTube transcripts."""

from youtube_transcript_api import YouTubeTranscriptApi

from app.schemas.transcript import TranscriptRequest, TranscriptResponse
from app.transcript.youtube_transcript import (
    TranscriptExtractionResult,
    extract_video_id,
    fetch_youtube_transcript,
)


class YouTubeTranscriptService:
    """Reusable application service for YouTube caption extraction."""

    def __init__(self, api_client: YouTubeTranscriptApi | None = None) -> None:
        self._api_client = api_client

    def parse_video_id(self, url: str) -> str:
        """Validate and extract the 11-character video ID from a YouTube URL."""
        return extract_video_id(url)

    def extract(
        self, url: str, preferred_language: str = "en"
    ) -> TranscriptExtractionResult:
        """Fetch captions, prefer English/Tamil, and preserve segment timestamps."""
        return fetch_youtube_transcript(
            url=url,
            preferred_language=preferred_language,
            api_client=self._api_client,
        )

    def get_transcript_response(
        self, request: TranscriptRequest
    ) -> TranscriptResponse:
        """Build a full API response payload for standalone transcript requests."""
        result = self.extract(
            url=request.url,
            preferred_language=request.preferred_language,
        )
        return TranscriptResponse(
            video_id=result.video_id,
            url=result.canonical_url,
            thumbnail_url=result.thumbnail_url,
            duration=result.duration,
            duration_seconds=result.duration_seconds,
            selected_language=result.transcript_language,
            selected_language_code=result.transcript_language_code,
            requested_language=request.preferred_language,  # type: ignore[arg-type]
            is_generated=result.is_generated,
            available_captions=result.available_captions,
            segments=result.segments,
            full_text=result.full_text,
        )
