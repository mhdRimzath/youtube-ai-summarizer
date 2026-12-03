import { useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  ListChecks,
  HelpCircle,
  FileText,
  Layers,
  Plus,
  RefreshCw,
  Video,
} from "lucide-react";
import VideoInfoCard from "../components/VideoInfoCard";
import KeyPointsSection from "../components/KeyPointsSection";
import McqQuizSection from "../components/McqQuizSection";
import TranscriptSection from "../components/TranscriptSection";
import LanguageSelector from "../components/LanguageSelector";
import LoadingState from "../components/LoadingState";
import ErrorBanner from "../components/ErrorBanner";

export default function SummaryResultsPage({
  analysis,
  language,
  onLanguageChange,
  onReanalyze,
  onBackToDashboard,
  onNewVideo,
  onRegenerateQuiz,
  isLoading = false,
  statusMessage = "",
  analysisError = null,
  onRetry,
  onDismissError,
  isRegeneratingQuiz = false,
  quizError = null,
  onDismissQuizError,
}) {
  const [activeTab, setActiveTab] = useState("all");

  if (isLoading) {
    return (
      <div
        id="main-content"
        className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10 xl:px-0"
      >
        <LoadingState statusMessage={statusMessage} />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div
        id="main-content"
        className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 xl:px-0"
      >
        <div className="mx-auto max-w-2xl rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] border border-white/[0.12] bg-[#111111]">
            <Video className="h-5 w-5 text-[#a08672]" />
          </div>
          <h1 className="mt-4 text-3xl text-[#f2f2f2]">No video brief yet</h1>
          <p className="mt-2.5 text-base leading-[1.6] text-[#8f8f8f]">
            Analyze a YouTube video in the workspace to view its English and
            Tamil summaries, key points, concepts, quiz, and transcript here.
          </p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="btn-taste mt-6 inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[15px] font-medium text-[#111111] hover:bg-[#b29986]"
          >
            <span>Open workspace</span>
          </button>
        </div>
      </div>
    );
  }

  const {
    video,
    summary,
    key_points: keyPoints = [],
    main_topics: mainTopics = [],
    important_concepts: importantConcepts = [],
    quiz = [],
    transcript = [],
  } = analysis;

  const languageChanged = language !== video.output_language;
  const isTamil = language === "ta";

  const tabs = [
    { id: "all", label: "Full brief", icon: Layers },
    { id: "summary", label: "Summaries", icon: Sparkles },
    {
      id: "keypoints",
      label: "Key points",
      icon: ListChecks,
      count: keyPoints.length,
    },
    {
      id: "quiz",
      label: "MCQ quiz",
      icon: HelpCircle,
      count: quiz.length,
    },
    {
      id: "transcript",
      label: "Transcript",
      icon: FileText,
      count: transcript.length,
    },
  ];

  const showSummary = activeTab === "all" || activeTab === "summary";
  const showKeyPoints = activeTab === "all" || activeTab === "keypoints";
  const showQuiz = activeTab === "all" || activeTab === "quiz";
  const showTranscript = activeTab === "all" || activeTab === "transcript";

  return (
    <div
      id="main-content"
      className="mx-auto max-w-[1280px] px-6 py-10 lg:px-10 xl:px-0"
    >
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="btn-taste inline-flex h-11 w-fit items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
        >
          <ArrowLeft className="h-4 w-4 text-[#8f8f8f]" />
          <span>Back to workspace</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelector
            value={language}
            onChange={onLanguageChange}
            compact
          />
          {languageChanged && (
            <button
              type="button"
              onClick={() => onReanalyze(video.url, language)}
              className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-[#a08672]/50 bg-[#1c1c1c] px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-[#a08672]"
            >
              <RefreshCw className="h-4 w-4 text-[#a08672]" />
              <span>
                Regenerate in {language === "ta" ? "Tamil" : "English"}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onNewVideo}
            className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-4 text-[14px] font-medium text-[#111111] hover:bg-[#b29986]"
          >
            <Plus className="h-4 w-4" />
            <span>New video</span>
          </button>
        </div>
      </div>

      {analysisError && (
        <div className="mb-6">
          <ErrorBanner
            error={analysisError}
            onRetry={onRetry}
            onDismiss={onDismissError}
          />
        </div>
      )}

      {/* Video Info Card */}
      <VideoInfoCard analysis={analysis} />

      {/* Section Filter Tabs */}
      <div
        role="tablist"
        aria-label="Brief sections"
        className="mt-6 flex items-center gap-1.5 overflow-x-auto rounded-[12px] border border-white/[0.11] bg-[#1c1c1c] p-1.5"
      >
        {tabs.map(({ id, label, icon: Icon, count }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-[8px] px-4 text-[14px] font-medium transition-colors duration-150 ${
                isActive
                  ? "bg-[#f2f2f2] text-[#111111]"
                  : "text-[#9c9c9c] hover:bg-white/[0.05] hover:text-[#f2f2f2]"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive ? "text-[#111111]" : "text-[#8f8f8f]"
                }`}
              />
              <span>{label}</span>
              {typeof count === "number" && (
                <span
                  className={`font-mono-tabular rounded-[4px] px-1.5 py-0.5 text-[11px] ${
                    isActive
                      ? "bg-[#111111]/15 text-[#111111]"
                      : "bg-[#111111] text-[#8f8f8f]"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Results Content */}
      <div className="mt-6 space-y-6">
        {showSummary && (
          <section
            aria-labelledby="summary-heading"
            className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.09] pb-5">
              <div>
                <h2 id="summary-heading" className="text-2xl text-[#f2f2f2]">
                  {isTamil
                    ? "Tamil summary & concepts"
                    : "English summaries & concepts"}
                </h2>
                <p className="mt-1 text-[14px] text-[#8f8f8f]">
                  {isTamil
                    ? "Showing only the Tamil summary"
                    : "Showing only the English summaries"}
                </p>
              </div>
            </div>

            {isTamil ? (
              <div className="mt-6 space-y-6">
                <div className="rounded-[12px] border-l-2 border-[#a08672] bg-[#111111] p-5">
                  <div className="font-mono-tabular text-[12px] font-medium text-[#a08672]">
                    SHORT TAMIL SUMMARY · தமிழ் சுருக்கம்
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-base leading-[1.75] text-[#f2f2f2]">
                    {summary.tamil_summary}
                  </p>
                </div>
                <div className="rounded-[12px] border border-white/[0.09] bg-[#111111] p-5">
                  <div className="font-mono-tabular text-[12px] font-medium text-[#8f8f8f]">
                    DETAILED TAMIL SUMMARY · விரிவான தமிழ் சுருக்கம்
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-base leading-[1.75] text-[#d8d8d8]">
                    {summary.detailed_tamil_summary}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-[12px] border-l-2 border-[#a08672] bg-[#111111] p-5">
                  <div className="font-mono-tabular text-[12px] font-medium text-[#a08672]">
                    SHORT ENGLISH SUMMARY
                  </div>
                  <p className="mt-2 max-w-[65ch] text-base leading-[1.6] text-[#f2f2f2]">
                    {summary.short_english_summary}
                  </p>
                </div>

                <div className="rounded-[12px] border border-white/[0.09] bg-[#111111] p-5">
                  <div className="font-mono-tabular text-[12px] font-medium text-[#8f8f8f]">
                    DETAILED ENGLISH SUMMARY
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-base leading-[1.65] text-[#d8d8d8]">
                    {summary.detailed_english_summary}
                  </p>
                </div>
              </div>
            )}

            {/* 5. Main Topics */}
            {mainTopics.length > 0 && (
              <div className="mt-6 border-t border-white/[0.09] pt-6">
                <h3 className="text-[14px] font-medium text-[#8f8f8f]">
                  Main topics
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {mainTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-[8px] border border-white/[0.11] bg-[#111111] px-3 py-1.5 text-[14px] font-medium text-[#f2f2f2]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Important Concepts */}
            {importantConcepts.length > 0 && (
              <div className="mt-6 border-t border-white/[0.09] pt-6">
                <h3 className="text-[14px] font-medium text-[#8f8f8f]">
                  Important concepts
                </h3>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  {importantConcepts.map((concept) => (
                    <div
                      key={concept.name}
                      className="rounded-[12px] border border-white/[0.08] bg-[#111111] p-4"
                    >
                      <h4 className="text-[16px] font-medium text-[#f2f2f2]">
                        {concept.name}
                      </h4>
                      <p className="mt-1.5 text-[15px] leading-[1.55] text-[#bdbdbd]">
                        {concept.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Topic Breakdown Sections */}
            {language === video.output_language &&
              summary.sections?.length > 0 && (
                <div className="mt-6 grid gap-6 border-t border-white/[0.09] pt-6 md:grid-cols-3">
                  {summary.sections.map((section) => (
                    <div key={section.heading}>
                      <h4 className="text-[18px] font-medium text-[#f2f2f2]">
                        {section.heading}
                      </h4>
                      <p className="mt-2 text-base leading-[1.6] text-[#bdbdbd]">
                        {section.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
          </section>
        )}

        {showKeyPoints && <KeyPointsSection keyPoints={keyPoints} />}

        {showQuiz && (
          <McqQuizSection
            key={`${video.video_id}-${quiz.length}-${quiz[0]?.question || ""}`}
            quiz={quiz}
            onRegenerateQuiz={onRegenerateQuiz}
            isRegenerating={isRegeneratingQuiz}
            quizError={quizError}
            onDismissQuizError={onDismissQuizError}
          />
        )}

        {showTranscript && (
          <TranscriptSection transcript={transcript} videoUrl={video.url} />
        )}
      </div>
    </div>
  );
}
