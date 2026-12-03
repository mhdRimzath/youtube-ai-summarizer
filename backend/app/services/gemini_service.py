"""Reusable Gemini service supporting chunked summarization and validation."""

from dataclasses import dataclass

from app.ai.gemini_client import (
    GeminiAnalysisOutput,
    GeminiChunkNotes,
    GeminiClient,
)
from app.core.config import get_settings
from app.schemas.summarize import (
    QuizQuestion,
    SupportedLanguage,
    TranscriptSegment,
)


@dataclass(frozen=True)
class ChunkedAnalysisResult:
    """Result from GeminiService.analyze_transcript including chunk metadata."""

    analysis: GeminiAnalysisOutput
    model_used: str
    was_chunked: bool
    chunk_count: int


@dataclass(frozen=True)
class ChunkedQuizResult:
    """Result from GeminiService.generate_quiz including chunk metadata."""

    questions: list[QuizQuestion]
    model_used: str
    was_chunked: bool
    chunk_count: int


def _split_long_line(line: str, max_chars: int) -> list[str]:
    """Split an unusually long single line on word boundaries without losing text."""
    if len(line) <= max_chars:
        return [line]

    words = line.split(" ")
    parts: list[str] = []
    current: list[str] = []
    current_len = 0

    for word in words:
        addition = len(word) + (1 if current else 0)
        if current and current_len + addition > max_chars:
            parts.append(" ".join(current))
            current = [word]
            current_len = len(word)
        elif not current and len(word) > max_chars:
            # Hard-split single unspaced token if needed so no characters are dropped
            for i in range(0, len(word), max_chars):
                parts.append(word[i : i + max_chars])
        else:
            current.append(word)
            current_len += addition

    if current:
        parts.append(" ".join(current))
    return parts


def chunk_timestamped_segments(
    segments: list[TranscriptSegment],
    max_chars: int,
    overlap_segments: int = 2,
) -> list[str]:
    """Group timestamped transcript segments into bounded chunks without truncation."""
    if not segments:
        return []

    formatted_items: list[str] = []
    for segment in segments:
        line = f"[{segment.timestamp}] {segment.text}"
        formatted_items.extend(_split_long_line(line, max_chars))

    chunks: list[str] = []
    idx = 0
    total = len(formatted_items)

    while idx < total:
        current_lines: list[str] = []
        current_len = 0
        start_idx = idx

        while idx < total:
            line = formatted_items[idx]
            added_len = len(line) + (1 if current_lines else 0)
            if current_lines and current_len + added_len > max_chars:
                break
            current_lines.append(line)
            current_len += added_len
            idx += 1

        chunks.append("\n".join(current_lines))

        if idx < total and overlap_segments > 0:
            next_start = max(start_idx + 1, idx - overlap_segments)
            idx = next_start

    return chunks


