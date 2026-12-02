"""Unit and endpoint tests for the ClipBrief FastAPI backend."""

import os
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient
from youtube_transcript_api import (
    AgeRestricted,
    NoTranscriptFound,
    TranscriptsDisabled,
    VideoUnavailable,
    VideoUnplayable,
)

from app.ai.gemini_client import GeminiQuizOutput, GeminiSummaryOutput
from app.core.exceptions import (
    AIServiceError,
    InvalidYouTubeUrlError,
    TranscriptDisabledError,
    TranscriptNotFoundError,
    UnsupportedLanguageError,
    VideoRestrictedError,
    VideoUnavailableError,
)
from app.main import app
from app.schemas.summarize import SummarySection, TranscriptSegment
from app.services.transcript_service import YouTubeTranscriptService
from app.transcript.youtube_transcript import (
    TranscriptExtractionResult,
    extract_video_id,
    fetch_youtube_transcript,
    format_timestamp,
)


def _make_track(
    language: str,
    language_code: str,
    snippets: list[tuple[str, float, float]] | None = None,
    is_generated: bool = False,
    is_translatable: bool = False,
):
    """Build a fake youtube_transcript_api Track object for unit testing."""
    track = MagicMock()
    track.language = language
    track.language_code = language_code
    track.is_generated = is_generated
    track.is_translatable = is_translatable

    raw_snippets = [
        SimpleNamespace(text=text, start=start, duration=duration)
        for text, start, duration in (snippets or [])
    ]
    track.fetch.return_value = raw_snippets

    def _translate(target_code: str):
        translated = MagicMock()
        translated.language = "Tamil" if target_code == "ta" else "English"
        translated.language_code = target_code
        translated.is_generated = is_generated
        translated.is_translatable = False
        translated.fetch.return_value = raw_snippets
        return translated

    track.translate.side_effect = _translate
    return track


