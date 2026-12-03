import { useState } from "react";
import {
  Clock,
  ExternalLink,
  Copy,
  Check,
  Globe,
  Play,
} from "lucide-react";
import { getLanguageInfo } from "../utils/youtube";

export default function VideoInfoCard({ analysis }) {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!analysis?.video) return null;

  const {
    video,
    summary,
    key_points: keyPoints = [],
    main_topics: mainTopics = [],
    important_concepts: importantConcepts = [],
  } = analysis;

  const outputLang = getLanguageInfo(video.output_language);
  const thumbnailUrl =
    video.thumbnail_url ||
    `https://i.ytimg.com/vi/${video.video_id}/hqdefault.jpg`;

  const handleCopyMarkdown = () => {
    const markdown = [
      `# YouTube Video Brief (${video.video_id})`,
      `**Source:** ${video.url}`,
      `**Duration:** ${video.duration} · **Captions:** ${video.transcript_language}`,
      "",
      "## Short English Summary",
      summary?.short_english_summary || "",
      "",
      "## Detailed English Summary",
      summary?.detailed_english_summary || "",
      "",
      "## Tamil Summary",
      summary?.tamil_summary || "",
      "",
      "## Detailed Tamil Summary",
      summary?.detailed_tamil_summary || "",
      "",
      "## Main Topics",
      ...mainTopics.map((topic) => `- ${topic}`),
      "",
      "## Important Concepts",
      ...importantConcepts.map((c) => `- **${c.name}**: ${c.explanation}`),
      "",
      "## Key Points",
      ...keyPoints.map(
        (kp) => `- **[${kp.timestamp}] ${kp.title}**: ${kp.description}`
      ),
    ].join("\n");

    navigator.clipboard?.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:p-8">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Thumbnail */}
        <a
          href={video.url}
          target="_blank"
          rel="noreferrer"
          className="group relative block overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#111111] lg:col-span-4"
        >
          <div className="aspect-video w-full overflow-hidden">
            {!imgError ? (
              <img
                src={thumbnailUrl}
                alt={`YouTube thumbnail for ${video.video_id}`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#161616] p-4 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.15] bg-[#1c1c1c]">
                  <Play className="h-4 w-4 text-[#a08672]" />
                </div>
                <span className="mt-2.5 text-[13px] font-medium text-[#8f8f8f]">
                  YouTube video ({video.video_id})
                </span>
              </div>
            )}
          </div>
          <span className="font-mono-tabular absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-[6px] bg-[#111111]/90 px-2 py-0.5 text-[12px] font-medium text-[#f2f2f2]">
            <Clock className="h-3 w-3 text-[#a08672]" />
            {video.duration}
          </span>
        </a>

        {/* Video Metadata */}
        <div className="flex flex-col justify-between gap-5 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
              <span className="font-mono-tabular rounded-[6px] border border-white/[0.12] bg-[#111111] px-2.5 py-1 text-[#f2f2f2]">
                ID: {video.video_id}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#a08672]/35 bg-[#a08672]/10 px-2.5 py-1 text-[#e6d7cb]">
                <Globe className="h-3.5 w-3.5 text-[#a08672]" />
                {outputLang.name} brief
              </span>
              <span className="rounded-[6px] border border-white/[0.08] bg-[#111111] px-2.5 py-1 text-[#8f8f8f]">
                {video.is_generated_transcript
                  ? `Auto captions (${video.transcript_language})`
                  : `Captions (${video.transcript_language})`}
              </span>
            </div>

            <h1 className="mt-3.5 text-2xl leading-[1.2] text-[#f2f2f2] sm:text-3xl">
              {mainTopics[0]
                ? `Video Brief: ${mainTopics[0]}`
                : `YouTube Video Brief (${video.video_id})`}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[#8f8f8f]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {video.duration} video · {summary?.reading_time || "1 min read"}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.09] pt-4">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-4 text-[14px] font-medium text-[#111111] hover:bg-[#b29986]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Copied markdown</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy markdown</span>
                </>
              )}
            </button>

            <a
              href={video.url}
              target="_blank"
              rel="noreferrer"
              className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
            >
              <ExternalLink className="h-4 w-4 text-[#8f8f8f]" />
              <span>Watch on YouTube</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
