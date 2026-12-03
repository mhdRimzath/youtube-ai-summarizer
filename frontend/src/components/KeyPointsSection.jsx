import { useState } from "react";
import { Clock, Copy, Check } from "lucide-react";

export default function KeyPointsSection({ keyPoints = [] }) {
  const [copied, setCopied] = useState(false);

  const handleCopyAll = () => {
    const text = keyPoints
      .map(
        (point, index) =>
          `${index + 1}. [${point.timestamp}] ${point.title}\n   ${point.description}`
      )
      .join("\n\n");
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      aria-labelledby="keypoints-heading"
      className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] pb-5">
        <div>
          <h2 id="keypoints-heading" className="text-2xl text-[#f2f2f2]">
            Key takeaways
          </h2>
          <p className="mt-1 text-[14px] text-[#8f8f8f]">
            {keyPoints.length} timestamped points extracted from the transcript
          </p>
        </div>

        {keyPoints.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#a08672]" />
                <span>Copied key points</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#8f8f8f]" />
                <span>Copy key points</span>
              </>
            )}
          </button>
        )}
      </div>

      {keyPoints.length === 0 ? (
        <div className="rounded-[12px] border border-white/[0.08] bg-[#111111] py-10 text-center text-base text-[#8f8f8f]">
          No key takeaways were returned for this video.
        </div>
      ) : (
        <ol className="divide-y divide-white/[0.08]">
          {keyPoints.map((point, index) => (
            <li key={point.id || index} className="py-5 first:pt-0 last:pb-0">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6">
                <div className="flex items-center gap-3 sm:w-32 sm:shrink-0">
                  <span className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono-tabular inline-flex items-center gap-1 rounded-[6px] border border-white/[0.1] bg-[#111111] px-2 py-0.5 text-[12px] text-[#d4d4d4]">
                    <Clock className="h-3 w-3 text-[#8f8f8f]" />
                    {point.timestamp}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                      {point.title}
                    </h3>
                    {point.tag && (
                      <span className="rounded-[6px] border border-white/[0.08] bg-[#111111] px-2.5 py-0.5 text-[12px] font-medium text-[#8f8f8f]">
                        {point.tag}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 max-w-[62ch] text-base leading-[1.6] text-[#d4d4d4]">
                    {point.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
