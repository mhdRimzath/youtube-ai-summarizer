"""Prompt builders for grounded Gemini chunking, summarization, and MCQ generation."""

from app.schemas.summarize import SupportedLanguage

_LANGUAGE_LABELS = {
    "en": "English",
    "ta": "Tamil (தமிழ்)",
}


def build_chunk_notes_prompt(
    chunk_text: str, chunk_index: int, total_chunks: int
) -> str:
    """Create a prompt that extracts strictly transcript-grounded notes for one chunk."""
    return f"""You are an analytical assistant extracting factual notes from part {chunk_index} of {total_chunks} of a YouTube transcript.

Strict grounding rules:
- Use ONLY facts, concepts, claims, and timestamps explicitly present in this transcript chunk.
- Do NOT invent external facts, examples, or conclusions not stated in the text.
- Preserve accurate MM:SS or HH:MM:SS timestamps from the transcript lines.

Extract:
1. chunk_summary: A concise 3-5 sentence factual summary of what is discussed in this segment.
2. key_facts: 4 to 8 bullet-style factual statements with their exact timestamp (e.g. "[04:12] ...").
3. topics: Main topics covered in this chunk.
4. concepts: Important technical terms or concepts defined or explained in this chunk.

Transcript Chunk ({chunk_index}/{total_chunks}):
{chunk_text}
"""


def build_full_analysis_prompt(
    source_text: str,
    preferred_language: SupportedLanguage,
    is_chunk_notes: bool = False,
) -> str:
    """Create the synthesis prompt for English and Tamil summaries plus a study brief."""
    detail_language = _LANGUAGE_LABELS[preferred_language]
    source_kind = "consolidated transcript chunk notes" if is_chunk_notes else "timestamped YouTube transcript"

    return f"""You are an expert educational content analyst for ClipBrief.
Analyze the following {source_kind} and generate a complete, structured study brief.

CRITICAL GROUNDING RULE:
- Every summary sentence, key point, topic, concept, and quiz question MUST be strictly supported by the provided transcript content.
- If the transcript is in another language (such as Korean, Spanish, or Hindi), translate its meaning accurately into the requested output languages without adding outside facts.
- Do NOT add outside knowledge, assumptions, or unstated facts.

Generate all of the following fields:
1. short_english_summary: A concise 2-3 sentence summary in English capturing the core takeaway.
2. detailed_english_summary: A comprehensive, well-structured multi-paragraph summary in English (2-3 paragraphs) covering the main arguments, examples, and conclusions from the transcript.
3. tamil_summary: A concise 2-3 sentence summary in natural Tamil (தமிழ்) capturing the core takeaway.
4. detailed_tamil_summary: A comprehensive, well-structured multi-paragraph summary in natural Tamil (தமிழ்), equivalent in detail to detailed_english_summary, covering the main arguments, examples, and conclusions from the transcript.
5. sections: Exactly 3 focused topic breakdown sections (heading and 2-3 sentence content) written in {detail_language}.
6. key_points: Between 5 and 10 important key points (written in {detail_language}). Each must include:
   - timestamp: Accurate MM:SS or HH:MM:SS timestamp from the source.
   - title: Crisp 3-8 word title.
   - description: 1-2 sentence explanation grounded in the transcript.
   - tag: A short 1-word category tag.
7. main_topics: 3 to 6 concise topic names representing the primary themes discussed (written in {detail_language}).
8. important_concepts: 3 to 6 important concepts or terms explained in the transcript, each with `name` and a short transcript-grounded `explanation` (written in {detail_language}).
9. quiz: Exactly 5 multiple-choice questions (written in {detail_language}) testing comprehension of the transcript. Each MCQ must include:
   - question: Clear question grounded in the transcript.
   - options: Exactly 4 distinct answer choices (no "A." / "1." prefixes).
   - correct_index: Zero-based integer index (0, 1, 2, or 3) of the correct option.
   - correct_answer: Exact text matching options[correct_index].
   - explanation: Short 1-2 sentence explanation citing the transcript fact.

Source Content:
{source_text}
"""

def build_quiz_prompt(
    source_text: str,
    language: SupportedLanguage,
    num_questions: int,
    is_chunk_notes: bool = False,
) -> str:
    """Create the prompt instructing Gemini to generate grounded MCQs from transcript content."""
    target_language = _LANGUAGE_LABELS[language]
    source_kind = "consolidated transcript notes" if is_chunk_notes else "transcript"

    return f"""You are an instructional designer creating comprehension checks for ClipBrief.
Based ONLY on the {source_kind} below, generate exactly {num_questions} multiple-choice questions strictly in {target_language}.

CRITICAL GROUNDING RULE:
- Do NOT generate questions or explanations that rely on information outside the provided text.

Requirements for every question:
1. question: Clear, specific question testing understanding of the transcript.
2. options: Exactly 4 distinct, plausible answer choices (without "A." or "1." prefixes).
3. correct_index: Zero-based integer index (0, 1, 2, or 3) of the single correct option.
4. correct_answer: Exact string matching options[correct_index].
5. explanation: A short 1-2 sentence explanation grounded directly in the transcript.

Source Content:
{source_text}
"""
