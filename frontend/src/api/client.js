import axios from "axios";

/**
 * Pre-configured Axios instance for ClipBrief backend communication.
 * Currently unused in UI demo mode; ready for FastAPI endpoint integration.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Verify connectivity with the FastAPI backend.
 * @returns {Promise<{status: string, service: string, environment: string}>}
 */
export async function checkBackendHealth() {
  const response = await apiClient.get("/health");
  return response.data;
}

/**
 * Request a YouTube video summary from the backend (prepared for Phase 3).
 * @param {{ url: string, language: string }} payload
 */
export async function summarizeVideo(payload) {
  const response = await apiClient.post("/summarize", payload);
  return response.data;
}

export default apiClient;
