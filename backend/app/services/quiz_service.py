"""Service layer for generating MCQs from transcript content."""

from app.schemas.quiz import GenerateQuizRequest, GenerateQuizResponse
from app.services.gemini_service import GeminiService


def generate_quiz_from_transcript(
    request: GenerateQuizRequest,
    gemini_service: GeminiService | None = None,
) -> GenerateQuizResponse:
    """Generate validated MCQs from transcript text (with chunking for long inputs)."""
    ai_service = gemini_service or GeminiService()
    result = ai_service.generate_quiz(
        transcript_text=request.transcript,
        language=request.language,  # type: ignore[arg-type]
        num_questions=request.num_questions,
    )

    return GenerateQuizResponse(
        language=request.language,  # type: ignore[arg-type]
        model_used=result.model_used,
        was_chunked=result.was_chunked,
        chunk_count=result.chunk_count,
        total_questions=len(result.questions),
        questions=result.questions,
    )
