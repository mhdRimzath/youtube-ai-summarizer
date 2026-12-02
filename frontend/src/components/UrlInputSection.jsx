import { useState } from "react";
import { Link2, ArrowRight, X, AlertCircle, Play } from "lucide-react";
import LanguageSelector from "./LanguageSelector";
import { SAMPLE_VIDEOS, extractYouTubeId } from "../data/sampleData";

export default function UrlInputSection({
  url,
  onUrlChange,
  language,
  onLanguageChange,
  onSubmit,
  isLoading = false,
}) {
  const [error, setError] = useState("");

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      setError("Paste a YouTube video link before generating a summary.");
      return;
    }

    if (!extractYouTubeId(trimmed)) {
      setError(
        "Enter a valid YouTube link such as youtube.com/watch?v=... or youtu.be/..."
      );
      return;
    }

    setError("");
    onSubmit(trimmed, language);
  };

  const handlePresetClick = (preset) => {
    setError("");
    onUrlChange(preset.url);
    onSubmit(preset.url, language);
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
                if (error) setError("");
              }}
              placeholder="Paste a YouTube URL (https://www.youtube.com/watch?v=...)"
              disabled={isLoading}
              aria-invalid={Boolean(error)}
              className="h-11 w-full rounded-[8px] bg-transparent pl-10 pr-10 text-base text-[#f2f2f2] placeholder-[#787878] focus:outline-none disabled:opacity-60"
            />
            {url && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  onUrlChange("");
                  setError("");
                }}
                className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-[6px] text-[#8f8f8f] transition-colors hover:bg-white/[0.06] hover:text-[#f2f2f2]"
                aria-label="Clear YouTube URL"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Language + Primary Action */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2 md:border-t-0 md:pt-0">
            <LanguageSelector
              value={language}
              onChange={onLanguageChange}
              compact
            />

            <button
              type="submit"
              disabled={isLoading}
              className="btn-taste inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[15px] font-medium text-[#111111] hover:bg-[#b29986] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{isLoading ? "Generating..." : "Summarize video"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Field Error */}
      {error && (
        <div
          role="alert"
          className="mt-2.5 flex items-center gap-2 rounded-[8px] border border-rose-400/30 bg-rose-950/30 px-3.5 py-2.5 text-[14px] text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {/* Quick Preset Videos */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-[#8f8f8f]">
          Load a video:
        </span>
        {SAMPLE_VIDEOS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={isLoading}
            onClick={() => handlePresetClick(preset)}
            className="btn-taste inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/[0.1] bg-[#1c1c1c] px-3 text-[13px] font-medium text-[#d4d4d4] hover:border-white/[0.22] hover:text-[#f2f2f2] disabled:opacity-50"
          >
            <Play className="h-3 w-3 text-[#a08672]" />
            <span>{preset.category}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
