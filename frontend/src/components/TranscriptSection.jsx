import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  Search,
  X,
} from "lucide-react";
import { extractYouTubeId } from "../utils/youtube";

const INITIAL_SEGMENT_COUNT = 20;

function getSegmentSeconds(segment) {
  const seconds = Number.isFinite(segment.start)
    ? segment.start
    : segment.seconds;
  return Math.max(0, Math.floor(Number(seconds) || 0));
}

function formatTimestamp(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainder = totalSeconds % 60;

  if (hours > 0) {
    return [hours, minutes, remainder]
      .map((part) => String(part).padStart(2, "0"))
      .join(":");
  }

  return [minutes, remainder]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export default function TranscriptSection({ transcript = [], videoUrl = "" }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllSegments, setShowAllSegments] = useState(false);
  const [copyStatus, setCopyStatus] = useState(null);

  useEffect(() => {
    if (!copyStatus) return undefined;

    const timeoutId = window.setTimeout(() => {
      setCopyStatus(null);
    }, 2500);

    return () => window.clearTimeout(timeoutId);
  }, [copyStatus]);

  const filteredSegments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return transcript;

    return transcript.filter((segment) => {
      const timestamp = formatTimestamp(getSegmentSeconds(segment));
      return (
        segment.text.toLowerCase().includes(query) ||
        timestamp.toLowerCase().includes(query)
      );
    });
  }, [transcript, searchQuery]);

  const visibleSegments = showAllSegments
    ? filteredSegments
    : filteredSegments.slice(0, INITIAL_SEGMENT_COUNT);
  const videoId = extractYouTubeId(videoUrl);
  const segmentCountLabel = searchQuery.trim()
    ? `Showing ${visibleSegments.length} of ${filteredSegments.length} matching segments`
    : `Showing ${visibleSegments.length} of ${transcript.length} timestamped segments`;

  const handleCopyTranscript = async () => {
    const fullText = transcript
      .map((segment) => {
        const timestamp = formatTimestamp(getSegmentSeconds(segment));
        return `[${timestamp}] ${segment.text}`;
      })
      .join("\n\n");

    if (!navigator.clipboard?.writeText) {
      setCopyStatus("error");
      return;
    }

    try {
      await navigator.clipboard.writeText(fullText);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  const highlightMatch = (text, query) => {
    const trimmed = query.trim();
    if (!trimmed) return text;

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));
    return parts.map((part, index) =>
      part.toLowerCase() === trimmed.toLowerCase() ? (
        <mark
          key={index}
          className="rounded bg-[#a08672]/35 px-1 text-[#f2f2f2]"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <section
      aria-labelledby="transcript-heading"
      className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:p-8"
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-white/[0.09] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="transcript-heading" className="text-2xl text-[#f2f2f2]">
            Transcript
          </h2>
          <p
            className="mt-1 text-[14px] text-[#8f8f8f]"
            aria-live="polite"
          >
            {segmentCountLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
            <label htmlFor="transcript-search" className="sr-only">
              Search transcript
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8f8f8f]" />
            <input
              id="transcript-search"
              type="text"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setShowAllSegments(false);
              }}
              placeholder="Search transcript..."
              className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#111111] pl-10 pr-9 text-[14px] text-[#f2f2f2] placeholder-[#737373] focus:border-[#a08672] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setShowAllSegments(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#8f8f8f] hover:text-[#f2f2f2]"
                aria-label="Clear transcript search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {transcript.length > 0 && (
            <button
              type="button"
              onClick={handleCopyTranscript}
              className="btn-taste inline-flex h-11 shrink-0 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
              aria-live="polite"
            >
              {copyStatus === "copied" ? (
                <>
                  <Check className="h-4 w-4 text-[#a08672]" />
                  <span>Copied transcript</span>
                </>
              ) : copyStatus === "error" ? (
                <>
                  <AlertCircle className="h-4 w-4 text-rose-300" />
                  <span>Copy failed</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#8f8f8f]" />
                  <span>Copy transcript</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {transcript.length === 0 ? (
        <div className="rounded-[12px] border border-white/[0.08] bg-[#111111] py-12 text-center text-base text-[#8f8f8f]">
          No transcript segments are available for this video.
        </div>
      ) : filteredSegments.length === 0 ? (
        <div className="rounded-[12px] border border-white/[0.08] bg-[#111111] py-12 text-center text-base text-[#8f8f8f]">
          No transcript lines matched "{searchQuery}".
        </div>
      ) : (
        <>
          <ol
            id="transcript-segments"
            className="divide-y divide-white/[0.08]"
          >
            {visibleSegments.map((segment, index) => {
              const seconds = getSegmentSeconds(segment);
              const timestamp = formatTimestamp(seconds);

              return (
                <li
                  key={segment.id || `${seconds}-${index}`}
                  className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:gap-6"
                >
                  <div className="flex shrink-0 items-center gap-2.5 sm:w-28">
                    {videoId ? (
                      <a
                        href={`https://www.youtube.com/watch?v=${videoId}&t=${seconds}s`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Open YouTube at ${timestamp}`}
                        className="font-mono-tabular inline-flex min-h-8 items-center gap-1 rounded-[6px] border border-white/[0.1] bg-[#111111] px-2 py-0.5 text-[12px] font-medium text-[#a08672] hover:border-[#a08672] hover:text-[#c7a993] focus-visible:outline-2"
                      >
                        <Clock className="h-3 w-3" />
                        {timestamp}
                      </a>
                    ) : (
                      <span className="font-mono-tabular inline-flex min-h-8 items-center gap-1 rounded-[6px] border border-white/[0.1] bg-[#111111] px-2 py-0.5 text-[12px] font-medium text-[#a08672]">
                        <Clock className="h-3 w-3" />
                        {timestamp}
                      </span>
                    )}
                  </div>

                  <p className="max-w-[72ch] flex-1 whitespace-pre-wrap break-words text-base leading-[1.75] text-[#d8d8d8]">
                    {highlightMatch(segment.text, searchQuery)}
                  </p>
                </li>
              );
            })}
          </ol>

          {filteredSegments.length > INITIAL_SEGMENT_COUNT && (
            <div className="mt-5 flex justify-center border-t border-white/[0.08] pt-5">
              <button
                type="button"
                onClick={() => setShowAllSegments((shown) => !shown)}
                className="btn-taste inline-flex h-10 items-center justify-center rounded-[8px] border border-white/[0.14] px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
                aria-expanded={showAllSegments}
                aria-controls="transcript-segments"
              >
                {showAllSegments ? "Show less" : "Show more"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