class TestYouTubeTranscriptExtraction(unittest.TestCase):
    """Tests for URL parsing, caption selection, timestamps, and error handling."""

    def test_extract_video_id_all_supported_formats(self) -> None:
        self.assertEqual(
            extract_video_id("https://www.youtube.com/watch?v=aircAruvnKk"),
            "aircAruvnKk",
        )
        self.assertEqual(
            extract_video_id("http://m.youtube.com/watch?v=aircAruvnKk&t=120s"),
            "aircAruvnKk",
        )
        self.assertEqual(
            extract_video_id("www.youtube.com/watch?v=aircAruvnKk"),
            "aircAruvnKk",
        )
        self.assertEqual(
            extract_video_id("https://youtu.be/aircAruvnKk?si=abc123&t=45"),
            "aircAruvnKk",
        )
        self.assertEqual(
            extract_video_id("https://youtube.com/shorts/0sOvCWFmrtA"),
            "0sOvCWFmrtA",
        )
        self.assertEqual(
            extract_video_id("https://www.youtube.com/embed/U3aXWizDbQ4"),
            "U3aXWizDbQ4",
        )
        self.assertEqual(
            extract_video_id("https://www.youtube-nocookie.com/embed/U3aXWizDbQ4"),
            "U3aXWizDbQ4",
        )

    def test_extract_video_id_rejects_invalid_urls(self) -> None:
        for invalid in [
            "",
            "   ",
            "https://example.com/video/123",
            "https://www.youtube.com/watch?v=short",
            "https://vimeo.com/123456789",
        ]:
            with self.assertRaises(InvalidYouTubeUrlError):
                extract_video_id(invalid)

    def test_format_timestamp(self) -> None:
        self.assertEqual(format_timestamp(0), "00:00")
        self.assertEqual(format_timestamp(135.7), "02:15")
        self.assertEqual(format_timestamp(3665), "01:01:05")

    def test_prefers_manual_tamil_captions_and_preserves_timestamps(self) -> None:
        auto_ta = _make_track(
            "Tamil (auto-generated)",
            "ta",
            [("Auto text", 0.0, 2.0)],
            is_generated=True,
        )
        manual_ta = _make_track(
            "Tamil",
            "ta-IN",
            [("வணக்கம்", 1.5, 3.25), ("நன்றி\nவருக", 65.2, 4.0)],
            is_generated=False,
        )
        manual_en = _make_track(
            "English",
            "en",
            [("Hello", 0.0, 2.0)],
            is_generated=False,
        )

        mock_api = MagicMock()
        mock_api.list.return_value = [auto_ta, manual_en, manual_ta]

        result = fetch_youtube_transcript(
            "https://youtu.be/aircAruvnKk",
            preferred_language="ta",
            api_client=mock_api,
        )

        self.assertEqual(result.video_id, "aircAruvnKk")
        self.assertEqual(result.transcript_language_code, "ta-IN")
        self.assertFalse(result.is_generated)
        self.assertEqual(len(result.available_captions), 3)
        self.assertEqual(len(result.segments), 2)
        self.assertEqual(result.segments[0].timestamp, "00:01")
        self.assertEqual(result.segments[0].start, 1.5)
        self.assertEqual(result.segments[0].duration, 3.25)
        self.assertEqual(result.segments[1].timestamp, "01:05")
        self.assertEqual(result.segments[1].text, "நன்றி வருக")
        self.assertEqual(result.full_text, "வணக்கம் நன்றி வருக")

    def test_falls_back_to_english_when_tamil_missing(self) -> None:
        manual_en = _make_track(
            "English (United States)",
            "en-US",
            [("Welcome everyone", 12.0, 3.5)],
            is_generated=False,
        )
        mock_api = MagicMock()
        mock_api.list.return_value = [manual_en]

        result = fetch_youtube_transcript(
            "https://www.youtube.com/shorts/0sOvCWFmrtA",
            preferred_language="ta",
            api_client=mock_api,
        )
        self.assertEqual(result.transcript_language_code, "en-US")
        self.assertEqual(result.segments[0].timestamp, "00:12")

    def test_translates_translatable_track_when_en_ta_absent(self) -> None:
        es_track = _make_track(
            "Spanish",
            "es",
            [("Hola mundo", 4.0, 2.5)],
            is_generated=False,
            is_translatable=True,
        )
        mock_api = MagicMock()
        mock_api.list.return_value = [es_track]

        result = fetch_youtube_transcript(
            "https://www.youtube.com/embed/U3aXWizDbQ4",
            preferred_language="en",
            api_client=mock_api,
        )
        es_track.translate.assert_called_once_with("en")
        self.assertEqual(result.transcript_language, "English")
        self.assertEqual(result.transcript_language_code, "en")

    def test_error_mappings_for_all_failure_modes(self) -> None:
        mock_api = MagicMock()

        mock_api.list.side_effect = VideoUnavailable("aircAruvnKk")
        with self.assertRaises(VideoUnavailableError):
            fetch_youtube_transcript("aircAruvnKk", api_client=mock_api)

        mock_api.list.side_effect = TranscriptsDisabled("aircAruvnKk")
        with self.assertRaises(TranscriptDisabledError):
            fetch_youtube_transcript("aircAruvnKk", api_client=mock_api)

        mock_api.list.side_effect = NoTranscriptFound("aircAruvnKk", ["en"], {})
        with self.assertRaises(TranscriptNotFoundError):
            fetch_youtube_transcript("aircAruvnKk", api_client=mock_api)

        mock_api.list.side_effect = AgeRestricted("aircAruvnKk")
        with self.assertRaises(VideoRestrictedError):
            fetch_youtube_transcript("aircAruvnKk", api_client=mock_api)

        mock_api.list.side_effect = VideoUnplayable("aircAruvnKk", "Private video", [])
        with self.assertRaises(VideoRestrictedError):
            fetch_youtube_transcript("aircAruvnKk", api_client=mock_api)

        # Unsupported language: request
        with self.assertRaises(UnsupportedLanguageError):
            fetch_youtube_transcript("aircAruvnKk", preferred_language="fr", api_client=mock_api)

        # Unsupported language: non-translatable non-EN/TA captions only
        ja_only = _make_track("Japanese", "ja", [("こんにちは", 0.0, 2.0)], is_translatable=False)
        mock_api.list.side_effect = None
        mock_api.list.return_value = [ja_only]
        with self.assertRaises(UnsupportedLanguageError):
            fetch_youtube_transcript("aircAruvnKk", preferred_language="en", api_client=mock_api)

        # Empty snippets never pretend success
        empty_en = _make_track("English", "en", [("   ", 0.0, 1.0)])
        mock_api.list.return_value = [empty_en]
        with self.assertRaises(TranscriptNotFoundError):
            fetch_youtube_transcript("aircAruvnKk", preferred_language="en", api_client=mock_api)


