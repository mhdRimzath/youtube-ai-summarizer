import { useMemo, useState } from "react";
import { Search, Copy, Check, Clock, X } from "lucide-react";

export default function TranscriptSection({ transcript = [] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return transcript;
    return transcript.filter(
      (segment) =>
        segment.text.toLowerCase().includes(q) ||
        segment.timestamp.toLowerCase().includes(q) ||
        segment.speaker?.toLowerCase().includes(q)
    );
  }, [transcript, searchQuery]);

  const handleCopyTranscript = () => {
    const fullText = transcript
      .map((s) => `[${s.timestamp}] ${s.speaker}: ${s.text}`)
      .join("\n\n");
    navigator.clipboard?.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const highlightMatch = (text, query) => {
    const trimmed = query.trim();
    if (!trimmed) return text;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));
    return parts.map((part, idx) =>
      part.toLowerCase() === trimmed.toLowerCase() ? (
        <mark
          key={idx}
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
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-white/[0.09] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="transcript-heading" className="text-2xl text-[#f2f2f2]">
            Transcript
          </h2>
          <p className="mt-1 text-[14px] text-[#8f8f8f]">
            {filteredSegments.length} of {transcript.length} timestamped
            segments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <label htmlFor="transcript-search" className="sr-only">
              Search transcript
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8f8f8f]" />
            <input
              id="transcript-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search transcript..."
              className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#111111] pl-10 pr-9 text-[14px] text-[#f2f2f2] placeholder-[#737373] focus:border-[#a08672] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#8f8f8f] hover:text-[#f2f2f2]"
                aria-label="Clear transcript search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyTranscript}
            className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#a08672]" />
                <span>Copied transcript</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#8f8f8f]" />
                <span>Copy transcript</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Ruled Transcript Rows */}
      {filteredSegments.length === 0 ? (
        <div className="rounded-[12px] border border-white/[0.08] bg-[#111111] py-12 text-center text-base text-[#8f8f8f]">
          No transcript lines matched "{searchQuery}".
        </div>
      ) : (
        <div className="max-h-[460px] divide-y divide-white/[0.08] overflow-y-auto pr-2">
          {filteredSegments.map((segment) => (
            <div
              key={segment.id}
              className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:gap-6"
            >
              <div className="flex shrink-0 items-center gap-2.5 sm:w-32">
                <span className="font-mono-tabular inline-flex items-center gap-1 rounded-[6px] border border-white/[0.1] bg-[#111111] px-2 py-0.5 text-[12px] font-medium text-[#a08672]">
                  <Clock className="h-3 w-3" />
                  {segment.timestamp}
                </span>
              </div>

              <div className="flex-1">
                {segment.speaker && (
                  <span className="mb-1 block text-[13px] font-medium text-[#8f8f8f]">
                    {segment.speaker}
                  </span>
                )}
                <p className="max-w-[62ch] text-base leading-[1.6] text-[#d8d8d8]">
                  {highlightMatch(segment.text, searchQuery)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
