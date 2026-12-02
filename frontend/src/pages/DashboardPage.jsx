import { Clock, ArrowUpRight } from "lucide-react";
import UrlInputSection from "../components/UrlInputSection";
import LoadingState from "../components/LoadingState";
import { SAMPLE_VIDEOS, SUPPORTED_LANGUAGES } from "../data/sampleData";

export default function DashboardPage({
  url,
  onUrlChange,
  language,
  onLanguageChange,
  onGenerate,
  onSelectSample,
  isLoading,
}) {
  const activeLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ||
    SUPPORTED_LANGUAGES[0];

  return (
    <div
      id="main-content"
      className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10 lg:py-16 xl:px-0"
    >
      {/* Workspace Header */}
      <div className="max-w-3xl">
        <div className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
          Workspace · {activeLanguage.name} output
        </div>
        <h1 className="mt-2.5 text-[34px] leading-[1.08] tracking-[-0.03em] text-[#f2f2f2] sm:text-[48px]">
          Summarize a YouTube video
        </h1>
        <p className="mt-3 max-w-[54ch] text-base leading-[1.6] text-[#d4d4d4]">
          Paste any YouTube link to inspect the executive summary, timestamped
          takeaways, interactive quiz, and searchable transcript.
        </p>
      </div>

      {/* URL Input & Language Selection */}
      <div className="mt-8 max-w-4xl">
        <UrlInputSection
          url={url}
          onUrlChange={onUrlChange}
          language={language}
          onLanguageChange={onLanguageChange}
          onSubmit={onGenerate}
          isLoading={isLoading}
        />
      </div>

      {/* Loading State OR Curated Library */}
      {isLoading ? (
        <div className="mt-12">
          <LoadingState />
        </div>
      ) : (
        <div className="mt-14 space-y-12">
          {/* Workspace Facts Row */}
          <div className="grid gap-4 border-y border-white/[0.08] py-6 sm:grid-cols-3">
            <div>
              <div className="text-[13px] font-medium text-[#8f8f8f]">
                Output sections
              </div>
              <div className="mt-1 text-base font-medium text-[#f2f2f2]">
                Summary, Key Points, Quiz, Transcript
              </div>
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#8f8f8f]">
                Selected language
              </div>
              <div className="mt-1 text-base font-medium text-[#f2f2f2]">
                {activeLanguage.name} ({activeLanguage.nativeName})
              </div>
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#8f8f8f]">
                Supported links
              </div>
              <div className="font-mono-tabular mt-1 text-[15px] text-[#f2f2f2]">
                watch?v= · youtu.be · shorts
              </div>
            </div>
          </div>

          {/* Video Library Cards */}
          <section aria-labelledby="library-heading">
            <div className="mb-6">
              <h2 id="library-heading" className="text-2xl text-[#f2f2f2]">
                Prepared briefs
              </h2>
              <p className="mt-1 text-[14px] text-[#8f8f8f]">
                Select any video below to inspect a complete brief immediately.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {SAMPLE_VIDEOS.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => onSelectSample(video)}
                  className="card-taste-link group flex flex-col justify-between rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-[6px] border border-white/[0.1] bg-[#111111] px-2.5 py-0.5 text-[12px] font-medium text-[#d4d4d4]">
                        {video.category}
                      </span>
                      <span className="font-mono-tabular inline-flex items-center gap-1 text-[12px] text-[#8f8f8f]">
                        <Clock className="h-3 w-3" />
                        {video.duration}
                      </span>
                    </div>

                    <h3 className="mt-4 line-clamp-2 text-[19px] font-medium leading-snug text-[#f2f2f2] group-hover:text-[#a08672]">
                      {video.title}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-base leading-[1.55] text-[#bdbdbd]">
                      {video.summary.tldr}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-[14px]">
                    <span className="text-[#8f8f8f]">{video.channel}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#a08672]">
                      Open brief
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
