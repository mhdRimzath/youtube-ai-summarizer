"""Custom domain exceptions and centralized HTTP error handlers."""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse


class AppError(Exception):
    """Base application error mapped to a structured HTTP JSON response."""

    def __init__(
        self,
        message: str,
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        error_code: str = "internal_error",
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code


class InvalidYouTubeUrlError(AppError):
    """Raised when the provided URL does not contain a valid YouTube video ID."""

    def __init__(
        self,
        message: str = (
            "Invalid YouTube URL. Provide a valid youtube.com/watch, "
            "youtu.be, Shorts, or embed URL."
        ),
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            error_code="invalid_youtube_url",
        )


class UnsupportedLanguageError(AppError):
    """Raised when requested or available caption languages are unsupported."""

    def __init__(
        self,
        message: str = "Unsupported language. Only English ('en') and Tamil ('ta') are supported.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            error_code="unsupported_language",
        )


class TranscriptDisabledError(AppError):
    """Raised when captions/transcripts are disabled for a YouTube video."""

    def __init__(
        self,
        message: str = "Transcripts are disabled for this YouTube video.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_404_NOT_FOUND,
            error_code="transcripts_disabled",
        )


class TranscriptNotFoundError(AppError):
    """Raised when no usable captions or transcripts are available for the video."""

    def __init__(
        self,
        message: str = "No captions are available for this YouTube video.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_404_NOT_FOUND,
            error_code="transcript_not_found",
        )


class VideoUnavailableError(AppError):
    """Raised when the YouTube video is deleted, invalid, or unavailable."""

    def __init__(
        self,
        message: str = "This YouTube video is unavailable or could not be found.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_404_NOT_FOUND,
            error_code="video_unavailable",
        )


class VideoRestrictedError(AppError):
    """Raised when the YouTube video is private, age-restricted, or unplayable."""

    def __init__(
        self,
        message: str = "This YouTube video is private or restricted and cannot be accessed.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_403_FORBIDDEN,
            error_code="video_restricted",
        )


class TranscriptRetrievalError(AppError):
    """Raised when YouTube blocks or fails the upstream transcript request."""

    def __init__(
        self,
        message: str = "Unable to retrieve transcript from YouTube right now.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_502_BAD_GATEWAY,
            error_code="transcript_retrieval_failed",
        )


class MissingApiKeyError(AppError):
    """Raised when GEMINI_API_KEY is missing or left as a placeholder."""

    def __init__(
        self,
        message: str = "GEMINI_API_KEY is not configured. Add a valid key in backend/.env.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            error_code="missing_api_key",
        )


class AIRateLimitError(AppError):
    """Raised when Gemini API rate limit or quota is exceeded."""

    def __init__(
        self,
        message: str = "Gemini API rate limit reached. Please retry in a moment.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            error_code="ai_rate_limited",
        )


class AIValidationError(AppError):
    """Raised when Gemini returns output that fails validation checks."""

    def __init__(
        self,
        message: str = "AI output failed validation checks and could not be returned.",
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_502_BAD_GATEWAY,
            error_code="ai_invalid_response",
        )


class AIServiceError(AppError):
    """Raised when Gemini fails to generate or parse a valid response."""

    def __init__(
        self, message: str = "AI service failed to process the request."
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_502_BAD_GATEWAY,
            error_code="ai_service_error",
        )


class AIServiceUnavailableError(AppError):
    """Raised when Gemini is temporarily overloaded (503/504) after retries."""

    def __init__(
        self,
        message: str = (
            "Gemini is temporarily experiencing high demand. "
            "Automatic retries did not clear the spike—please click Retry in a few seconds."
        ),
    ) -> None:
        super().__init__(
            message=message,
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            error_code="ai_temporarily_unavailable",
        )


def register_exception_handlers(app: FastAPI) -> None:
    """Attach global exception handlers to the FastAPI application."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.message,
                "error_code": exc.error_code,
            },
        )
