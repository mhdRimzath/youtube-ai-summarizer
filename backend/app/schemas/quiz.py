"""Schemas for MCQ quiz generation requests and responses."""

from pydantic import BaseModel, Field, field_validator, model_validator

from app.schemas.summarize import (
    QuizQuestion,
    SupportedLanguage,
    normalize_language,
)


class GenerateQuizRequest(BaseModel):
    """Request body for POST /api/generate-quiz."""

    transcript: str = Field(
        ...,
        min_length=50,
        max_length=500000,
        description="Transcript text used to generate multiple-choice questions",
    )
    language: str = Field(
        default="en",
        description="Output language for quiz questions: 'en' (English) or 'ta' (Tamil)",
    )
    num_questions: int = Field(
        default=5,
        ge=1,
        le=10,
        description="Number of MCQ questions to generate (1 to 10)",
    )

    @field_validator("transcript")
    @classmethod
    def validate_transcript(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 50:
            raise ValueError(
                "Transcript content must be at least 50 characters long to generate a quiz."
            )
        return cleaned

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        return normalize_language(value)


class GenerateQuizResponse(BaseModel):
    """Response payload for POST /api/generate-quiz."""

    language: SupportedLanguage
    model_used: str
    was_chunked: bool = False
    chunk_count: int = 1
    total_questions: int
    questions: list[QuizQuestion]

    @model_validator(mode="after")
    def verify_count(self) -> "GenerateQuizResponse":
        if self.total_questions != len(self.questions):
            raise ValueError("total_questions must match number of questions.")
        return self
