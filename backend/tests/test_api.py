"""Unit and endpoint tests for the ClipBrief FastAPI backend."""

import os
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient
from google.genai import errors as genai_errors
from youtube_transcript_api import (
    AgeRestricted,
    NoTranscriptFound,
    TranscriptsDisabled,
    VideoUnavailable,
    VideoUnplayable,
)

from app.ai.gemini_client import (
    GeminiAnalysisOutput,
    GeminiChunkNotes,
    GeminiClient,
    GeminiQuizOutput,
)
from app.core.exceptions import (
    AIRateLimitError,
    AIServiceError,
    AIServiceUnavailableError,
    AIValidationError,
    InvalidYouTubeUrlError,
    MissingApiKeyError,
    TranscriptDisabledError,
    TranscriptNotFoundError,
    UnsupportedLanguageError,
    VideoRestrictedError,
    VideoUnavailableError,
)
from app.main import app
from app.schemas.summarize import (
    ImportantConcept,
    SummarySection,
    TranscriptSegment,
)
from app.services.gemini_service import (
    GeminiService,
    chunk_plain_text,
    chunk_timestamped_segments,
)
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


def _sample_valid_analysis() -> GeminiAnalysisOutput:
    """Build a complete, valid GeminiAnalysisOutput fixture."""
    return GeminiAnalysisOutput(
        short_english_summary="Production AI agents rely on bounded workflows and strict tool schemas.",
        detailed_english_summary=(
            "This talk explains why open-ended agent loops degrade across multi-step tasks. "
            "Small errors compound quickly without validation.\n\n"
            "Reliable systems pair typed tool schemas with trace-based regression evaluations."
        ),
        tamil_summary="நம்பகமான AI ஏஜென்ட்கள் வரையறுக்கப்பட்ட பணிப்பாய்வுகள் மற்றும் கடுமையான கருவி திட்டங்களின் மூலம் சிறப்பாக செயல்படுகின்றன.",
        detailed_tamil_summary=(
            "இந்த உரை, பல படி பணிகளில் கட்டுப்பாடற்ற AI ஏஜென்ட் செயல்பாடுகள் ஏன் "
            "சிக்கல்களை உருவாக்குகின்றன என்பதை விளக்குகிறது. சரிபார்ப்பு இல்லாமல் "
            "சிறிய பிழைகள் வேகமாக பெருகுகின்றன.\n\n"
            "நம்பகமான அமைப்புகள் வகைப்படுத்தப்பட்ட கருவி ஒப்பந்தங்களையும் "
            "தடம் சார்ந்த பின்னடைவு மதிப்பீடுகளையும் பயன்படுத்துகின்றன."
        ),
        sections=[
            SummarySection(
                heading="Bounded Workflows",
                content="Use explicit state transitions and max-step limits.",
            ),
            SummarySection(
                heading="Typed Tool Contracts",
                content="Return actionable schema validation errors back to the model.",
            ),
            SummarySection(
                heading="Trace Evaluations",
                content="Convert failing production traces into regression tests.",
            ),
        ],
        key_points=[
            {
                "timestamp": "00:12",
                "title": "Limit autonomous step counts",
                "description": "Unconstrained chains compound errors after a few steps.",
                "tag": "Architecture",
            },
            {
                "timestamp": "01:05",
                "title": "Validate tool arguments",
                "description": "Typed schemas allow the model to fix bad calls.",
                "tag": "Tooling",
            },
            {
                "timestamp": "02:15",
                "title": "Separate working memory",
                "description": "Keep context focused on the active task state.",
                "tag": "Memory",
            },
            {
                "timestamp": "03:40",
                "title": "Gate mutating actions",
                "description": "Require confirmation before irreversible database writes.",
                "tag": "Safety",
            },
            {
                "timestamp": "04:50",
                "title": "Build regression eval suites",
                "description": "Replay production failure traces on prompt updates.",
                "tag": "Evaluation",
            },
        ],
        main_topics=[
            "Agent reliability",
            "Tool schema design",
            "Memory management",
            "Trace-driven evaluation",
        ],
        important_concepts=[
            ImportantConcept(
                name="Bounded State Machine",
                explanation="Constraining agent transitions to deterministic states with step budgets.",
            ),
            ImportantConcept(
                name="Trace Regression Suite",
                explanation="Golden test dataset curated from real failing agent traces.",
            ),
        ],
        quiz=[
            {
                "question": f"Sample grounded question {i}?",
                "options": [
                    f"Correct option {i}",
                    f"Distractor A {i}",
                    f"Distractor B {i}",
                    f"Distractor C {i}",
                ],
                "correct_index": 0,
                "correct_answer": f"Correct option {i}",
                "explanation": f"Directly stated in segment {i} of the transcript.",
            }
            for i in range(1, 6)
        ],
    )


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

        with self.assertRaises(UnsupportedLanguageError):
            fetch_youtube_transcript("aircAruvnKk", preferred_language="fr", api_client=mock_api)

        # Non-EN/TA non-translatable captions (e.g. Korean auto-generated) fall back cleanly for Gemini translation
        ko_only = _make_track(
            "Korean (auto-generated)",
            "ko",
            [("안녕하세요", 0.0, 2.0)],
            is_generated=True,
            is_translatable=False,
        )
        mock_api.list.side_effect = None
        mock_api.list.return_value = [ko_only]
        ko_result = fetch_youtube_transcript("aircAruvnKk", preferred_language="en", api_client=mock_api)
        self.assertEqual(ko_result.transcript_language_code, "ko")
        self.assertEqual(ko_result.full_text, "안녕하세요")

        empty_en = _make_track("English", "en", [("   ", 0.0, 1.0)])
        mock_api.list.return_value = [empty_en]
        with self.assertRaises(TranscriptNotFoundError):
            fetch_youtube_transcript("aircAruvnKk", preferred_language="en", api_client=mock_api)


