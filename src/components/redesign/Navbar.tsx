"use client";

import { Command, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { portfolio } from "@/data/portfolio";

const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "activity", label: "Activity" },
  { id: "stack", label: "Stack" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

type Props = {
  activeSection: string;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onJump: (id: string) => void;
  onOpenPalette: () => void;
  progressRef: React.RefObject<HTMLDivElement | null>;
};

export default function Navbar({
  activeSection,
  theme,
  onToggleTheme,
  onJump,
  onOpenPalette,
  progressRef,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      {/* Scrubbed top scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] bg-line"
      >
        <div
          ref={progressRef}
          className="h-full origin-left scale-x-0 bg-gradient-to-r from-accent/60 via-accent to-paper will-change-transform"
        />
      </div>

      <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-line bg-void/85 px-3 py-2 backdrop-blur-md transition-colors duration-300 sm:px-4">
          <button
            type="button"
            onClick={() => onJump("home")}
            className="group flex items-center gap-2.5 rounded-full px-2 py-1 text-sm font-medium text-paper transition-colors"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-accent" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="font-mono text-xs tracking-tight text-paper/90 group-hover:text-paper">
              ~/{portfolio.handle}
            </span>
          </button>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "location" : undefined}
                  onClick={() => onJump(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                    active
                      ? "bg-paper/[0.09] text-paper"
                      : "text-muted hover:text-paper"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              data-cursor-label="THEME"
              className="glass-pill flex h-8 w-8 items-center justify-center rounded-full border text-muted transition-colors hover:text-paper"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 transition-transform duration-300 hover:rotate-45" />
              ) : (
                <Moon className="h-3.5 w-3.5 transition-transform duration-300 hover:-rotate-12" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette"
              data-cursor-label="CMD"
              className="glass-pill flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:text-paper"
            >
              <Command className="h-3 w-3 text-accent" />
              <span className="hidden sm:inline">cmd</span>
              <kbd className="hidden rounded border border-line px-1 text-[10px] text-subtle sm:inline">
                K
              </kbd>
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="glass-pill flex h-8 w-8 items-center justify-center rounded-full border text-muted transition-colors hover:text-paper md:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-line bg-surface/95 p-2 backdrop-blur-md md:hidden"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={activeSection === item.id ? "location" : undefined}
                onClick={() => {
                  onJump(item.id);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  activeSection === item.id
                    ? "bg-paper/[0.08] text-paper"
                    : "text-muted hover:text-paper"
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-subtle">
                  ./{item.id}
                </span>
              </button>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