class TestClipBriefEndpoints(unittest.TestCase):
    """Endpoint tests for /, /health, /api/transcript, /api/summarize, and /api/generate-quiz."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def test_root_status(self) -> None:
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["status"], "running")
        self.assertEqual(body["health"], "/health")

    def test_health_check(self) -> None:
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["status"], "ok")
        self.assertIn("gemini_configured", body)

        alias_response = self.client.get("/api/health")
        self.assertEqual(alias_response.status_code, 200)

    def test_cors_headers_for_frontend_origin(self) -> None:
        response = self.client.options(
            "/api/summarize",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:5173",
        )

    @patch.object(YouTubeTranscriptService, "extract")
    def test_transcript_endpoint_success(self, mock_extract: MagicMock) -> None:
        mock_extract.return_value = TranscriptExtractionResult(
            video_id="aircAruvnKk",
            canonical_url="https://www.youtube.com/watch?v=aircAruvnKk",
            thumbnail_url="https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg",
            duration="01:10",
            duration_seconds=70,
            transcript_language="English",
            transcript_language_code="en",
            is_generated=False,
            available_captions=[],
            segments=[
                TranscriptSegment(
                    id="seg-1",
                    timestamp="00:05",
                    seconds=5,
                    start=5.0,
                    duration=3.0,
                    text="Introduction to neural networks.",
                )
            ],
            full_text="Introduction to neural networks.",
        )

        response = self.client.post(
            "/api/transcript",
            json={
                "url": "https://www.youtube.com/embed/aircAruvnKk",
                "preferred_language": "en",
            },
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["video_id"], "aircAruvnKk")
        self.assertEqual(body["segments"][0]["timestamp"], "00:05")
        self.assertEqual(body["segments"][0]["start"], 5.0)

    @patch.object(YouTubeTranscriptService, "extract")
    def test_transcript_endpoint_restricted_video_returns_403(
        self, mock_extract: MagicMock
    ) -> None:
        mock_extract.side_effect = VideoRestrictedError(
            "This YouTube video is private or restricted."
        )
        response = self.client.post(
            "/api/transcript",
            json={
                "url": "https://youtu.be/aircAruvnKk",
                "preferred_language": "en",
            },
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["error_code"], "video_restricted")

    def test_summarize_validation_errors(self) -> None:
        bad_lang = self.client.post(
            "/api/summarize",
            json={
                "url": "https://www.youtube.com/watch?v=aircAruvnKk",
                "language": "fr",
            },
        )
        self.assertEqual(bad_lang.status_code, 422)

        bad_url = self.client.post(
            "/api/summarize",
            json={"url": "https://notyoutube.com/watch?v=123", "language": "en"},
        )
        self.assertEqual(bad_url.status_code, 422)
        self.assertEqual(bad_url.json()["error_code"], "invalid_youtube_url")

    @patch.object(YouTubeTranscriptService, "extract")
    def test_summarize_transcript_disabled_returns_404(
        self, mock_extract: MagicMock
    ) -> None:
        mock_extract.side_effect = TranscriptDisabledError()
        response = self.client.post(
            "/api/summarize",
            json={
                "url": "https://www.youtube.com/watch?v=aircAruvnKk",
                "language": "en",
            },
        )
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["error_code"], "transcripts_disabled")

    @patch.object(YouTubeTranscriptService, "extract")
    def test_summarize_missing_api_key_returns_503(
        self, mock_extract: MagicMock
    ) -> None:
        mock_extract.return_value = TranscriptExtractionResult(
            video_id="aircAruvnKk",
            canonical_url="https://www.youtube.com/watch?v=aircAruvnKk",
            thumbnail_url="https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg",
            duration="02:15",
            duration_seconds=135,
            transcript_language="English",
            transcript_language_code="en",
            is_generated=False,
            available_captions=[],
            segments=[
                TranscriptSegment(
                    id="seg-1",
                    timestamp="00:10",
                    seconds=10,
                    start=10.0,
                    duration=4.0,
                    text="Neural networks learn representations through layered transformations.",
                )
            ],
            full_text="Neural networks learn representations through layered transformations.",
        )

        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}, clear=False):
            response = self.client.post(
                "/api/summarize",
                json={
                    "url": "https://www.youtube.com/watch?v=aircAruvnKk",
                    "language": "en",
                },
            )
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["error_code"], "missing_api_key")

    @patch("app.services.summary_service.GeminiClient")
    @patch.object(YouTubeTranscriptService, "extract")
    def test_summarize_success_tamil(
        self, mock_extract: MagicMock, mock_gemini_cls: MagicMock
    ) -> None:
        mock_extract.return_value = TranscriptExtractionResult(
            video_id="aircAruvnKk",
            canonical_url="https://www.youtube.com/watch?v=aircAruvnKk",
            thumbnail_url="https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg",
            duration="05:00",
            duration_seconds=300,
            transcript_language="English",
            transcript_language_code="en",
            is_generated=False,
            available_captions=[],
            segments=[
                TranscriptSegment(
                    id="seg-1",
                    timestamp="00:12",
                    seconds=12,
                    start=12.0,
                    duration=3.5,
                    text="Welcome to this deep dive on building reliable AI agents.",
                )
            ],
            full_text="Welcome to this deep dive on building reliable AI agents.",
        )

        mock_client = MagicMock()
        mock_client.generate_summary.return_value = GeminiSummaryOutput(
            tldr="நம்பகமான AI ஏஜென்ட்கள் வரையறுக்கப்பட்ட பணிப்பாய்வுகளில் சிறப்பாக செயல்படுகின்றன.",
            overview="இந்த காணொளி AI ஏஜென்ட் கட்டமைப்புகளை விளக்குகிறது.",
            sections=[
                SummarySection(
                    heading="பணிப்பாய்வு வடிவமைப்பு",
                    content="நிலையான திட்டங்கள் பிழைகளைக் குறைக்கின்றன.",
                )
            ],
            key_points=[
                {
                    "timestamp": "00:12",
                    "title": "கட்டமைக்கப்பட்ட கருவிகள்",
                    "description": "கருவி உள்ளீடுகளைச் சரிபார்க்கவும்.",
                    "tag": "கட்டமைப்பு",
                }
            ],
        )
        mock_gemini_cls.return_value = mock_client

        response = self.client.post(
            "/api/summarize",
            json={
                "url": "https://www.youtube.com/watch?v=aircAruvnKk",
                "language": "Tamil",
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["video"]["output_language"], "ta")
        self.assertEqual(data["video"]["video_id"], "aircAruvnKk")
        self.assertEqual(len(data["key_points"]), 1)
        self.assertEqual(data["key_points"][0]["id"], "kp-1")

    def test_generate_quiz_validation_errors(self) -> None:
        too_short = self.client.post(
            "/api/generate-quiz",
            json={"transcript": "Too short.", "language": "en", "num_questions": 4},
        )
        self.assertEqual(too_short.status_code, 422)

        bad_count = self.client.post(
            "/api/generate-quiz",
            json={
                "transcript": "A" * 80,
                "language": "en",
                "num_questions": 20,
            },
        )
        self.assertEqual(bad_count.status_code, 422)

    @patch("app.services.quiz_service.GeminiClient")
    def test_generate_quiz_ai_error_returns_502(
        self, mock_gemini_cls: MagicMock
    ) -> None:
        mock_client = MagicMock()
        mock_client.generate_quiz.side_effect = AIServiceError("Upstream timeout")
        mock_gemini_cls.return_value = mock_client

        response = self.client.post(
            "/api/generate-quiz",
            json={
                "transcript": "Bounded AI workflows keep multi-step execution predictable and testable in production environments.",
                "language": "en",
                "num_questions": 2,
            },
        )
        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["error_code"], "ai_service_error")

    @patch("app.services.quiz_service.GeminiClient")
    def test_generate_quiz_success(self, mock_gemini_cls: MagicMock) -> None:
        mock_client = MagicMock()
        mock_client.generate_quiz.return_value = GeminiQuizOutput(
            questions=[
                {
                    "question": "What keeps multi-step AI agent execution reliable?",
                    "options": [
                        "Bounded state workflows",
                        "Infinite retry loops",
                        "Skipping validation",
                        "Hardcoding secrets",
                    ],
                    "correct_index": 0,
                    "explanation": "Bounded workflows prevent compounding errors across turns.",
                }
            ]
        )
        mock_gemini_cls.return_value = mock_client

        response = self.client.post(
            "/api/generate-quiz",
            json={
                "transcript": "Bounded AI workflows keep multi-step execution predictable and testable in production environments.",
                "language": "en",
                "num_questions": 1,
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["language"], "en")
        self.assertEqual(data["total_questions"], 1)
        self.assertEqual(data["questions"][0]["id"], "q-1")
        self.assertEqual(data["questions"][0]["correct_index"], 0)


if __name__ == "__main__":
    unittest.main()