class TestGeminiIntegrationAndChunking(unittest.TestCase):
    """Tests for transcript chunking, Gemini error handling, and response validation."""

    def test_chunk_timestamped_segments_preserves_all_segments(self) -> None:
        segments = [
            TranscriptSegment(
                id=f"seg-{i}",
                timestamp=format_timestamp(i * 10),
                seconds=i * 10,
                start=float(i * 10),
                duration=9.0,
                text=f"Segment {i} discusses deterministic workflows and schema checks.",
            )
            for i in range(1, 30)
        ]

        chunks = chunk_timestamped_segments(segments, max_chars=400, overlap_segments=1)
        self.assertGreater(len(chunks), 1)
        joined = "\n".join(chunks)
        for seg in segments:
            self.assertIn(f"Segment {seg.id.split('-')[1]} discusses", joined)

    def test_chunk_plain_text_preserves_full_content(self) -> None:
        sentences = [f"Sentence number {i} explains a distinct architecture concept." for i in range(1, 50)]
        full_text = " ".join(sentences)
        chunks = chunk_plain_text(full_text, max_chars=500, overlap_chars=50)
        self.assertGreater(len(chunks), 1)
        merged = " ".join(chunks)
        for i in range(1, 50):
            self.assertIn(f"Sentence number {i} explains", merged)

    def test_gemini_service_uses_map_reduce_for_long_transcripts(self) -> None:
        segments = [
            TranscriptSegment(
                id=f"seg-{i}",
                timestamp=format_timestamp(i * 15),
                seconds=i * 15,
                start=float(i * 15),
                duration=10.0,
                text="Long lecture segment content " * 40,
            )
            for i in range(1, 12)
        ]

        mock_client = MagicMock()
        mock_client.model_name = "gemini-2.5-pro"
        mock_client.summarize_chunk.return_value = GeminiChunkNotes(
            chunk_summary="Grounded summary of this chunk.",
            key_facts=["[00:15] Key fact one."],
            topics=["Architecture"],
            concepts=["Bounded state"],
        )
        mock_client.generate_full_analysis.return_value = _sample_valid_analysis()

        service = GeminiService(client=mock_client)
        with patch.dict(os.environ, {"GEMINI_CHUNK_CHARS": "2500"}, clear=False):
            result = service.analyze_transcript(segments, preferred_language="en")

        self.assertTrue(result.was_chunked)
        self.assertGreater(result.chunk_count, 1)
        self.assertEqual(result.model_used, "gemini-2.5-pro")
        self.assertEqual(mock_client.summarize_chunk.call_count, result.chunk_count)
        mock_client.generate_full_analysis.assert_called_once()
        self.assertTrue(mock_client.generate_full_analysis.call_args.kwargs["is_chunk_notes"])

    @patch("app.ai.gemini_client.genai.Client")
    def test_gemini_client_reads_env_model_and_maps_rate_limit(
        self, mock_genai_client_cls: MagicMock
    ) -> None:
        mock_models = MagicMock()
        mock_models.generate_content.side_effect = genai_errors.APIError(
            429,
            {"error": {"message": "Quota exceeded", "status": "RESOURCE_EXHAUSTED"}},
        )
        mock_genai_client_cls.return_value.models = mock_models

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-fake-key-123", "GEMINI_MODEL": "gemini-2.5-pro"},
            clear=False,
        ):
            client = GeminiClient()
            self.assertEqual(client.model_name, "gemini-2.5-pro")
            with self.assertRaises(AIRateLimitError):
                client.generate_full_analysis("Transcript body", preferred_language="en")

    @patch("app.ai.gemini_client.genai.Client")
    def test_gemini_client_rejects_invalid_ai_json_output(
        self, mock_genai_client_cls: MagicMock
    ) -> None:
        mock_models = MagicMock()
        # Return only 2 key_points and 1 quiz item (violates 5-10 key points and 5 MCQs)
        mock_models.generate_content.return_value = SimpleNamespace(
            parsed=None,
            text='{"short_english_summary":"Hi","detailed_english_summary":"Detail","tamil_summary":"தமிழ்","detailed_tamil_summary":"விரிவான தமிழ்","sections":[],"key_points":[],"main_topics":[],"important_concepts":[],"quiz":[]}',
        )
        mock_genai_client_cls.return_value.models = mock_models

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-fake-key-123"},
            clear=False,
        ):
            client = GeminiClient()
            with self.assertRaises(AIValidationError):
                client.generate_full_analysis("Transcript body", preferred_language="en")

    def test_gemini_analysis_output_rejects_duplicate_mcq_options(self) -> None:
        payload = _sample_valid_analysis().model_dump()
        payload["quiz"][0]["options"] = ["Same", "Same", "Option C", "Option D"]
        payload["quiz"][0]["correct_answer"] = "Same"
        with self.assertRaises(Exception):
            GeminiAnalysisOutput.model_validate(payload)

    @patch("app.ai.gemini_client.time.sleep")
    @patch("app.ai.gemini_client.genai.Client")
    def test_gemini_client_retries_transient_503_and_succeeds(
        self, mock_genai_client_cls: MagicMock, mock_sleep: MagicMock
    ) -> None:
        transient_503 = genai_errors.APIError(
            503,
            {"error": {"message": "High demand", "status": "UNAVAILABLE"}},
        )
        valid = _sample_valid_analysis()
        mock_models = MagicMock()
        mock_models.generate_content.side_effect = [
            transient_503,
            SimpleNamespace(parsed=valid, text=None),
        ]
        mock_genai_client_cls.return_value.models = mock_models

        with patch.dict(
            os.environ,
            {
                "GEMINI_API_KEY": "test-fake-key-123",
                "GEMINI_MODEL": "gemini-3.5-flash-lite",
                "GEMINI_MAX_RETRIES": "2",
            },
            clear=False,
        ):
            client = GeminiClient()
            result = client.generate_full_analysis("Transcript body", preferred_language="en")

        self.assertEqual(result.short_english_summary, valid.short_english_summary)
        self.assertEqual(mock_models.generate_content.call_count, 2)
        mock_sleep.assert_called_once()

    @patch("app.ai.gemini_client.time.sleep")
    @patch("app.ai.gemini_client.genai.Client")
    def test_gemini_client_raises_503_unavailable_after_exhausting_retries(
        self, mock_genai_client_cls: MagicMock, _mock_sleep: MagicMock
    ) -> None:
        transient_503 = genai_errors.APIError(
            503,
            {"error": {"message": "High demand", "status": "UNAVAILABLE"}},
        )
        mock_models = MagicMock()
        mock_models.generate_content.side_effect = transient_503
        mock_genai_client_cls.return_value.models = mock_models

        with patch.dict(
            os.environ,
            {
                "GEMINI_API_KEY": "test-fake-key-123",
                "GEMINI_MODEL": "gemini-3.5-flash-lite",
                "GEMINI_FALLBACK_MODELS": "",
                "GEMINI_MAX_RETRIES": "2",
            },
            clear=False,
        ):
            client = GeminiClient()
            with self.assertRaises(AIServiceUnavailableError):
                client.generate_full_analysis("Transcript body", preferred_language="en")
        self.assertEqual(mock_models.generate_content.call_count, 3)


