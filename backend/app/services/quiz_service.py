"""Service layer for generating MCQs from transcript content."""

from app.ai.gemini_client import GeminiClient
from app.core.config import get_settings
from app.schemas.quiz import (
    GenerateQuizRequest,
    GenerateQuizResponse,
    QuizQuestion,
)


def generate_quiz_from_transcript(
    request: GenerateQuizRequest, ai_client: GeminiClient | None = None
) -> GenerateQuizResponse:
    """Generate validated MCQs from the provided transcript text."""
    settings = get_settings()
    bounded_transcript = request.transcript[: settings.max_transcript_chars]

    client = ai_client or GeminiClient()
    ai_output = client.generate_quiz(
        transcript_text=bounded_transcript,
        language=request.language,  # type: ignore[arg-type]
        num_questions=request.num_questions,
    )

    questions = [
        QuizQuestion(
            id=f"q-{idx}",
            question=item.question,
            options=item.options,
            correct_index=item.correct_index,
            explanation=item.explanation,
        )
        for idx, item in enumerate(ai_output.questions, start=1)
    ]

    return GenerateQuizResponse(
        language=request.language,  # type: ignore[arg-type]
        total_questions=len(questions),
        questions=questions,
    )
