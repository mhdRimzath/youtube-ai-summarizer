"""Service layer orchestrating YouTube transcript extraction and Gemini analysis."""

import math

from app.schemas.summarize import (
    KeyPoint,
    QuizQuestion,
    SummarizeRequest,
    SummarizeResponse,
    SummaryData,
    VideoInfo,
)
from app.services.gemini_service import GeminiService
from app.services.transcript_service import YouTubeTranscriptService


def _estimate_reading_time(summary_text: str) -> str:
    """Estimate reading time in minutes at ~200 words per minute."""
    word_count = len(summary_text.split())
    minutes = max(1, math.ceil(word_count / 200))
    return f"{minutes} min read"


def summarize_youtube_video(
    request: SummarizeRequest,
    gemini_service: GeminiService | None = None,
    transcript_service: YouTubeTranscriptService | None = None,
) -> SummarizeResponse:
    """Extract transcript for the requested YouTube URL and summarize via Gemini."""
    yt_service = transcript_service or YouTubeTranscriptService()
    transcript_result = yt_service.extract(
        url=request.url,
        preferred_language=request.language,
    )

    ai_service = gemini_service or GeminiService()
    ai_result = ai_service.analyze_transcript(
        segments=transcript_result.segments,
        preferred_language=request.language,  # type: ignore[arg-type]
    )
    analysis = ai_result.analysis

    combined_text = " ".join(
        [
            analysis.short_english_summary,
            analysis.detailed_english_summary,
        ]
        + [s.content for s in analysis.sections]
    )

    key_points = [
        KeyPoint(
            id=f"kp-{idx}",
            timestamp=kp.timestamp,
            title=kp.title,
            description=kp.description,
            tag=kp.tag,
        )
        for idx, kp in enumerate(analysis.key_points, start=1)
    ]

    quiz_questions = [
        QuizQuestion(
            id=f"q-{idx}",
            question=q.question,
            options=q.options,
            correct_answer=q.correct_answer,
            correct_index=q.correct_index,
            explanation=q.explanation,
        )
        for idx, q in enumerate(analysis.quiz, start=1)
    ]

    video_info = VideoInfo(
        video_id=transcript_result.video_id,
        url=transcript_result.canonical_url,
        thumbnail_url=transcript_result.thumbnail_url,
        duration=transcript_result.duration,
        duration_seconds=transcript_result.duration_seconds,
        transcript_language=transcript_result.transcript_language,
        is_generated_transcript=transcript_result.is_generated,
        output_language=request.language,  # type: ignore[arg-type]
        model_used=ai_result.model_used,
        was_chunked=ai_result.was_chunked,
        chunk_count=ai_result.chunk_count,
    )

    summary_data = SummaryData(
        short_english_summary=analysis.short_english_summary,
        detailed_english_summary=analysis.detailed_english_summary,
        tamil_summary=analysis.tamil_summary,
        detailed_tamil_summary=analysis.detailed_tamil_summary,
        sections=analysis.sections,
        reading_time=_estimate_reading_time(combined_text),
    )

    return SummarizeResponse(
        video=video_info,
        summary=summary_data,
        key_points=key_points,
        main_topics=analysis.main_topics,
        important_concepts=analysis.important_concepts,
        quiz=quiz_questions,
        transcript=transcript_result.segments,
        full_transcript_text=transcript_result.full_text,
    )
