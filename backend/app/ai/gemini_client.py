"""Google Gen AI SDK client wrapper with retries, error handling, and response validation."""

import time
from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, Field, ValidationError, model_validator

from app.ai.prompts import (
    build_chunk_notes_prompt,
    build_full_analysis_prompt,
    build_quiz_prompt,
)
from app.core.config import get_settings
from app.core.exceptions import (
    AIRateLimitError,
    AIServiceError,
    AIServiceUnavailableError,
    AIValidationError,
    MissingApiKeyError,
)
from app.schemas.summarize import (
    ImportantConcept,
    SummarySection,
    SupportedLanguage,
)

_TRANSIENT_HTTP_CODES = {500, 503, 504}
_RETRY_BACKOFF_SECONDS = (1.5, 3.0, 5.0)


class GeminiChunkNotes(BaseModel):
    """Structured notes extracted from a single transcript chunk."""

    chunk_summary: str
    key_facts: list[str] = Field(min_length=1)
    topics: list[str] = Field(min_length=1)
    concepts: list[str] = Field(default_factory=list)


class _GeminiKeyPoint(BaseModel):
    timestamp: str
    title: str
    description: str
    tag: str


class _GeminiQuizItem(BaseModel):
    question: str
    options: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    correct_answer: str
    explanation: str

    @model_validator(mode="after")
    def validate_item(self) -> "_GeminiQuizItem":
        cleaned = [opt.strip() for opt in self.options]
        if any(not opt for opt in cleaned):
            raise ValueError("Quiz options cannot contain blank values.")
        if len(set(cleaned)) != 4:
            raise ValueError("Quiz options must contain 4 distinct answers.")
        self.options = cleaned

        expected = cleaned[self.correct_index]
        answer_text = self.correct_answer.strip()
        if answer_text != expected:
            if answer_text in cleaned:
                self.correct_index = cleaned.index(answer_text)
            else:
                raise ValueError(
                    "Quiz correct_answer does not match any of the 4 options."
                )
        self.correct_answer = cleaned[self.correct_index]

        if not self.question.strip() or not self.explanation.strip():
            raise ValueError("Quiz question and explanation must be non-empty.")
        self.question = self.question.strip()
        self.explanation = self.explanation.strip()
        return self


class GeminiAnalysisOutput(BaseModel):
    """Validated structured analysis returned by Gemini for a YouTube video."""

    short_english_summary: str
    detailed_english_summary: str
    tamil_summary: str
    detailed_tamil_summary: str
    sections: list[SummarySection] = Field(min_length=1, max_length=5)
    key_points: list[_GeminiKeyPoint] = Field(min_length=5, max_length=10)
    main_topics: list[str] = Field(min_length=1, max_length=10)
    important_concepts: list[ImportantConcept] = Field(min_length=1, max_length=10)
    quiz: list[_GeminiQuizItem] = Field(min_length=5, max_length=5)

    @model_validator(mode="after")
    def validate_completeness(self) -> "GeminiAnalysisOutput":
        for field_name in (
            "short_english_summary",
            "detailed_english_summary",
            "tamil_summary",
            "detailed_tamil_summary",
        ):
            val = getattr(self, field_name).strip()
            if not val:
                raise ValueError(f"{field_name} cannot be empty.")
            setattr(self, field_name, val)

        self.main_topics = [t.strip() for t in self.main_topics if t.strip()]
        if not self.main_topics:
            raise ValueError("main_topics must contain at least one topic.")

        self.important_concepts = [
            ImportantConcept(name=c.name.strip(), explanation=c.explanation.strip())
            for c in self.important_concepts
            if c.name.strip() and c.explanation.strip()
        ]
        if not self.important_concepts:
            raise ValueError("important_concepts must contain at least one concept.")

        return self


class GeminiQuizOutput(BaseModel):
    """Structured schema enforced on standalone Gemini quiz responses."""

    questions: list[_GeminiQuizItem] = Field(min_length=1, max_length=10)


