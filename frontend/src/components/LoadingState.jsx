import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

const STEPS = [
  "Fetching YouTube transcript",
  "Extracting key takeaways",
  "Writing structured summary",
  "Building knowledge quiz",
];

export default function LoadingState() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 430);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
              Processing transcript
            </span>
            <h3 className="mt-1 text-2xl text-[#f2f2f2]">
              Preparing your video brief
            </h3>
          </div>
          <span className="font-mono-tabular text-[14px] text-[#8f8f8f]">
            Step {activeStep + 1} of {STEPS.length}
          </span>
        </div>

        {/* Clean linear progress track */}
        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#111111]">
          <div
            className="h-full rounded-full bg-[#a08672] transition-all duration-300"
            style={{ width: `${((activeStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {STEPS.map((step, index) => {
            const isDone = index < activeStep;
            const isCurrent = index === activeStep;
            return (
              <div
                key={step}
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
                <span>{step}</span>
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
