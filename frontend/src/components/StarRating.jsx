import { Star } from "lucide-react";

const RATINGS = [1, 2, 3, 4, 5];

export default function StarRating({
  value,
  onChange,
  errorId,
  disabled = false,
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-[#e5e5e5]">
        Rating <span className="text-rose-300">*</span>
      </legend>
      <div
        className="flex items-center gap-1"
        role="radiogroup"
        aria-label="Rating from 1 to 5 stars"
        aria-describedby={errorId}
      >
        {RATINGS.map((rating) => (
          <label
            key={rating}
            className={`group relative inline-flex h-11 w-11 items-center justify-center rounded-[8px] transition-colors focus-within:outline-2 focus-within:outline-[#a08672] ${
              disabled
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-white/[0.05]"
            }`}
          >
            <input
              type="radio"
              name="rating"
              value={rating}
              checked={value === rating}
              onChange={() => onChange(rating)}
              required={rating === 1}
              disabled={disabled}
              className="peer sr-only"
              aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
            />
            <Star
              className={`h-6 w-6 transition-colors ${
                rating <= value
                  ? "fill-[#c6a58d] text-[#c6a58d]"
                  : "text-[#737373] group-hover:text-[#c6a58d]"
              }`}
            />
            <span className="sr-only">
              {rating} {rating === 1 ? "star" : "stars"}
            </span>
          </label>
        ))}
        <span className="ml-3 text-sm text-[#a8a8a8]" aria-live="polite">
          {value > 0
            ? `${value} out of 5`
            : "Select a rating"}
        </span>
      </div>
    </fieldset>
  );
}
