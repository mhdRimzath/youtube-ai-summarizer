"""YouTube URL parsing and transcript extraction via youtube-transcript-api."""

import re
from dataclasses import dataclass
from urllib.parse import parse_qs, urlparse

from youtube_transcript_api import (
    AgeRestricted,
    CouldNotRetrieveTranscript,
    InvalidVideoId,
    IpBlocked,
    NoTranscriptFound,
    NotTranslatable,
    PoTokenRequired,
    RequestBlocked,
    TranscriptsDisabled,
    TranslationLanguageNotAvailable,
    VideoUnavailable,
    VideoUnplayable,
    YouTubeRequestFailed,
    YouTubeTranscriptApi,
    YouTubeTranscriptApiException,
)

from app.core.exceptions import (
    InvalidYouTubeUrlError,
    TranscriptDisabledError,
    TranscriptNotFoundError,
    TranscriptRetrievalError,
    UnsupportedLanguageError,
    VideoRestrictedError,
    VideoUnavailableError,
)
from app.schemas.summarize import SupportedLanguage, TranscriptSegment, normalize_language
from app.schemas.transcript import CaptionTrackInfo

_VIDEO_ID_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{11}$")
_WHITESPACE_PATTERN = re.compile(r"\s+")
_SUPPORTED_HOSTS = {
    "youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtube-nocookie.com",
}


@dataclass(frozen=True)
class TranscriptExtractionResult:
    """Normalized transcript output from a YouTube video."""

    video_id: str
    canonical_url: str
    thumbnail_url: str
    duration: str
    duration_seconds: int
    transcript_language: str
    transcript_language_code: str
    is_generated: bool
    available_captions: list[CaptionTrackInfo]
    segments: list[TranscriptSegment]
    full_text: str


def extract_video_id(url: str) -> str:
    """Extract an 11-character YouTube video ID from standard, short, Shorts, or embed URLs."""
    if not url or not isinstance(url, str):
        raise InvalidYouTubeUrlError()

    cleaned = url.strip()
    if _VIDEO_ID_PATTERN.match(cleaned):
        return cleaned

    candidate_url = cleaned
    if "://" not in candidate_url and (
        candidate_url.startswith(("www.", "youtube.", "youtu.be", "m.youtube."))
    ):
        candidate_url = f"https://{candidate_url}"

    parsed = urlparse(candidate_url)
    host = (parsed.netloc or "").lower()
    if host.startswith("www."):
        host = host[4:]

    video_id: str | None = None
    if host == "youtu.be":
        video_id = parsed.path.lstrip("/").split("/")[0]
    elif host in _SUPPORTED_HOSTS:
        if parsed.path == "/watch":
            video_id = parse_qs(parsed.query).get("v", [None])[0]
        elif parsed.path.startswith(("/shorts/", "/embed/", "/live/", "/v/")):
            parts = [part for part in parsed.path.split("/") if part]
            if len(parts) >= 2:
                video_id = parts[1]

    if not video_id or not _VIDEO_ID_PATTERN.match(video_id):
        raise InvalidYouTubeUrlError()

    return video_id


def format_timestamp(seconds: float) -> str:
    """Format seconds into MM:SS or HH:MM:SS."""
    total_seconds = max(0, int(seconds))
    hours, remainder = divmod(total_seconds, 3600)
    minutes, secs = divmod(remainder, 60)
    if hours > 0:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    return f"{minutes:02d}:{secs:02d}"


def _clean_text(text: str) -> str:
    """Collapse erratic newlines and repeated whitespace inside captions."""
    return _WHITESPACE_PATTERN.sub(" ", text).strip()


def _matches_language_base(language_code: str, base: str) -> bool:
    """Match exact code or regional variant (e.g. 'en' matches 'en-US' or 'en-GB')."""
    normalized = (language_code or "").lower()
    return normalized == base or normalized.startswith(f"{base}-")


def _extract_caption_tracks(transcript_list) -> list[CaptionTrackInfo]:
    """Build metadata list of all available caption tracks on the video."""
    tracks: list[CaptionTrackInfo] = []
    for track in transcript_list:
        tracks.append(
            CaptionTrackInfo(
                language=getattr(track, "language", "Unknown"),
                language_code=getattr(track, "language_code", ""),
                is_generated=bool(getattr(track, "is_generated", False)),
                is_translatable=bool(getattr(track, "is_translatable", False)),
            )
        )
    return tracks