def chunk_plain_text(text: str, max_chars: int, overlap_chars: int = 400) -> list[str]:
    """Split long plain transcript text cleanly without silent truncation."""
    cleaned = text.strip()
    if not cleaned:
        return []
    if len(cleaned) <= max_chars:
        return [cleaned]

    chunks: list[str] = []
    start = 0
    length = len(cleaned)

    while start < length:
        end = min(start + max_chars, length)
        if end < length:
            split_at = cleaned.rfind(". ", start + max_chars // 2, end)
            if split_at != -1:
                end = split_at + 1
            else:
                space_at = cleaned.rfind(" ", start + max_chars // 2, end)
                if space_at != -1:
                    end = space_at

        chunk = cleaned[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end >= length:
            break
        start = max(start + 1, end - overlap_chars)

    return chunks


def _combine_chunk_notes(notes_list: list[GeminiChunkNotes]) -> str:
    """Format intermediate chunk notes into a consolidated synthesis input."""
    blocks: list[str] = []
    for idx, notes in enumerate(notes_list, start=1):
        facts = "\n".join(f"- {fact}" for fact in notes.key_facts)
        topics = ", ".join(notes.topics)
        concepts = ", ".join(notes.concepts) if notes.concepts else "None"
        blocks.append(
            f"### Segment {idx}\n"
            f"Summary: {notes.chunk_summary}\n"
            f"Topics: {topics}\n"
            f"Concepts: {concepts}\n"
            f"Grounded Facts:\n{facts}"
        )
    return "\n\n".join(blocks)


class GeminiService:
    """Reusable AI orchestration service backed by Google Gemini."""

    def __init__(self, client: GeminiClient | None = None) -> None:
        self._client = client

    def _get_client(self) -> GeminiClient:
        if self._client is None:
            self._client = GeminiClient()
        return self._client

    def analyze_transcript(
        self,
        segments: list[TranscriptSegment],
        preferred_language: SupportedLanguage = "en",
    ) -> ChunkedAnalysisResult:
        """Summarize transcript segments (using map-reduce chunking when long)."""
        settings = get_settings()
        client = self._get_client()

        chunks = chunk_timestamped_segments(
            segments=segments,
            max_chars=settings.gemini_chunk_chars,
            overlap_segments=settings.gemini_chunk_overlap_segments,
        )

        if len(chunks) <= 1:
            single_text = chunks[0] if chunks else ""
            analysis = client.generate_full_analysis(
                source_text=single_text,
                preferred_language=preferred_language,
                is_chunk_notes=False,
            )
            return ChunkedAnalysisResult(
                analysis=analysis,
                model_used=client.model_name,
                was_chunked=False,
                chunk_count=1,
            )

        chunk_notes = [
            client.summarize_chunk(
                chunk_text=chunk,
                chunk_index=idx,
                total_chunks=len(chunks),
            )
            for idx, chunk in enumerate(chunks, start=1)
        ]
        consolidated_notes = _combine_chunk_notes(chunk_notes)

        analysis = client.generate_full_analysis(
            source_text=consolidated_notes,
            preferred_language=preferred_language,
            is_chunk_notes=True,
        )
        return ChunkedAnalysisResult(
            analysis=analysis,
            model_used=client.model_name,
            was_chunked=True,
            chunk_count=len(chunks),
        )

    def generate_quiz(
        self,
        transcript_text: str,
        language: SupportedLanguage = "en",
        num_questions: int = 5,
    ) -> ChunkedQuizResult:
        """Generate validated MCQs from plain transcript text (chunked if long)."""
        settings = get_settings()
        client = self._get_client()

        chunks = chunk_plain_text(
            text=transcript_text,
            max_chars=settings.gemini_chunk_chars,
        )

        if len(chunks) <= 1:
            output = client.generate_quiz(
                source_text=chunks[0] if chunks else transcript_text,
                language=language,
                num_questions=num_questions,
                is_chunk_notes=False,
            )
            was_chunked = False
            chunk_count = 1
        else:
            chunk_notes = [
                client.summarize_chunk(
                    chunk_text=chunk,
                    chunk_index=idx,
                    total_chunks=len(chunks),
                )
                for idx, chunk in enumerate(chunks, start=1)
            ]
            consolidated_notes = _combine_chunk_notes(chunk_notes)
            output = client.generate_quiz(
                source_text=consolidated_notes,
                language=language,
                num_questions=num_questions,
                is_chunk_notes=True,
            )
            was_chunked = True
            chunk_count = len(chunks)

        questions = [
            QuizQuestion(
                id=f"q-{idx}",
                question=item.question,
                options=item.options,
                correct_answer=item.correct_answer,
                correct_index=item.correct_index,
                explanation=item.explanation,
            )
            for idx, item in enumerate(output.questions, start=1)
        ]

        return ChunkedQuizResult(
            questions=questions,
            model_used=client.model_name,
            was_chunked=was_chunked,
            chunk_count=chunk_count,
        )
