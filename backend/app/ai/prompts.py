"""Prompt builders for Gemini summarization and MCQ generation."""

from app.schemas.summarize import SupportedLanguage

_LANGUAGE_LABELS = {
    "en": "English",
    "ta": "Tamil (தமிழ்)",
}


def build_summary_prompt(timestamped_transcript: str, language: SupportedLanguage) -> str:
    """Create the prompt instructing Gemini to produce a structured summary and key points."""
    target_language = _LANGUAGE_LABELS[language]
    return f"""You are an expert educational content analyst for ClipBrief.
Analyze the following timestamped YouTube video transcript and write the output strictly in {target_language}.

Requirements:
1. tldr: A concise 1-2 sentence executive takeaway capturing the main thesis.
2. overview: A clear 1-paragraph summary (3-5 sentences) covering the core argument and context.
3. sections: Exactly 3 focused topic breakdown objects with a short heading and 2-3 sentence content.
4. key_points: Between 4 and 6 key takeaways. Each must include:
   - timestamp: An accurate MM:SS or HH:MM:SS timestamp grounded in the transcript below.
   - title: A short, crisp title (3-8 words).
   - description: A 1-2 sentence explanation.
   - tag: A 1-word category label (in {target_language} or English technical term).

Keep every claim strictly grounded in the provided transcript. Do not invent facts.

Transcript:
{timestamped_transcript}
"""


def build_quiz_prompt(
    transcript_text: str, language: SupportedLanguage, num_questions: int
) -> str:
    """Create the prompt instructing Gemini to generate MCQs from a transcript."""
    target_language = _LANGUAGE_LABELS[language]
    return f"""You are an instructional designer creating comprehension checks for ClipBrief.
Based ONLY on the transcript below, generate {num_questions} multiple-choice questions strictly in {target_language}.

Requirements for every question:
1. question: Clear, specific question testing understanding of concepts from the transcript.
2. options: Exactly 4 plausible answer choices (no letter prefixes like "A." or "1.").
3. correct_index: Zero-based integer index (0, 1, 2, or 3) of the single correct option.
4. explanation: A concise 1-2 sentence explanation citing why the answer is correct based on the transcript.

Transcript:
{transcript_text}
"""
