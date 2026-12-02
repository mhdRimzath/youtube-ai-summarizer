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

export default function LandingPage({ onNavigate, onTrySample }) {
  const [marqueePaused, setMarqueePaused] = useState(false);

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
              takeaways, a searchable transcript, and a quiz.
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

              <button
                type="button"
                onClick={onTrySample}
                className="btn-taste inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-white/[0.16] bg-transparent px-6 text-[15px] font-medium text-[#f2f2f2] hover:border-white/[0.3] hover:bg-white/[0.04] sm:w-auto"
              >
                <span>View brief</span>
              </button>
            </div>
          </div>

          {/* Right Product Frame on Lit Sand Ground (7 cols) */}
          <div className="hero-enter-delay-1 relative lg:col-span-7">
            <div className="relative overflow-hidden rounded-[20px] bg-[#d9ccb7] p-5 sm:p-7">
              {/* Live HTML App Frame */}
              <div className="overflow-hidden rounded-[12px] border border-black/15 bg-[#151517] text-[#f2f2f2] shadow-2xl shadow-black/35">
                {/* Window Title Bar */}
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1c1c1e] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="font-mono-tabular ml-2 text-[12px] text-[#8f8f8f]">
                      youtube.com/watch?v=aircAruvnKk
                    </span>
                  </div>
                  <span className="font-mono-tabular rounded-[4px] bg-[#262628] px-2 py-0.5 text-[11px] text-[#a08672]">
                    EN
                  </span>
                </div>

                {/* Window Body */}
                <div className="space-y-4 p-5 sm:p-6">
                  <div>
                    <div className="font-mono-tabular text-[12px] text-[#8f8f8f]">
                      NeuralCraft Engineering · 24:18
                    </div>
                    <div className="mt-1 text-[18px] font-medium leading-snug text-[#f2f2f2]">
                      Building Reliable AI Agents: Tool Calling & Evaluations
                    </div>
                  </div>

                  {/* TL;DR Block */}
                  <div className="rounded-[8px] border-l-2 border-[#a08672] bg-[#1c1c1e] p-3.5">
                    <div className="font-mono-tabular text-[11px] font-medium text-[#a08672]">
                      TL;DR
                    </div>
                    <p className="mt-1 text-[14px] leading-[1.55] text-[#e5e5e5]">
                      Production AI agents succeed when constrained by bounded
                      workflows, typed tool schemas, and trace-based regression
                      evals rather than open-ended autonomous loops.
                    </p>
                  </div>

                  {/* Key Points + Mini Quiz Row */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[8px] border border-white/[0.08] bg-[#1c1c1e] p-3.5">
                      <span className="font-mono-tabular text-[12px] text-[#a08672]">
                        02:15
                      </span>
                      <div className="mt-1 text-[14px] font-medium text-[#f2f2f2]">
                        Prefer bounded workflows
                      </div>
                      <p className="mt-1 text-[13px] leading-snug text-[#9c9c9c]">
                        Cap step counts to stop compounding turn errors.
                      </p>
                    </div>

                    <div className="rounded-[8px] border border-white/[0.08] bg-[#1c1c1e] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-[12px] text-[#a08672]">
                          QUIZ · Q1
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[#f2f2f2]">
                        Why do open loops fail?
                      </div>
                      <p className="mt-1 text-[13px] leading-snug text-[#d4d4d4]">
                        Small errors compound across turns.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Single Opaque Float Fact Card (lower-left) */}
              <div className="mt-4 inline-flex items-center gap-2.5 rounded-[8px] border border-white/[0.12] bg-[#1c1c1c] px-3.5 py-2 text-[13px] text-[#f2f2f2] sm:absolute sm:bottom-5 sm:left-5 sm:mt-0">
                <span className="h-2 w-2 rounded-full bg-[#a08672]" />
                <span className="font-mono-tabular">
                  24:18 video · 5 takeaways · 4 quiz items
                </span>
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
            aria-label={marqueePaused ? "Resume format ticker" : "Pause format ticker"}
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
      <section className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10 lg:py-24 xl:px-0">
        <div className="max-w-2xl">
          <h2 className="text-[30px] leading-[1.1] tracking-[-0.03em] text-[#f2f2f2] sm:text-[44px]">
            Structured briefs from raw transcripts
          </h2>
          <p className="mt-4 text-base leading-[1.6] text-[#8f8f8f] sm:text-[18px]">
            Every video analysis produces four connected views in one workspace.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Card 1: Summary (Sand Panel) */}
          <div
            onClick={onTrySample}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onTrySample()}
            className="card-taste-link flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Distills long talks into summaries
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Read the executive TL;DR and section-by-section breakdown before
                deciding which parts of a video deserve your time.
              </p>
            </div>
            <div className="mt-7 overflow-hidden rounded-t-[12px] bg-[#d9ccb7] px-5 pt-5">
              <div className="rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4 text-left">
                <div className="font-mono-tabular text-[11px] text-[#a08672]">
                  EXECUTIVE OVERVIEW
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#e2e2e2]">
                  Instead of giving a language model unlimited autonomy,
                  high-reliability architectures combine bounded state machines
                  with strict JSON tool contracts.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Key Points (Sky Panel) */}
          <div
            onClick={onTrySample}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onTrySample()}
            className="card-taste-link flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Maps insights to timestamps
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Scan numbered takeaways tagged by topic and exact timestamp,
                then copy markdown notes into Notion or Obsidian.
              </p>
            </div>
            <div className="mt-7 overflow-hidden rounded-t-[12px] bg-[#c6d3df] px-5 pt-5">
              <div className="space-y-2 rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#f2f2f2]">
                    01 · Design narrow tool schemas
                  </span>
                  <span className="font-mono-tabular inline-flex items-center gap-1 text-[12px] text-[#a08672]">
                    <Clock className="h-3 w-3" />
                    07:40
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.08] pt-2 text-[13px]">
                  <span className="text-[#f2f2f2]">
                    02 · Separate working memory
                  </span>
                  <span className="font-mono-tabular inline-flex items-center gap-1 text-[12px] text-[#8f8f8f]">
                    <Clock className="h-3 w-3" />
                    13:05
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: MCQ Quiz (Sage Panel) */}
          <div
            onClick={onTrySample}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onTrySample()}
            className="card-taste-link flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Builds comprehension quizzes
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Test retention right after watching with generated
                multiple-choice questions, answer feedback, and explanations.
              </p>
            </div>
            <div className="mt-7 overflow-hidden rounded-t-[12px] bg-[#cdd6c6] px-5 pt-5">
              <div className="rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="text-[13px] font-medium text-[#f2f2f2]">
                  How should tools respond to invalid arguments?
                </div>
                <div className="mt-2.5 flex items-center gap-2 rounded-[6px] border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-[12px] text-emerald-100">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Return structured validation feedback</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Searchable Transcript (Sand Panel) */}
          <div
            onClick={onTrySample}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onTrySample()}
            className="card-taste-link flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 pb-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 sm:pb-0"
          >
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#f2f2f2]">
                Filters full video transcripts
              </h3>
              <p className="mt-2 max-w-[46ch] text-base leading-[1.55] text-[#d4d4d4]">
                Search exact phrases across speaker lines with highlighted
                matches and one-click transcript copying.
              </p>
            </div>
            <div className="mt-7 overflow-hidden rounded-t-[12px] bg-[#d9ccb7] px-5 pt-5">
              <div className="rounded-t-[10px] border border-black/15 border-b-0 bg-[#151517] p-4">
                <div className="flex items-center gap-2 rounded-[6px] border border-white/[0.1] bg-[#1c1c1e] px-2.5 py-1.5 text-[12px] text-[#8f8f8f]">
                  <Search className="h-3.5 w-3.5" />
                  <span>Pydantic validation</span>
                </div>
                <p className="mt-2.5 text-[13px] leading-snug text-[#d4d4d4]">
                  <span className="font-mono-tabular mr-2 text-[#a08672]">
                    07:40
                  </span>
                  When input fails{" "}
                  <span className="rounded bg-[#a08672]/35 px-1 text-white">
                    Pydantic validation
                  </span>
                  , pass a concise error back...
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: How It Works (Surface Band) */}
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
              Open the workspace to summarize a lecture, podcast, or tutorial in
              English or Tamil.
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
          <p>React, Vite, Tailwind CSS, FastAPI & Google Gemini</p>
        </div>
      </footer>
    </div>
  );
}