class TestClipBriefEndpoints(unittest.TestCase):
    """Endpoint tests for status, transcript, summarization, and quizzes."""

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

    @patch("app.services.gemini_service.GeminiClient")
    @patch.object(YouTubeTranscriptService, "extract")
    def test_summarize_success_returns_all_required_sections(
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
        mock_client.model_name = "gemini-3.5-flash-lite"
        mock_client.generate_full_analysis.return_value = _sample_valid_analysis()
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
        self.assertEqual(data["video"]["model_used"], "gemini-3.5-flash-lite")
        self.assertTrue(data["summary"]["short_english_summary"])
        self.assertTrue(data["summary"]["detailed_english_summary"])
        self.assertTrue(data["summary"]["tamil_summary"])
        self.assertTrue(data["summary"]["detailed_tamil_summary"])
        self.assertEqual(len(data["key_points"]), 5)
        self.assertEqual(len(data["main_topics"]), 4)
        self.assertEqual(len(data["important_concepts"]), 2)
        self.assertEqual(len(data["quiz"]), 5)
        self.assertEqual(len(data["quiz"][0]["options"]), 4)
        self.assertEqual(
            data["quiz"][0]["correct_answer"],
            data["quiz"][0]["options"][data["quiz"][0]["correct_index"]],
        )

    def test_generate_quiz_validation_errors(self) -> None:
        too_short = self.client.post(
            "/api/generate-quiz",
            json={"transcript": "Too short.", "language": "en", "num_questions": 5},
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

    @patch("app.services.gemini_service.GeminiClient")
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

    @patch("app.services.gemini_service.GeminiClient")
    def test_generate_quiz_success(self, mock_gemini_cls: MagicMock) -> None:
        mock_client = MagicMock()
        mock_client.model_name = "gemini-3.5-flash-lite"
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
                    "correct_answer": "Bounded state workflows",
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
        self.assertEqual(data["model_used"], "gemini-3.5-flash-lite")
        self.assertEqual(data["total_questions"], 1)
        self.assertEqual(data["questions"][0]["id"], "q-1")
        self.assertEqual(data["questions"][0]["correct_answer"], "Bounded state workflows")


if __name__ == "__main__":
    unittest.main()
