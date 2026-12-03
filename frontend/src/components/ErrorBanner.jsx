import { AlertTriangle, RotateCcw, X } from "lucide-react";

export default function ErrorBanner({ error, onRetry, onDismiss }) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="rounded-[12px] border border-rose-400/35 bg-rose-950/25 p-5 text-[#f2f2f2]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-medium text-rose-100">
                Analysis could not be completed
              </span>
              {error.code && (
                <span className="font-mono-tabular rounded-[4px] border border-rose-400/30 bg-rose-950/50 px-2 py-0.5 text-[11px] text-rose-200">
                  {error.code}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-rose-100/90">
              {error.message}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:pl-4">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="btn-taste inline-flex h-10 items-center gap-1.5 rounded-[8px] bg-[#f2f2f2] px-3.5 text-[13px] font-medium text-[#111111] hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss error notification"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-white/[0.12] text-[#d4d4d4] transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
