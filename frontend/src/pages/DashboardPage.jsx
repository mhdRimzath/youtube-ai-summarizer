import { Clock, ArrowUpRight, Video } from "lucide-react";
import UrlInputSection from "../components/UrlInputSection";
import LoadingState from "../components/LoadingState";
import ErrorBanner from "../components/ErrorBanner";
import { getLanguageInfo } from "../utils/youtube";

export default function DashboardPage({
  url,
  onUrlChange,
  language,
  onLanguageChange,
  onAnalyze,
  onRetry,
  onDismissError,
  analysisError,
  isLoading,
  statusMessage,
  history = [],
  onSelectHistoryItem,
}) {
  const activeLanguage = getLanguageInfo(language);

  return (
    <div
      id="main-content"
      className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10 lg:py-16 xl:px-0"
    >
      {/* Workspace Header */}
      <div className="mx-auto max-w-4xl text-center">
        <div className="mx-auto max-w-3xl">
          <div className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
            Workspace · {activeLanguage.name} output
          </div>
          <h1 className="mt-2.5 text-[34px] leading-[1.08] tracking-[-0.03em] text-[#f2f2f2] sm:text-[48px]">
            Analyze a YouTube video
          </h1>
          <p className="mx-auto mt-3 max-w-[54ch] text-center text-base leading-[1.6] text-[#d4d4d4]">
            Paste any YouTube URL below to extract captions and generate English
            and Tamil summaries, key points, concepts, and 5 MCQs.
          </p>
        </div>
      </div>

      {/* URL Input & Language Selection */}
      <div className="mx-auto mt-8 max-w-4xl">
        <UrlInputSection
          url={url}
          onUrlChange={onUrlChange}
          language={language}
          onLanguageChange={onLanguageChange}
          onSubmit={onAnalyze}
          isLoading={isLoading}
        />
      </div>

      {/* API Error Notification with Retry */}
      {analysisError && !isLoading && (
        <div className="mx-auto mt-6 max-w-4xl">
          <ErrorBanner
            error={analysisError}
            onRetry={onRetry}
            onDismiss={onDismissError}
          />
        </div>
      )}

      {/* Loading State OR Session Results / Empty State */}
      {isLoading ? (
        <div className="mx-auto mt-10 max-w-4xl">
          <LoadingState statusMessage={statusMessage} />
        </div>
      ) : (
        <div className="mx-auto mt-14 max-w-4xl space-y-12">
          {/* Workspace Metadata Strip */}
          <div className="grid gap-4 border-y border-white/[0.08] py-6 text-center sm:grid-cols-3">
            <div>
              <div className="text-[13px] font-medium text-[#8f8f8f]">
                Generated outputs
              </div>
              <div className="mt-1 text-base font-medium text-[#f2f2f2]">
                EN & TA summaries, key points, topics, concepts, 5 MCQs
              </div>
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#8f8f8f]">
                Preferred output language
              </div>
              <div className="mt-1 text-base font-medium text-[#f2f2f2]">
                {activeLanguage.name} ({activeLanguage.nativeName})
              </div>
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#8f8f8f]">
                Session analyses
              </div>
              <div className="font-mono-tabular mt-1 text-[15px] text-[#f2f2f2]">
                {history.length}{" "}
                {history.length === 1 ? "video analyzed" : "videos analyzed"}
              </div>
            </div>
          </div>

          {/* Empty State OR Real Session History */}
          {history.length === 0 ? (
            <section
              aria-label="Empty workspace state"
              className="rounded-[20px] border border-white/[0.1] bg-[#1c1c1c] p-8 text-center sm:p-12"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] border border-white/[0.12] bg-[#111111]">
                <Video className="h-5 w-5 text-[#a08672]" />
              </div>
              <h2 className="mt-4 text-2xl text-[#f2f2f2]">
                No videos analyzed yet
              </h2>
              <p className="mx-auto mt-2 max-w-[48ch] text-base leading-[1.6] text-[#8f8f8f]">
                Enter a YouTube link above and click{" "}
                <span className="font-medium text-[#f2f2f2]">
                  Analyze video
                </span>{" "}
                to extract the real transcript and generate your study brief.
              </p>
            </section>
          ) : (
            <section aria-labelledby="recent-heading">
              <div className="mb-6">
                <h2 id="recent-heading" className="text-2xl text-[#f2f2f2]">
                  Analyzed in this session
                </h2>
                <p className="mt-1 text-[14px] text-[#8f8f8f]">
                  Reopen any real brief generated during your current session.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {history.map((item) => (
                  <button
                    key={`${item.video.video_id}-${item.video.output_language}`}
                    type="button"
                    onClick={() => onSelectHistoryItem(item)}
                    className="card-taste-link group flex flex-col justify-between rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular rounded-[6px] border border-white/[0.1] bg-[#111111] px-2.5 py-0.5 text-[12px] font-medium text-[#d4d4d4]">
                          {item.video.output_language.toUpperCase()}
                        </span>
                        <span className="font-mono-tabular inline-flex items-center gap-1 text-[12px] text-[#8f8f8f]">
                          <Clock className="h-3 w-3" />
                          {item.video.duration}
                        </span>
                      </div>

                      <h3 className="mt-4 line-clamp-2 text-[19px] font-medium leading-snug text-[#f2f2f2] group-hover:text-[#a08672]">
                        {item.main_topics?.[0] || item.video.video_id}
                      </h3>

                      <p className="mt-2.5 line-clamp-3 text-base leading-[1.55] text-[#bdbdbd]">
                        {item.summary.short_english_summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-[14px]">
                      <span className="font-mono-tabular text-[#8f8f8f]">
                        {item.video.video_id}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#a08672]">
                        Open brief
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
