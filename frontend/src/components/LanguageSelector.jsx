import { Globe } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "../utils/youtube";

export default function LanguageSelector({
  value = "en",
  onChange,
  compact = false,
  disabled = false,
  label = "Output language",
}) {
  return (
    <div>
      {!compact && label && (
        <span className="mb-2 block text-[13px] font-medium text-[#8f8f8f]">
          {label}
        </span>
      )}

      <div
        role="group"
        aria-label="Output language"
        className="inline-flex h-11 items-center gap-1 rounded-[8px] border border-white/[0.12] bg-[#111111] p-1"
      >
        <span className="hidden items-center pl-2 pr-1 text-[#a08672] sm:inline-flex">
          <Globe className="h-4 w-4" />
        </span>

        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = value === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              disabled={disabled}
              onClick={() => onChange(lang.code)}
              aria-pressed={isSelected}
              className={`inline-flex h-8.5 items-center gap-1.5 rounded-[6px] px-3 text-[13px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "bg-[#f2f2f2] text-[#111111]"
                  : "text-[#9c9c9c] hover:text-[#f2f2f2]"
              }`}
            >
              <span>{lang.code === "ta" ? "தமிழ்" : lang.name}</span>
              {!compact && lang.code === "ta" && (
                <span
                  className={`text-[12px] ${
                    isSelected ? "text-[#555555]" : "text-[#737373]"
                  }`}
                >
                  ({lang.name})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