class GeminiClient:
    """Wrapper around the official Google Gen AI SDK with automatic transient retries."""

    def __init__(self) -> None:
        settings = get_settings()
        if not settings.is_gemini_configured:
            raise MissingApiKeyError()
        self._model = settings.gemini_model
        self._fallback_models = [
            m for m in settings.gemini_fallback_models if m != settings.gemini_model
        ]
        self._max_retries = settings.gemini_max_retries
        self._client = genai.Client(api_key=settings.gemini_api_key)

    @property
    def model_name(self) -> str:
        """Return the configured Gemini model identifier."""
        return self._model

    def summarize_chunk(
        self, chunk_text: str, chunk_index: int, total_chunks: int
    ) -> GeminiChunkNotes:
        """Extract grounded notes from a single transcript chunk."""
        prompt = build_chunk_notes_prompt(chunk_text, chunk_index, total_chunks)
        return self._generate_structured(prompt, GeminiChunkNotes)

    def generate_full_analysis(
        self,
        source_text: str,
        preferred_language: SupportedLanguage,
        is_chunk_notes: bool = False,
    ) -> GeminiAnalysisOutput:
        """Generate summaries (EN + TA), key points, topics, concepts, and 5 MCQs."""
        prompt = build_full_analysis_prompt(
            source_text=source_text,
            preferred_language=preferred_language,
            is_chunk_notes=is_chunk_notes,
        )
        return self._generate_structured(prompt, GeminiAnalysisOutput)

    def generate_quiz(
        self,
        source_text: str,
        language: SupportedLanguage,
        num_questions: int,
        is_chunk_notes: bool = False,
    ) -> GeminiQuizOutput:
        """Generate and validate multiple-choice questions from transcript content."""
        prompt = build_quiz_prompt(
            source_text=source_text,
            language=language,
            num_questions=num_questions,
            is_chunk_notes=is_chunk_notes,
        )
        output = self._generate_structured(prompt, GeminiQuizOutput)
        if len(output.questions) != num_questions:
            raise AIValidationError(
                f"Expected {num_questions} MCQs from Gemini, received {len(output.questions)}."
            )
        return output

    def _call_with_retries(self, prompt: str, schema_cls: type[BaseModel], model_id: str):
        """Call Gemini for a specific model, retrying transient 500/503/504 errors."""
        attempts = self._max_retries + 1
        last_exc: genai_errors.APIError | None = None

        for attempt in range(attempts):
            try:
                return self._client.models.generate_content(
                    model=model_id,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=schema_cls,
                        temperature=0.2,
                    ),
                )
            except genai_errors.APIError as exc:
                last_exc = exc
                code = getattr(exc, "code", None)
                status_str = str(getattr(exc, "status", "") or "").upper()
                is_transient = code in _TRANSIENT_HTTP_CODES or "UNAVAILABLE" in status_str

                if is_transient and attempt < attempts - 1:
                    delay = _RETRY_BACKOFF_SECONDS[
                        min(attempt, len(_RETRY_BACKOFF_SECONDS) - 1)
                    ]
                    time.sleep(delay)
                    continue
                raise

        if last_exc is not None:
            raise last_exc

    def _generate_structured(self, prompt: str, schema_cls: type[BaseModel]):
        """Execute a Gemini generation call across primary/fallback models and validate JSON."""
        models_to_try = [self._model, *self._fallback_models]
        response = None
        last_api_error: genai_errors.APIError | None = None

        for idx, model_id in enumerate(models_to_try):
            try:
                response = self._call_with_retries(prompt, schema_cls, model_id)
                self._model = model_id
                break
            except genai_errors.APIError as exc:
                last_api_error = exc
                code = getattr(exc, "code", None)
                status_str = str(getattr(exc, "status", "") or "").upper()

                if code == 429 or "RESOURCE_EXHAUSTED" in status_str:
                    raise AIRateLimitError() from exc
                if code in {401, 403}:
                    raise AIServiceError(
                        "Gemini API authentication failed. Verify GEMINI_API_KEY in backend/.env."
                    ) from exc

                # Try next fallback model if available on 404 or 503/500/504
                has_fallback = idx < len(models_to_try) - 1
                if has_fallback and (code in _TRANSIENT_HTTP_CODES or code == 404 or "UNAVAILABLE" in status_str):
                    continue

                if code in _TRANSIENT_HTTP_CODES or "UNAVAILABLE" in status_str:
                    raise AIServiceUnavailableError() from exc

                detail = getattr(exc, "message", None) or str(exc)
                raise AIServiceError(f"Gemini API error ({code}): {detail}") from exc
            except Exception as exc:
                raise AIServiceError(f"Gemini API request failed: {exc}") from exc

        if response is None:
            if last_api_error is not None:
                raise AIServiceUnavailableError() from last_api_error
            raise AIValidationError("Gemini returned an empty response.")

        parsed = getattr(response, "parsed", None)
        if parsed is not None:
            try:
                if isinstance(parsed, schema_cls):
                    return schema_cls.model_validate(parsed.model_dump())
                return schema_cls.model_validate(parsed)
            except ValidationError as exc:
                raise AIValidationError(
                    f"AI response failed schema validation: {exc}"
                ) from exc

        raw_text = getattr(response, "text", None)
        if not raw_text or not raw_text.strip():
            raise AIValidationError("Gemini returned an empty response.")

        try:
            return schema_cls.model_validate_json(raw_text)
        except ValidationError as exc:
            raise AIValidationError(
                f"AI response failed JSON validation: {exc}"
            ) from exc
