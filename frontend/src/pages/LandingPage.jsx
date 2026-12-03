import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Search,
} from "lucide-react";

const MARQUEE_ITEMS = [
  "Lectures",
  "Technical talks",
  "Podcasts",
  "Tutorials",
  "Documentaries",
  "English",
  "தமிழ் (Tamil)",
  "Key takeaways",
  "MCQ quizzes",
  "Transcripts",
];

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Paste a YouTube link",
    description:
      "Enter any standard watch URL, short link, or YouTube Shorts address.",
  },
  {
    number: "02",
    title: "Choose English or Tamil",
    description:
      "Switch the summary output between English and Tamil with one click.",
  },
  {
    number: "03",
    title: "Review, quiz, and export",
    description:
      "Search the transcript, check comprehension with MCQs, or copy markdown.",
  },
];

export default function LandingPage({ onNavigate, hasActiveBrief = false }) {
  const [marqueePaused, setMarqueePaused] = useState(false);

  const handlePrimaryOrBrief = () => {
    onNavigate(hasActiveBrief ? "results" : "dashboard");
  };

  return (
    <div id="main-content">
      {/* Screen 1: Split Hero */}
      <section className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] items-center px-6 py-12 lg:px-10 lg:py-14 xl:px-0">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Text Column (5 cols) */}
          <div className="hero-enter lg:col-span-5">
            <p className="font-mono-tabular text-[14px] text-[#8f8f8f]">
              English & Tamil summaries · key points, and quiz
            </p>

            <h1 className="mt-4 text-[38px] leading-[1.04] tracking-[-0.03em] text-[#f2f2f2] sm:text-[54px] lg:text-[66px] lg:tracking-[-0.04em]">
              YouTube video summarizer for deep study
            </h1>

            <p className="mt-6 max-w-[42ch] text-[18px] leading-[1.55] text-[#d4d4d4] sm:text-[20px]">
              Turn a 60-minute lecture into a 2-minute brief, timestamped
              takeaways, a searchable transcript, and a 5-question quiz.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onNavigate("dashboard")}
                className="btn-taste inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[#a08672] px-6 text-[15px] font-medium text-[#111111] hover:bg-[#b29986] sm:w-auto"
              >
                <span>Open workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {hasActiveBrief ? (
                <button
                  type="button"
                  onClick={() => onNavigate("results")}
                  className="btn-taste inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-white/[0.16] bg-transparent px-6 text-[15px] font-medium text-[#f2f2f2] hover:border-white/[0.3] hover:bg-white/[0.04] sm:w-auto"
                >
                  <span>View current brief</span>
                </button>
              ) : (
                <a
                  href="#features"
                  className="btn-taste inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-white/[0.16] bg-transparent px-6 text-[15px] font-medium text-[#f2f2f2] hover:border-white/[0.3] hover:bg-white/[0.04] sm:w-auto"
                >
                  <span>See workflow</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Product Frame on Lit Sand Ground (7 cols) */}
          <div className="hero-enter-delay-1 relative lg:col-span-7">
            <div className="relative overflow-hidden rounded-[20px] bg-[#d9ccb7] p-5 sm:p-7">
              <div className="overflow-hidden rounded-[12px] border border-black/15 bg-[#151517] text-[#f2f2f2] shadow-2xl shadow-black/35">
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1c1c1e] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="font-mono-tabular ml-2 text-[12px] text-[#8f8f8f]">
                      POST /api/summarize
                    </span>
                  </div>
                  <span className="font-mono-tabular rounded-[4px] bg-[#262628] px-2 py-0.5 text-[11px] text-[#a08672]">
                    EN · TA
                  </span>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div>
                    <div className="font-mono-tabular text-[12px] text-[#8f8f8f]">
                      Transcript + Gemini pipeline
                    </div>
                    <div className="mt-1 text-[18px] font-medium leading-snug text-[#f2f2f2]">
                      English & Tamil study briefs with grounded citations
                    </div>
                  </div>

                  <div className="rounded-[8px] border-l-2 border-[#a08672] bg-[#1c1c1e] p-3.5">
                    <div className="font-mono-tabular text-[11px] font-medium text-[#a08672]">
                      OUTPUTS
                    </div>
                    <p className="mt-1 text-[14px] leading-[1.55] text-[#e5e5e5]">
                      Short & detailed English summaries, Tamil summary, 5–10
                      timestamped key points, main topics, concepts, and 5 MCQs.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[8px] border border-white/[0.08] bg-[#1c1c1e] p-3.5">
                      <span className="font-mono-tabular text-[12px] text-[#a08672]">
                        CHUNKING
                      </span>
                      <div className="mt-1 text-[14px] font-medium text-[#f2f2f2]">
                        Long video support
                      </div>
                      <p className="mt-1 text-[13px] leading-snug text-[#9c9c9c]">
                        Map-reduce summarization with zero silent truncation.
                      </p>
                    </div>

                    <div className="rounded-[8px] border border-white/[0.08] bg-[#1c1c1e] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-[12px] text-[#a08672]">
                          QUIZ
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[#f2f2f2]">
                        5 validated MCQs
                      </div>
                      <p className="mt-1 text-[13px] leading-snug text-[#d4d4d4]">
                        Four options, answer key, and transcript explanation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Dealt Moment: Marquee Row with Pause Control */}
      <section
        aria-label="Supported formats and languages"
        className="border-y border-white/[0.08] bg-[#161616] py-5"
      >
        <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-6 lg:px-10 xl:px-0">
          <div
            className={`marquee-wrap relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${
              marqueePaused ? "marquee-paused" : ""
            }`}
          >
            <div className="marquee-track items-center gap-8">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="font-mono-tabular whitespace-nowrap text-[14px] text-[#9a9a9a]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMarqueePaused((prev) => !prev)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-[#1c1c1c] text-[#f2f2f2] transition-colors hover:border-[#a08672]"
            aria-label={
              marqueePaused ? "Resume format ticker" : "Pause format ticker"
            }
          >
            {marqueePaused ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </section>

      {/* Section 2: 2x2 Feature Cards with Lit Panels */}
      <section
        id="features"
        className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10 lg:py-24 xl:px-0"
      >
        <div className="max-w-2xl">
          <h2 className="text-[30px] leading-[1.1] tracking-[-0.03em] text-[#f2f2f2] sm:text-[44px]">
            Structured briefs from raw transcripts
          </h2>
          <p className="mt-4 text-base leading-[1.6] text-[#8f8f8f] sm:text-[18px]">
            Every analyzed video produces bilingual summaries, key points,
            concepts, and an interactive quiz.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <button
            type="button"
            onClick={handlePrimaryOrBrief}
            className="card-taste-link flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Distills long talks into summaries
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Generates a short English summary, a detailed English overview,
                and a full Tamil summary grounded in the video captions.
              </p>
            </div>
            <div className="mt-7 w-full overflow-hidden rounded-t-[12px] bg-[#d9ccb7] px-5 pt-5">
              <div className="rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="font-mono-tabular text-[11px] text-[#a08672]">
                  ENGLISH + TAMIL
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#e2e2e2]">
                  Chunked map-reduce synthesis covers every minute of long
                  lectures without silent truncation.
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handlePrimaryOrBrief}
            className="card-taste-link flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Maps insights to timestamps
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Extracts 5 to 10 key takeaways, main topics, and core concepts
                with exact transcript timestamps.
              </p>
            </div>
            <div className="mt-7 w-full overflow-hidden rounded-t-[12px] bg-[#c6d3df] px-5 pt-5">
              <div className="space-y-2 rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#f2f2f2]">01 · Main topics</span>
                  <span className="font-mono-tabular inline-flex items-center gap-1 text-[12px] text-[#a08672]">
                    <Clock className="h-3 w-3" />
                    MM:SS
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.08] pt-2 text-[13px]">
                  <span className="text-[#f2f2f2]">02 · Important concepts</span>
                  <span className="font-mono-tabular text-[12px] text-[#8f8f8f]">
                    Grounded
                  </span>
                </div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handlePrimaryOrBrief}
            className="card-taste-link flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Builds comprehension quizzes
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Creates 5 validated multiple-choice questions with instant
                answer checks and regenerate support.
              </p>
            </div>
            <div className="mt-7 w-full overflow-hidden rounded-t-[12px] bg-[#cdd6c6] px-5 pt-5">
              <div className="rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="text-[13px] font-medium text-[#f2f2f2]">
                  POST /api/generate-quiz
                </div>
                <div className="mt-2.5 flex items-center gap-2 rounded-[6px] border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-[12px] text-emerald-100">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>4 distinct options + explanation</span>
                </div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handlePrimaryOrBrief}
            className="card-taste-link flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Filters full video transcripts
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Search exact phrases across preserved YouTube timestamps and
                copy full transcripts or markdown notes.
              </p>
            </div>
            <div className="mt-7 w-full overflow-hidden rounded-t-[12px] bg-[#d9ccb7] px-5 pt-5">
              <div className="rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="flex items-center gap-2 rounded-[6px] border border-white/[0.1] bg-[#1c1c1e] px-2.5 py-1.5 text-[12px] text-[#8f8f8f]">
                  <Search className="h-3.5 w-3.5" />
                  <span>Search transcript...</span>
                </div>
                <p className="mt-2.5 text-[13px] leading-snug text-[#d4d4d4]">
                  Every segment preserves start time and duration directly from
                  YouTube captions.
                </p>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Section 3: How It Works */}
      <section className="border-y border-white/[0.08] bg-[#1c1c1c] py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10 xl:px-0">
          <div className="max-w-xl">
            <h2 className="text-[30px] leading-[1.1] tracking-[-0.03em] text-[#f2f2f2] sm:text-[42px]">
              Three steps from link to recall
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.number}
                className="border-t border-white/[0.12] pt-6"
              >
                <span className="font-mono-tabular text-[14px] font-medium text-[#a08672]">
                  {item.number}
                </span>
                <h3 className="mt-3 text-[20px] font-medium text-[#f2f2f2]">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-[1.55] text-[#d4d4d4]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Close + Footer */}
      <footer className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10 xl:px-0">
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.1] pb-16 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="text-[32px] leading-[1.1] tracking-[-0.03em] text-[#f2f2f2] sm:text-[48px]">
              Turn your next video into notes
            </h2>
            <p className="mt-4 text-base text-[#8f8f8f] sm:text-[18px]">
              Open the workspace to analyze a YouTube video in English or Tamil.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="btn-taste inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#a08672] px-6 text-base font-medium text-[#111111] hover:bg-[#b29986]"
          >
            <span>Open workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-[14px] text-[#8f8f8f] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-[#f2f2f2]">
            <span className="font-medium">ClipBrief</span>
            <span className="text-[#737373]">·</span>
            <span className="text-[#8f8f8f]">2026</span>
          </div>
          <p>Built by ABM. Rimzath</p>
        </div>
      </footer>
    </div>
  );
}
