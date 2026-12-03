import { useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
} from "lucide-react";
import StarRating from "../components/StarRating";
import { submitFeedback } from "../api/feedback";

const FEEDBACK_CATEGORIES = [
  "General Feedback",
  "Bug Report",
  "Feature Request",
  "User Experience",
  "Other",
];
const MIN_MESSAGE_LENGTH = 5;
const MAX_MESSAGE_LENGTH = 1500;
const INITIAL_FORM_VALUES = {
  name: "",
  email: "",
  category: "",
  rating: 0,
  message: "",
};

const inputClassName =
  "h-12 w-full rounded-[8px] border border-white/[0.12] bg-[#111111] px-3.5 text-base text-[#f2f2f2] outline-none transition-colors placeholder:text-[#737373] focus:border-[#a08672] disabled:cursor-not-allowed disabled:opacity-60";

export default function FeedbackPage({ onNavigate }) {
  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formStatus, setFormStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);

  const updateField = (field, value) => {
    setFormValues((previous) => ({ ...previous, [field]: value }));
    setFieldErrors((previous) => ({ ...previous, [field]: "" }));
    setFormStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submissionInFlight.current) return;

    const form = event.currentTarget;
    const errors = {};

    if (!formValues.name.trim()) {
      errors.name = "Enter your full name.";
    }

    const emailInput = form.elements.namedItem("email");
    if (!formValues.email.trim()) {
      errors.email = "Enter your email address.";
    } else if (!emailInput.validity.valid) {
      errors.email = "Enter a valid email address.";
    }

    if (!FEEDBACK_CATEGORIES.includes(formValues.category)) {
      errors.category = "Choose a feedback category.";
    }

    if (
      !Number.isInteger(formValues.rating) ||
      formValues.rating < 1 ||
      formValues.rating > 5
    ) {
      errors.rating = "Choose a rating from 1 to 5 stars.";
    }

    const trimmedMessage = formValues.message.trim();
    if (!trimmedMessage) {
      errors.message = "Enter your feedback message.";
    } else if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
      errors.message = `Enter at least ${MIN_MESSAGE_LENGTH} non-space characters.`;
    } else if (formValues.message.length > MAX_MESSAGE_LENGTH) {
      errors.message = `Keep your message within ${MAX_MESSAGE_LENGTH} characters.`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormStatus({
        type: "error",
        message: "Please review the highlighted fields.",
      });
      return;
    }

    setFieldErrors({});
    submissionInFlight.current = true;
    setIsSubmitting(true);
    setFormStatus(null);

    try {
      const result = await submitFeedback({
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        category: formValues.category,
        rating: formValues.rating,
        message: formValues.message.trim(),
        botcheck: form.elements.namedItem("botcheck").checked ? "on" : "",
      });

      setFormValues(INITIAL_FORM_VALUES);
      setFieldErrors({});
      setFormStatus({
        type: "success",
        message:
          result.message ||
          result.body?.message ||
          "Thanks! Your feedback was sent successfully.",
      });
    } catch (error) {
      setFormStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Feedback could not be sent. Please try again.",
      });
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="main-content"
      className="mx-auto max-w-[1080px] px-6 py-10 sm:py-14 lg:px-10 lg:py-16 xl:px-0"
    >
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="btn-taste mb-8 inline-flex h-10 items-center gap-2 rounded-[8px] border border-white/[0.14] px-3.5 text-sm font-medium text-[#d4d4d4] hover:border-white/[0.28] hover:bg-white/[0.04]"
        >
          <ArrowLeft className="h-4 w-4 text-[#a08672]" />
          <span>Back to home</span>
        </button>

        <header className="mb-8">
          <div className="font-mono-tabular text-[13px] font-medium uppercase tracking-[0.12em] text-[#c6a58d]">
            Your voice matters
          </div>
          <h1 className="mt-3 text-[36px] leading-[1.08] tracking-[-0.035em] text-[#f2f2f2] sm:text-[48px]">
            Help us make ClipBrief better
          </h1>
          <p className="mt-4 max-w-[58ch] text-base leading-[1.7] text-[#bdbdbd] sm:text-[18px]">
            Share a thought, report a problem, or tell us what would make your
            study workflow better.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
          className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 lg:p-10"
        >
          <input
            type="checkbox"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            style={{ display: "none" }}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="feedback-full-name"
                className="mb-2 block text-sm font-medium text-[#e5e5e5]"
              >
                Full Name <span className="text-rose-300">*</span>
              </label>
              <input
                id="feedback-full-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={120}
                required
                disabled={isSubmitting}
                value={formValues.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "feedback-name-error" : undefined
                }
                className={inputClassName}
                placeholder="Your name"
              />
              {fieldErrors.name && (
                <p id="feedback-name-error" className="mt-1.5 text-sm text-rose-300">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="feedback-email-address"
                className="mb-2 block text-sm font-medium text-[#e5e5e5]"
              >
                Email Address <span className="text-rose-300">*</span>
              </label>
              <input
                id="feedback-email-address"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                disabled={isSubmitting}
                value={formValues.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "feedback-email-error" : undefined
                }
                className={inputClassName}
                placeholder="you@example.com"
              />
              {fieldErrors.email && (
                <p id="feedback-email-error" className="mt-1.5 text-sm text-rose-300">
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label
              htmlFor="feedback-category"
              className="mb-2 block text-sm font-medium text-[#e5e5e5]"
            >
              Feedback Category <span className="text-rose-300">*</span>
            </label>
            <select
              id="feedback-category"
              name="category"
              required
              disabled={isSubmitting}
              value={formValues.category}
              onChange={(event) => updateField("category", event.target.value)}
              aria-invalid={Boolean(fieldErrors.category)}
              aria-describedby={
                fieldErrors.category ? "feedback-category-error" : undefined
              }
              className={`${inputClassName} ${
                formValues.category ? "" : "text-[#8f8f8f]"
              }`}
            >
              <option value="" disabled>
                Select a category
              </option>
              {FEEDBACK_CATEGORIES.map((category) => (
                <option
                  key={category}
                  value={category}
                  className="bg-[#1c1c1c] text-[#f2f2f2]"
                >
                  {category}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p
                id="feedback-category-error"
                className="mt-1.5 text-sm text-rose-300"
              >
                {fieldErrors.category}
              </p>
            )}
          </div>

          <div className="mt-6">
            <StarRating
              value={formValues.rating}
              onChange={(value) => updateField("rating", value)}
              errorId={fieldErrors.rating ? "feedback-rating-error" : undefined}
              disabled={isSubmitting}
            />
            {fieldErrors.rating && (
              <p
                id="feedback-rating-error"
                className="mt-1.5 text-sm text-rose-300"
                role="alert"
              >
                {fieldErrors.rating}
              </p>
            )}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="feedback-message"
                className="text-sm font-medium text-[#e5e5e5]"
              >
                Feedback Message <span className="text-rose-300">*</span>
              </label>
              <span
                className="font-mono-tabular text-xs text-[#8f8f8f]"
                aria-live="polite"
              >
                {formValues.message.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
            <textarea
              id="feedback-message"
              name="message"
              rows={7}
              maxLength={MAX_MESSAGE_LENGTH}
              required
              disabled={isSubmitting}
              value={formValues.message}
              onChange={(event) => updateField("message", event.target.value)}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={
                fieldErrors.message ? "feedback-message-error" : undefined
              }
              className="w-full resize-y rounded-[8px] border border-white/[0.12] bg-[#111111] px-3.5 py-3 text-base leading-[1.65] text-[#f2f2f2] outline-none transition-colors placeholder:text-[#737373] focus:border-[#a08672] disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="Tell us what’s working well or what we could improve..."
            />
            <p className="mt-2 text-sm text-[#8f8f8f]">
              Minimum {MIN_MESSAGE_LENGTH} non-space characters; maximum{" "}
              {MAX_MESSAGE_LENGTH}.
            </p>
            {fieldErrors.message && (
              <p
                id="feedback-message-error"
                className="mt-1.5 text-sm text-rose-300"
              >
                {fieldErrors.message}
              </p>
            )}
          </div>

          {formStatus && (
            <div
              className={`mt-6 flex items-start gap-3 rounded-[10px] border px-4 py-3 text-sm leading-relaxed ${
                formStatus.type === "success"
                  ? "border-emerald-400/25 bg-emerald-950/20 text-emerald-200"
                  : "border-rose-400/25 bg-rose-950/20 text-rose-200"
              }`}
              role={formStatus.type === "success" ? "status" : "alert"}
              aria-live="polite"
            >
              {formStatus.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              ) : (
                <MessageSquare className="mt-0.5 h-5 w-5 shrink-0" />
              )}
              <span>{formStatus.message}</span>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.09] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#8f8f8f]">
              Your feedback will be sent securely through Web3Forms.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-taste inline-flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-[#a08672] px-6 text-[15px] font-medium text-[#111111] hover:bg-[#b29986] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>
                {isSubmitting ? "Sending feedback..." : "Submit Feedback"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
