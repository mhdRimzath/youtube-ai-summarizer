import { useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";

const NAV_ITEMS = [
  { id: "landing", label: "Home" },
  { id: "dashboard", label: "Workspace" },
  { id: "results", label: "Brief" },
];

export default function Navbar({ activePage, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.11] bg-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[#a08672] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#111111]"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-6 lg:h-[72px] lg:px-10 xl:px-0">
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
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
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

        {/* Desktop Single Primary Action */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => handleSelect("dashboard")}
            className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[15px] font-medium text-[#111111] hover:bg-[#b29986]"
          >
            <span>Open workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Controls (primary + 44x44 toggle) */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => handleSelect("dashboard")}
            className="btn-taste inline-flex h-10 items-center rounded-[8px] bg-[#a08672] px-3.5 text-sm font-medium text-[#111111]"
          >
            Workspace
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-white/[0.14] bg-[#1c1c1c] text-[#f2f2f2] transition-colors hover:border-white/[0.25]"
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
            <button
              type="button"
              onClick={() => handleSelect("dashboard")}
              className="btn-taste mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-[#a08672] text-base font-medium text-[#111111]"
            >
              <span>Open workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
