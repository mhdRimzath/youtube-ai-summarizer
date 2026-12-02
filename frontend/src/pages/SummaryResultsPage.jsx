import { useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  ListChecks,
  HelpCircle,
  FileText,
  Layers,
  Plus,
} from "lucide-react";
import VideoInfoCard from "../components/VideoInfoCard";
import KeyPointsSection from "../components/KeyPointsSection";
import McqQuizSection from "../components/McqQuizSection";
import TranscriptSection from "../components/TranscriptSection";
import LanguageSelector from "../components/LanguageSelector";

export default function SummaryResultsPage({
  video,
  language,
  onLanguageChange,
  onBackToDashboard,
}) {
  const [activeTab, setActiveTab] = useState("all");

  if (!video) {
    return null;
  }

  const tabs = [
    { id: "all", label: "Full brief", icon: Layers },
    { id: "summary", label: "Summary", icon: Sparkles },
    {
      id: "keypoints",
      label: "Key points",
      icon: ListChecks,
      count: video.keyPoints.length,
    },
    {
      id: "quiz",
      label: "MCQ quiz",
      icon: HelpCircle,
      count: video.quiz.length,
    },
    {
      id: "transcript",
      label: "Transcript",
      icon: FileText,
      count: video.transcript.length,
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
          <button
            type="button"
            onClick={onBackToDashboard}
            className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-4 text-[14px] font-medium text-[#111111] hover:bg-[#b29986]"
          >
            <Plus className="h-4 w-4" />
            <span>New video</span>
          </button>
        </div>
      </div>

      {/* Video Info Card */}
      <VideoInfoCard video={video} />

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
                  Summary
                </h2>
                <p className="mt-1 text-[14px] text-[#8f8f8f]">
                  Output language: {video.selectedLanguage?.name || "English"}
                </p>
              </div>
            </div>

            {/* TL;DR Callout */}
            <div className="mt-6 rounded-[12px] border-l-2 border-[#a08672] bg-[#111111] p-5">
              <div className="font-mono-tabular text-[12px] font-medium text-[#a08672]">
                TL;DR
              </div>
              <p className="mt-2 max-w-[65ch] text-base leading-[1.6] text-[#f2f2f2]">
                {video.summary.tldr}
              </p>
            </div>

            {/* Overview */}
            <div className="mt-6">
              <h3 className="text-[14px] font-medium text-[#8f8f8f]">
                Executive overview
              </h3>
              <p className="mt-2 max-w-[65ch] text-base leading-[1.65] text-[#d8d8d8]">
                {video.summary.overview}
              </p>
            </div>

            {/* Topic Breakdown */}
            {video.summary.sections?.length > 0 && (
              <div className="mt-8 grid gap-6 border-t border-white/[0.09] pt-6 md:grid-cols-3">
                {video.summary.sections.map((section) => (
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

        {showKeyPoints && <KeyPointsSection keyPoints={video.keyPoints} />}

        {showQuiz && <McqQuizSection key={video.id} quiz={video.quiz} />}

        {showTranscript && (
          <TranscriptSection transcript={video.transcript} />
        )}
      </div>
    </div>
  );
}
