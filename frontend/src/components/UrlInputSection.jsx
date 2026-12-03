import { useState } from "react";
import { Link2, ArrowRight, X, AlertCircle, Loader2 } from "lucide-react";
import LanguageSelector from "./LanguageSelector";
import { extractYouTubeId } from "../utils/youtube";

export default function UrlInputSection({
  url,
  onUrlChange,
  language,
  onLanguageChange,
  onSubmit,
  isLoading = false,
}) {
  const [validationError, setValidationError] = useState("");

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      setValidationError("Paste a YouTube video URL before analyzing.");
      return;
    }

    if (!extractYouTubeId(trimmed)) {
      setValidationError(
        "Enter a valid YouTube URL (youtube.com/watch?v=..., youtu.be/..., Shorts, or embed)."
      );
      return;
    }

    setValidationError("");
    onSubmit(trimmed, language);
  };

  return (
    <section className="w-full" aria-label="YouTube URL input">
      <form
        onSubmit={handleFormSubmit}
        className="rounded-[12px] border border-white/[0.12] bg-[#1c1c1c] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors duration-150 focus-within:border-[#a08672]"
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          {/* URL Field */}
          <div className="relative flex flex-1 items-center">
            <label htmlFor="youtube-url-input" className="sr-only">
              YouTube video URL
            </label>
            <div className="pointer-events-none absolute left-3.5 flex items-center text-[#8f8f8f]">
              <Link2 className="h-4 w-4" />
            </div>
            <input
              id="youtube-url-input"
              type="text"
              value={url}
              onChange={(e) => {
                onUrlChange(e.target.value);
                if (validationError) setValidationError("");
              }}
              placeholder="Paste a YouTube URL (https://www.youtube.com/watch?v=...)"
              disabled={isLoading}
              aria-invalid={Boolean(validationError)}
              className="h-11 w-full rounded-[8px] bg-transparent pl-10 pr-10 text-base text-[#f2f2f2] placeholder-[#787878] focus:outline-none disabled:opacity-60"
            />
            {url && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  onUrlChange("");
                  setValidationError("");
                }}
                className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-[6px] text-[#8f8f8f] transition-colors hover:bg-white/[0.06] hover:text-[#f2f2f2]"
                aria-label="Clear YouTube URL"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Language + Analyze Video Action */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2 md:border-t-0 md:pt-0">
            <LanguageSelector
              value={language}
              onChange={onLanguageChange}
              compact
              disabled={isLoading}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="btn-taste inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[15px] font-medium text-[#111111] hover:bg-[#b29986] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Analyze video</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Field Error */}
      {validationError && (
        <div
          role="alert"
          className="mt-2.5 flex items-center gap-2 rounded-[8px] border border-rose-400/30 bg-rose-950/30 px-3.5 py-2.5 text-[14px] text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Supported Format Hint */}
      <p className="font-mono-tabular mt-3 text-center text-[13px] text-[#8f8f8f]">
        Supports youtube.com/watch?v=, youtu.be/, youtube.com/shorts/, and embed URLs.
      </p>
    </section>
  );
}
