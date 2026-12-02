"""Schemas for standalone YouTube transcript extraction."""

from pydantic import BaseModel, Field, field_validator

from app.schemas.summarize import (
    SupportedLanguage,
    TranscriptSegment,
    normalize_language,
)


class CaptionTrackInfo(BaseModel):
    """Metadata describing an available caption track on YouTube."""

    language: str
    language_code: str
    is_generated: bool
    is_translatable: bool


class TranscriptRequest(BaseModel):
    """Request body for POST /api/transcript."""

    url: str = Field(
        ...,
        min_length=5,
        max_length=500,
        description="YouTube video URL (watch, youtu.be, shorts, or embed)",
    )
    preferred_language: str = Field(
        default="en",
        description="Preferred caption language: 'en' (English) or 'ta' (Tamil)",
    )

    @field_validator("url")
    @classmethod
    def strip_url(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("YouTube URL cannot be empty.")
        return cleaned

    @field_validator("preferred_language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        return normalize_language(value)


class TranscriptResponse(BaseModel):
    """Response payload for POST /api/transcript."""

    video_id: str
    url: str
    thumbnail_url: str
    duration: str
    duration_seconds: int
    selected_language: str
    selected_language_code: str
    requested_language: SupportedLanguage
    is_generated: bool
    available_captions: list[CaptionTrackInfo]
    segments: list[TranscriptSegment]
    full_text: str
