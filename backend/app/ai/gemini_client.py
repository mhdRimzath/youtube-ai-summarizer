"""Google Gen AI SDK client wrapper for structured JSON outputs."""

from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.ai.prompts import build_quiz_prompt, build_summary_prompt
from app.core.config import get_settings
from app.core.exceptions import AIServiceError, MissingApiKeyError
from app.schemas.summarize import SummarySection, SupportedLanguage


class _GeminiKeyPoint(BaseModel):
    timestamp: str
    title: str
    description: str
    tag: str


class GeminiSummaryOutput(BaseModel):
    """Structured schema enforced on Gemini summary responses."""

    tldr: str
    overview: str
    sections: list[SummarySection] = Field(min_length=1, max_length=5)
    key_points: list[_GeminiKeyPoint] = Field(min_length=1, max_length=8)


class _GeminiQuizItem(BaseModel):
    question: str
    options: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    explanation: str


class GeminiQuizOutput(BaseModel):
    """Structured schema enforced on Gemini quiz responses."""

    questions: list[_GeminiQuizItem] = Field(min_length=1, max_length=10)


class GeminiClient:
    """Thin wrapper around the Google Gen AI SDK."""

    def __init__(self) -> None:
        settings = get_settings()
        if not settings.is_gemini_configured:
            raise MissingApiKeyError()
        self._model = settings.gemini_model
        self._client = genai.Client(api_key=settings.gemini_api_key)

    def generate_summary(
        self, timestamped_transcript: str, language: SupportedLanguage
    ) -> GeminiSummaryOutput:
        """Generate structured summary and key points from a video transcript."""
        prompt = build_summary_prompt(timestamped_transcript, language)
        return self._generate_structured(prompt, GeminiSummaryOutput)

    def generate_quiz(
        self,
        transcript_text: str,
        language: SupportedLanguage,
        num_questions: int,
    ) -> GeminiQuizOutput:
        """Generate multiple-choice questions from transcript content."""
        prompt = build_quiz_prompt(transcript_text, language, num_questions)
        return self._generate_structured(prompt, GeminiQuizOutput)

    def _generate_structured(self, prompt: str, schema_cls: type[BaseModel]):
        """Execute a Gemini generation call and validate the JSON response."""
        try:
            response = self._client.models.generate_content(
                model=self._model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=schema_cls,
                    temperature=0.3,
                ),
            )
        except Exception as exc:
            raise AIServiceError(f"Gemini API request failed: {exc}") from exc

        if getattr(response, "parsed", None) is not None:
            parsed = response.parsed
            if isinstance(parsed, schema_cls):
                return parsed
            return schema_cls.model_validate(parsed)

        raw_text = getattr(response, "text", None)
        if not raw_text:
            raise AIServiceError("Gemini returned an empty response.")

        try:
            return schema_cls.model_validate_json(raw_text)
        except Exception as exc:
            raise AIServiceError(
                f"Failed to parse structured JSON from Gemini: {exc}"
            ) from exc
