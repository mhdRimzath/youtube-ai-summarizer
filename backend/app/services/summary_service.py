"""Service layer orchestrating YouTube transcript extraction and AI summarization."""

import math

from app.ai.gemini_client import GeminiClient
from app.core.config import get_settings
from app.schemas.summarize import (
    KeyPoint,
    SummarizeRequest,
    SummarizeResponse,
    SummaryData,
    TranscriptSegment,
    VideoInfo,
)
from app.services.transcript_service import YouTubeTranscriptService


def _format_timestamped_context(
    segments: list[TranscriptSegment], max_chars: int
) -> str:
    """Format transcript segments with timestamps while respecting prompt size limits."""
    lines: list[str] = []
    total_chars = 0

    for segment in segments:
        line = f"[{segment.timestamp}] {segment.text}"
        if total_chars + len(line) + 1 > max_chars:
            break
        lines.append(line)
        total_chars += len(line) + 1

    return "\n".join(lines)


def _estimate_reading_time(summary_text: str) -> str:
    """Estimate reading time in minutes at ~200 words per minute."""
    word_count = len(summary_text.split())
    minutes = max(1, math.ceil(word_count / 200))
    return f"{minutes} min read"


def summarize_youtube_video(
    request: SummarizeRequest,
    ai_client: GeminiClient | None = None,
    transcript_service: YouTubeTranscriptService | None = None,
) -> SummarizeResponse:
    """Extract transcript for the requested YouTube URL and summarize via Gemini."""
    settings = get_settings()
    yt_service = transcript_service or YouTubeTranscriptService()
    transcript_result = yt_service.extract(
        url=request.url,
        preferred_language=request.language,
    )

    timestamped_prompt_text = _format_timestamped_context(
        transcript_result.segments,
        max_chars=settings.max_transcript_chars,
    )

    client = ai_client or GeminiClient()
    ai_output = client.generate_summary(
        timestamped_transcript=timestamped_prompt_text,
        language=request.language,  # type: ignore[arg-type]
    )

    combined_text = " ".join(
        [ai_output.tldr, ai_output.overview]
        + [s.content for s in ai_output.sections]
    )

    key_points = [
        KeyPoint(
            id=f"kp-{idx}",
            timestamp=kp.timestamp,
            title=kp.title,
            description=kp.description,
            tag=kp.tag,
        )
        for idx, kp in enumerate(ai_output.key_points, start=1)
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
    )

    summary_data = SummaryData(
        tldr=ai_output.tldr,
        overview=ai_output.overview,
        sections=ai_output.sections,
        reading_time=_estimate_reading_time(combined_text),
    )

    return SummarizeResponse(
        video=video_info,
        summary=summary_data,
        key_points=key_points,
        transcript=transcript_result.segments,
        full_transcript_text=transcript_result.full_text,
    )
