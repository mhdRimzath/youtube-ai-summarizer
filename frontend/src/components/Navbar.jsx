import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Menu, MessageSquare, X } from "lucide-react";
import { submitFeedback } from "../api/feedback";

const NAV_ITEMS = [
  { id: "landing", label: "Home" },
  { id: "dashboard", label: "Workspace" },
  { id: "results", label: "Brief" },
];

export default function Navbar({ activePage, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const feedbackDialogRef = useRef(null);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState(null);
  const [feedbackToast, setFeedbackToast] = useState(null);

  useEffect(() => {
    if (!feedbackToast) return undefined;

    const timeoutId = window.setTimeout(() => {
      setFeedbackToast(null);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [feedbackToast]);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  const handleFeedbackSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = [
      ["name", "Please enter your name."],
      ["email", "Please enter your email address."],
      ["message", "Please enter a message."],
    ];

    fields.forEach(([fieldName, errorMessage]) => {
      const field = form.elements.namedItem(fieldName);
      field.setCustomValidity(
        field.value.trim() ? "" : errorMessage
      );
    });

    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim();
    const message = String(formData.get("message")).trim();
    setFeedbackSubmitting(true);
    setFeedbackStatus(null);

    try {
      await submitFeedback({ name, email, message });
      form.reset();
      setFeedbackStatus(null);
      feedbackDialogRef.current?.close();
      setFeedbackToast("Feedback email sent successfully.");
    } catch (error) {
      setFeedbackStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Feedback could not be sent. Please try again.",
      });
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.11] bg-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[#a08672] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#111111]"
      >
        Skip to content
      </a>

      <div className="relative mx-auto flex h-14 max-w-[1280px] items-center justify-between px-6 lg:h-[72px] lg:px-10 xl:px-0">
        {/* Dealt geometric arc mark + wordmark */}
        <button
          type="button"
          onClick={() => handleSelect("landing")}
          className="flex items-center gap-3 text-left focus-visible:outline-2"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="6"
              stroke="rgba(242,242,242,0.22)"
              strokeWidth="1.5"
            />
            <path
              d="M7 15.5C7 11.358 10.358 8 14.5 8H17"
              stroke="#a08672"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="15.5" cy="14.5" r="2" fill="#f2f2f2" />
          </svg>
          <span className="text-[20px] font-medium tracking-[-0.02em] text-[#f2f2f2]">
            ClipBrief
          </span>
        </button>

        {/* Desktop Nav */}
        <nav
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-8 md:flex"
          aria-label="Primary"
        >
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={isActive ? "page" : undefined}
                className={`link-underline relative py-1 text-[15px] font-medium transition-colors duration-150 ${
                  isActive
                    ? "text-[#f2f2f2]"
                    : "text-[#8f8f8f] hover:text-[#f2f2f2]"
                }`}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-[#a08672]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFeedbackStatus(null);
              feedbackDialogRef.current?.showModal();
            }}
            className="btn-taste inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-white/[0.14] bg-[#1c1c1c] px-3 text-[14px] font-medium text-[#f2f2f2] transition-colors hover:border-white/[0.25] sm:px-4"
          >
            <MessageSquare className="h-4 w-4 text-[#a08672]" />
            <span>Feedback</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-white/[0.14] bg-[#1c1c1c] text-[#f2f2f2] transition-colors hover:border-white/[0.25] md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Sheet */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.11] bg-[#111111] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-14 items-center justify-between border-b border-white/[0.08] text-left text-base font-medium ${
                    isActive ? "text-[#f2f2f2]" : "text-[#8f8f8f]"
                  }`}
                >
                  <span>{label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a08672]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <dialog
        ref={feedbackDialogRef}
        aria-labelledby="feedback-title"
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-[16px] border border-white/[0.12] bg-[#1c1c1c] p-0 text-[#f2f2f2] shadow-2xl backdrop:bg-black/70"
      >
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 id="feedback-title" className="text-2xl">
                Send feedback
              </h2>
              <p className="mt-1 text-sm text-[#a8a8a8]">
                Tell us what you think about ClipBrief.
              </p>
            </div>
            <button
              type="button"
              onClick={() => feedbackDialogRef.current?.close()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-white/[0.14] text-[#d4d4d4] transition-colors hover:border-white/[0.25] hover:text-white"
              aria-label="Close feedback form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="feedback-name"
                className="mb-1.5 block text-sm font-medium text-[#e5e5e5]"
              >
                Name
              </label>
              <input
                id="feedback-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={120}
                required
                onInput={(event) => event.currentTarget.setCustomValidity("")}
                className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#111111] px-3.5 text-base text-[#f2f2f2] outline-none focus:border-[#a08672]"
              />
            </div>

            <div>
              <label
                htmlFor="feedback-email"
                className="mb-1.5 block text-sm font-medium text-[#e5e5e5]"
              >
                Email
              </label>
              <input
                id="feedback-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                onInput={(event) => event.currentTarget.setCustomValidity("")}
                className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#111111] px-3.5 text-base text-[#f2f2f2] outline-none focus:border-[#a08672]"
              />
            </div>

            <div>
              <label
                htmlFor="feedback-message"
                className="mb-1.5 block text-sm font-medium text-[#e5e5e5]"
              >
                Message
              </label>
              <textarea
                id="feedback-message"
                name="message"
                rows={5}
                maxLength={5000}
                required
                onInput={(event) => event.currentTarget.setCustomValidity("")}
                className="w-full resize-y rounded-[8px] border border-white/[0.12] bg-[#111111] px-3.5 py-3 text-base text-[#f2f2f2] outline-none focus:border-[#a08672]"
              />
            </div>

            <p className="text-sm leading-relaxed text-[#a8a8a8]">
              Your feedback will be sent securely through Web3Forms.
            </p>

            {feedbackStatus && (
              <p
                role={feedbackStatus.type === "error" ? "alert" : "status"}
                className={`text-sm leading-relaxed ${
                  feedbackStatus.type === "error"
                    ? "text-rose-300"
                    : "text-emerald-300"
                }`}
              >
                {feedbackStatus.message}
              </p>
            )}

            <button
              type="submit"
              disabled={feedbackSubmitting}
              className="btn-taste inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[15px] font-medium text-[#111111] hover:bg-[#b29986] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <MessageSquare className="h-4 w-4" />
              <span>{feedbackSubmitting ? "Sending..." : "Send feedback"}</span>
            </button>
          </form>
        </div>
      </dialog>

      {feedbackToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[80] flex items-center gap-3 rounded-[10px] border border-emerald-400/25 bg-[#1c1c1c] px-4 py-3 text-sm text-[#f2f2f2] shadow-xl"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>{feedbackToast}</span>
        </div>
      )}
    </header>
  );
}
