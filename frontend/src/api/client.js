import axios from "axios";

/**
 * Resolve backend API base URL from Vite environment variables.
 * Accepts either "...:8000" or "...:8000/api" cleanly.
 */
function resolveApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) {
    return "/api";
  }
  const stripped = configured.replace(/\/+$/, "");
  return stripped.endsWith("/api") ? stripped : `${stripped}/api`;
}

const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Normalize Axios & FastAPI errors into a consistent UI-friendly object.
 * @param {unknown} error
 * @returns {{ message: string, code: string, status: number | null, retryable: boolean }}
 */
export function extractApiError(error) {
  if (!axios.isAxiosError(error)) {
    return {
      message: "An unexpected error occurred while processing your request.",
      code: "unknown_error",
      status: null,
      retryable: true,
    };
  }

  if (error.code === "ECONNABORTED") {
    return {
      message:
        "The analysis timed out. Long videos can take up to two minutes—please retry.",
      code: "request_timeout",
      status: null,
      retryable: true,
    };
  }

  if (!error.response) {
    return {
      message:
        "Cannot reach the ClipBrief backend server. Make sure FastAPI is running on the configured API URL.",
      code: "network_error",
      status: null,
      retryable: true,
    };
  }

  const { status, data } = error.response;
  let message = "Unable to complete the request.";

  if (typeof data?.detail === "string") {
    message = data.detail;
  } else if (Array.isArray(data?.detail) && data.detail.length > 0) {
    message = data.detail
      .map((item) => item?.msg || "Invalid request field.")
      .join(" ");
  }

  const code = data?.error_code || `http_${status}`;
  const nonRetryableCodes = new Set([
    "invalid_youtube_url",
    "transcripts_disabled",
    "transcript_not_found",
    "video_unavailable",
    "video_restricted",
    "unsupported_language",
    "missing_api_key",
  ]);

  return {
    message,
    code,
    status,
    retryable: !nonRetryableCodes.has(code),
  };
}

/**
 * Extract YouTube transcript and generate Gemini summary, key points, topics, concepts, and 5 MCQs.
 * @param {{ url: string, language: string }} payload
 */
export async function summarizeVideo(payload) {
  const response = await apiClient.post("/summarize", payload);
  return response.data;
}

/**
 * Extract raw timestamped YouTube transcript without AI summarization.
 * @param {{ url: string, preferred_language: string }} payload
 */
export async function extractTranscript(payload) {
  const response = await apiClient.post("/transcript", payload);
  return response.data;
}

/**
 * Generate MCQs from extracted transcript text.
 * @param {{ transcript: string, language: string, num_questions?: number }} payload
 */
export async function generateQuiz(payload) {
  const response = await apiClient.post("/generate-quiz", payload);
  return response.data;
}

export default apiClient;
