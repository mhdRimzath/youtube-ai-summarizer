"""API route for generating MCQs from transcript content."""

from fastapi import APIRouter

from app.schemas.quiz import GenerateQuizRequest, GenerateQuizResponse
from app.services.quiz_service import generate_quiz_from_transcript

router = APIRouter(tags=["Quiz"])


@router.post("/generate-quiz", response_model=GenerateQuizResponse)
def generate_quiz_endpoint(payload: GenerateQuizRequest) -> GenerateQuizResponse:
    """Generate multiple-choice questions from transcript text in English or Tamil."""
    return generate_quiz_from_transcript(payload)