def _select_preferred_transcript(
    transcript_list, preferred_language: SupportedLanguage
):
    """Prefer English or Tamil captions; otherwise translate or fall back to any available track."""
    tracks = list(transcript_list)
    if not tracks:
        raise TranscriptNotFoundError("No captions are available for this YouTube video.")

    fallback_language: SupportedLanguage = "ta" if preferred_language == "en" else "en"
    priority_bases = [preferred_language, fallback_language]

    for base in priority_bases:
        manual_match = next(
            (
                track
                for track in tracks
                if not getattr(track, "is_generated", False)
                and _matches_language_base(getattr(track, "language_code", ""), base)
            ),
            None,
        )
        if manual_match is not None:
            return manual_match, False

        generated_match = next(
            (
                track
                for track in tracks
                if getattr(track, "is_generated", False)
                and _matches_language_base(getattr(track, "language_code", ""), base)
            ),
            None,
        )
        if generated_match is not None:
            return generated_match, False

    translatable_track = next(
        (track for track in tracks if getattr(track, "is_translatable", False)),
        None,
    )
    if translatable_track is not None:
        try:
            return translatable_track.translate(preferred_language), True
        except (NotTranslatable, TranslationLanguageNotAvailable):
            pass

    # Fall back to any available caption track (manual before auto-generated)
    # so Gemini can summarize non-English/Tamil videos into English and Tamil.
    manual_any = next(
        (track for track in tracks if not getattr(track, "is_generated", False)),
        None,
    )
    return (manual_any or tracks[0]), False


def fetch_youtube_transcript(
    url: str,
    preferred_language: str = "en",
    api_client: YouTubeTranscriptApi | None = None,
) -> TranscriptExtractionResult:
    """Fetch and format transcript snippets with timestamps for a YouTube video."""
    try:
        normalized_lang = normalize_language(preferred_language)
    except ValueError as exc:
        raise UnsupportedLanguageError(str(exc)) from exc

    video_id = extract_video_id(url)
    api = api_client or YouTubeTranscriptApi()

    try:
        transcript_list = api.list(video_id)
        available_captions = _extract_caption_tracks(transcript_list)
        selected_track, was_translated = _select_preferred_transcript(
            transcript_list, normalized_lang
        )
        fetched = selected_track.fetch()
    except (
        InvalidYouTubeUrlError,
        UnsupportedLanguageError,
        TranscriptDisabledError,
        TranscriptNotFoundError,
        VideoUnavailableError,
        VideoRestrictedError,
        TranscriptRetrievalError,
    ):
        raise
    except InvalidVideoId as exc:
        raise InvalidYouTubeUrlError("The YouTube video ID is invalid.") from exc
    except TranscriptsDisabled as exc:
        raise TranscriptDisabledError() from exc
    except NoTranscriptFound as exc:
        raise TranscriptNotFoundError(
            "No captions are available for this YouTube video."
        ) from exc
    except AgeRestricted as exc:
        raise VideoRestrictedError(
            "This YouTube video is age-restricted and its captions cannot be accessed."
        ) from exc
    except VideoUnplayable as exc:
        reason = getattr(exc, "reason", None)
        detail = (
            f"This YouTube video is private or restricted ({reason})."
            if reason
            else "This YouTube video is private or restricted and cannot be played."
        )
        raise VideoRestrictedError(detail) from exc
    except VideoUnavailable as exc:
        raise VideoUnavailableError() from exc
    except (NotTranslatable, TranslationLanguageNotAvailable) as exc:
        raise UnsupportedLanguageError(
            "Captions for this video cannot be translated into English or Tamil."
        ) from exc
    except (
        IpBlocked,
        RequestBlocked,
        PoTokenRequired,
        YouTubeRequestFailed,
        CouldNotRetrieveTranscript,
        YouTubeTranscriptApiException,
    ) as exc:
        raise TranscriptRetrievalError(
            f"Unable to retrieve transcript from YouTube: {exc}"
        ) from exc

    segments: list[TranscriptSegment] = []
    max_end_seconds = 0.0

    for idx, snippet in enumerate(fetched, start=1):
        text = _clean_text(getattr(snippet, "text", ""))
        if not text:
            continue
        start = float(getattr(snippet, "start", 0.0))
        duration = float(getattr(snippet, "duration", 0.0) or 0.0)
        max_end_seconds = max(max_end_seconds, start + duration)

        segments.append(
            TranscriptSegment(
                id=f"seg-{idx}",
                timestamp=format_timestamp(start),
                seconds=int(start),
                start=round(start, 2),
                duration=round(duration, 2),
                text=text,
            )
        )

    if not segments:
        raise TranscriptNotFoundError(
            "The retrieved YouTube transcript contains no usable text."
        )

    full_text = " ".join(seg.text for seg in segments)
    duration_seconds = int(round(max_end_seconds))

    selected_language = (
        "Tamil"
        if was_translated and normalized_lang == "ta"
        else "English"
        if was_translated and normalized_lang == "en"
        else getattr(selected_track, "language", "Unknown")
    )
    selected_language_code = (
        normalized_lang
        if was_translated
        else getattr(selected_track, "language_code", normalized_lang)
    )

    return TranscriptExtractionResult(
        video_id=video_id,
        canonical_url=f"https://www.youtube.com/watch?v={video_id}",
        thumbnail_url=f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
        duration=format_timestamp(duration_seconds),
        duration_seconds=duration_seconds,
        transcript_language=selected_language,
        transcript_language_code=selected_language_code,
        is_generated=bool(getattr(selected_track, "is_generated", False)),
        available_captions=available_captions,
        segments=segments,
        full_text=full_text,
    )
