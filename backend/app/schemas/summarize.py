"""Schemas for YouTube summarization requests and structured responses."""

from typing import Literal
from pydantic import BaseModel, Field, field_validator, model_validator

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
        description="YouTube video URL (youtube.com/watch?v=..., youtu.be/..., shorts, or embed)",
    )
    language: str = Field(
        default="en",
        description="Preferred output language for key points and quiz: 'en' (English) or 'ta' (Tamil)",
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
    model_used: str
    was_chunked: bool = False
    chunk_count: int = 1


class SummarySection(BaseModel):
    """Topic-specific summary breakdown block."""

    heading: str
    content: str


class SummaryData(BaseModel):
    """Structured AI summary payload with short and detailed English and Tamil summaries."""

    short_english_summary: str
    detailed_english_summary: str
    tamil_summary: str
    detailed_tamil_summary: str
    sections: list[SummarySection]
    reading_time: str


class KeyPoint(BaseModel):
    """Single timestamped key takeaway from the video."""

    id: str
    timestamp: str
    title: str
    description: str
    tag: str


class ImportantConcept(BaseModel):
    """Key concept mentioned in the transcript with a grounded explanation."""

    name: str
    explanation: str


class QuizQuestion(BaseModel):
    """Single multiple-choice question with 4 options, answer, and short explanation."""

    id: str
    question: str
    options: list[str] = Field(..., min_length=4, max_length=4)
    correct_answer: str | None = None
    correct_index: int = Field(..., ge=0, le=3)
    explanation: str

    @model_validator(mode="after")
    def validate_options_and_answer(self) -> "QuizQuestion":
        cleaned_options = [opt.strip() for opt in self.options]
        if any(not opt for opt in cleaned_options):
            raise ValueError("All 4 quiz options must be non-empty.")
        if len(set(cleaned_options)) != 4:
            raise ValueError("All 4 quiz options must be distinct.")
        self.options = cleaned_options

        expected_answer = cleaned_options[self.correct_index]
        if self.correct_answer is None or not self.correct_answer.strip():
            self.correct_answer = expected_answer
        elif self.correct_answer.strip() != expected_answer:
            # Check if Gemini returned exact text matching another index or slightly off spacing
            normalized_answer = self.correct_answer.strip()
            if normalized_answer in cleaned_options:
                self.correct_index = cleaned_options.index(normalized_answer)
                self.correct_answer = normalized_answer
            else:
                raise ValueError(
                    "correct_answer must match one of the four answer options."
                )

        if not self.question.strip() or not self.explanation.strip():
            raise ValueError("Quiz question and explanation cannot be empty.")

        self.question = self.question.strip()
        self.explanation = self.explanation.strip()
        return self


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
    key_points: list[KeyPoint] = Field(..., min_length=5, max_length=10)
    main_topics: list[str] = Field(..., min_length=1)
    important_concepts: list[ImportantConcept] = Field(..., min_length=1)
    quiz: list[QuizQuestion] = Field(..., min_length=5, max_length=5)
    transcript: list[TranscriptSegment]
    full_transcript_text: str
