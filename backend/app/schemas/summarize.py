"""Schemas for YouTube summarization requests and structured responses."""

from typing import Literal
from pydantic import BaseModel, Field, field_validator

SupportedLanguage = Literal["en", "ta"]

_LANGUAGE_ALIASES = {
    "en": "en",
    "english": "en",
    "ta": "ta",
    "tamil": "ta",
    "தமிழ்": "ta",
}


def normalize_language(value: str) -> SupportedLanguage:
    """Normalize user language input to 'en' or 'ta'."""
    if not isinstance(value, str):
        raise ValueError("Language must be a string ('en' or 'ta').")
    normalized = _LANGUAGE_ALIASES.get(value.strip().lower())
    if not normalized:
        raise ValueError("Unsupported language. Choose 'en' (English) or 'ta' (Tamil).")
    return normalized  # type: ignore[return-value]


class SummarizeRequest(BaseModel):
    """Request body for POST /api/summarize."""

    url: str = Field(
        ...,
        min_length=5,
        max_length=500,
        description="YouTube video URL (youtube.com/watch?v=..., youtu.be/..., or shorts)",
    )
    language: str = Field(
        default="en",
        description="Output language for the summary: 'en' (English) or 'ta' (Tamil)",
    )

    @field_validator("url")
    @classmethod
    def strip_url(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("YouTube URL cannot be empty.")
        return cleaned

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        return normalize_language(value)


class VideoInfo(BaseModel):
    """Metadata derived from the YouTube video and fetched transcript."""

    video_id: str
    url: str
    thumbnail_url: str
    duration: str
    duration_seconds: int
    transcript_language: str
    is_generated_transcript: bool
    output_language: SupportedLanguage


class SummarySection(BaseModel):
    """Topic-specific summary breakdown block."""

    heading: str
    content: str


class SummaryData(BaseModel):
    """Structured AI summary payload."""

    tldr: str
    overview: str
    sections: list[SummarySection]
    reading_time: str


class KeyPoint(BaseModel):
    """Single timestamped key takeaway from the video."""

    id: str
    timestamp: str
    title: str
    description: str
    tag: str


class TranscriptSegment(BaseModel):
    """Single timestamped transcript snippet."""

    id: str
    timestamp: str
    seconds: int
    start: float = 0.0
    duration: float = 0.0
    text: str


class SummarizeResponse(BaseModel):
    """Response payload for POST /api/summarize."""

    video: VideoInfo
    summary: SummaryData
    key_points: list[KeyPoint]
    transcript: list[TranscriptSegment]
    full_transcript_text: str
