import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

const PROGRESS_STEPS = [
  {
    title: "Searching",
    detail: "Validating YouTube URL and extracting video ID",
  },
  {
    title: "Extracting YouTube captions",
    detail: "Retrieving transcript segments and preserving timestamps",
  },
  {
    title: "Synthesizing summaries",
    detail: "Writing Short English, Detailed English, and Tamil summaries",
  },
  {
    title: "Generating study brief & 5 MCQs",
    detail: "Extracting key points, main topics, concepts, and quiz questions",
  },
];

export default function LoadingState({ statusMessage }) {
  const [activeStep, setActiveStep] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setActiveStep((prev) =>
        prev < PROGRESS_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 2400);

    const clockTimer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(stepTimer);
      clearInterval(clockTimer);
    };
  }, []);

  const currentStep = PROGRESS_STEPS[activeStep];

  return (
    <div className="mx-auto max-w-4xl space-y-6" role="status" aria-live="polite">
      <div className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
              {statusMessage || currentStep.title}
            </span>
            <h3 className="mt-1 text-2xl text-[#f2f2f2]">
              Analyzing YouTube video
            </h3>
            <p className="mt-1 text-[14px] text-[#8f8f8f]">
              {currentStep.detail}
            </p>
          </div>
          <div className="font-mono-tabular shrink-0 rounded-[8px] border border-white/[0.1] bg-[#111111] px-3.5 py-2 text-[13px] text-[#d4d4d4]">
            Step {activeStep + 1}/{PROGRESS_STEPS.length} · {elapsedSeconds}s
          </div>
        </div>

        {/* Linear progress bar */}
        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#111111]">
          <div
            className="h-full rounded-full bg-[#a08672] transition-all duration-500"
            style={{
              width: `${((activeStep + 1) / PROGRESS_STEPS.length) * 100}%`,
            }}
          />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {PROGRESS_STEPS.map((step, index) => {
            const isDone = index < activeStep;
            const isCurrent = index === activeStep;
            return (
              <div
                key={step.title}
                className={`flex items-center gap-3 rounded-[12px] border px-4 py-3 text-[14px] transition-colors duration-200 ${
                  isDone
                    ? "border-white/[0.14] bg-[#111111] text-[#f2f2f2]"
                    : isCurrent
                      ? "border-[#a08672]/50 bg-[#111111] text-[#f2f2f2]"
                      : "border-white/[0.06] bg-[#151515] text-[#737373]"
                }`}
              >
                {isDone ? (
                  <Check className="h-4 w-4 shrink-0 text-[#a08672]" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#a08672]" />
                ) : (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4a4a4a]" />
                )}
                <span>{step.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skeleton Preview Rows */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[20px] border border-white/[0.08] bg-[#1c1c1c] p-6">
          <div className="skeleton-sweep h-4 w-24 rounded" />
          <div className="skeleton-sweep mt-4 h-6 w-4/5 rounded" />
          <div className="skeleton-sweep mt-3 h-4 w-2/3 rounded" />
        </div>
        <div className="rounded-[20px] border border-white/[0.08] bg-[#1c1c1c] p-6 md:col-span-2">
          <div className="skeleton-sweep h-4 w-32 rounded" />
          <div className="skeleton-sweep mt-4 h-4 w-full rounded" />
          <div className="skeleton-sweep mt-3 h-4 w-11/12 rounded" />
          <div className="skeleton-sweep mt-3 h-4 w-3/4 rounded" />
        </div>
      </div>
    </div>
  );
}
