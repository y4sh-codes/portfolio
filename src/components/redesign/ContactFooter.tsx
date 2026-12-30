"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { socialLinks } from "@/data/social";
import Magnetic from "./Magnetic";
import SplitHeading from "./SplitHeading";
import { AnimeCircuitLine } from "./AnimeMotion";

type Props = {
  onJump: (id: string) => void;
};

export default function ContactFooter({ onJump }: Props) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const scheduleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      timerRef.current = null;
    }, 1800);
  };

  const copyEmail = async () => {
    if (!navigator.clipboard?.writeText) {
      setCopyState("failed");
      scheduleReset();
      return;
    }
    try {
      await navigator.clipboard.writeText(portfolio.email);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    scheduleReset();
  };

  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-line px-5 pb-12 pt-24 sm:px-8 sm:pt-32 lg:px-12"
    >
      {/* Subtle scroll-scrubbed rotating geometric reticle */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        fill="none"
        className="contact-reticle pointer-events-none absolute -right-24 top-10 h-[360px] w-[360px] text-paper opacity-[0.09] will-change-transform sm:h-[460px] sm:w-[460px]"
      >
        <circle cx="120" cy="120" r="110" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="120" cy="120" r="76" stroke="var(--accent)" strokeWidth="1" />
        <circle cx="120" cy="120" r="40" stroke="currentColor" strokeWidth="1" strokeDasharray="2 6" />
        <line x1="120" y1="0" x2="120" y2="240" stroke="currentColor" strokeWidth="0.7" />
        <line x1="0" y1="120" x2="240" y2="120" stroke="currentColor" strokeWidth="0.7" />
      </svg>

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-12 text-paper">
          <AnimeCircuitLine />
        </div>
        <div className="reveal-section flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 font-mono text-xs text-accent">
              05 &nbsp;/&nbsp; contact
            </p>
            <SplitHeading
              primary="Let's build something"
              secondary="worth shipping."
              className="!text-[clamp(2.4rem,6vw,4.8rem)] !leading-[1.02] !tracking-[-0.045em]"
            />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Open to AI engineering internships, research collaborations, and
              interesting systems work. Drop a note directly — I read everything.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-end">
            <Magnetic strength={0.2}>
              <a
                href={`mailto:${portfolio.email}`}
                data-cursor-label="EMAIL"
                className="group inline-flex items-center gap-2.5 rounded-full bg-paper px-6 py-3.5 text-sm font-medium text-void transition-transform duration-300 ease-outExpo hover:scale-[1.02]"
              >
                <span>{portfolio.email}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => void copyEmail()}
              data-cursor-label="COPY"
              className="glass-pill inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs text-muted transition-colors hover:text-paper"
            >
              {copyState === "copied" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-accent" />
                  <span className="text-accent">copied to clipboard</span>
                </>
              ) : copyState === "failed" ? (
                <>
                  <Copy className="h-3.5 w-3.5 text-muted" />
                  <span>copy failed — use email link</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>copy email</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Social pills */}
        <div className="reveal-section mt-16 flex flex-wrap items-center gap-2.5">
          {socialLinks
            .filter((l) => l.external)
            .map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs text-paper/85 transition-colors hover:text-paper"
              >
                <span className="font-medium">{link.label}</span>
                <span className="font-mono text-[11px] text-subtle">
                  {link.handle}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </a>
            ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 font-mono text-[11px] text-subtle sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="text-accent">y4sh@linux</span>
            <span>·</span>
            <span>
              © {new Date().getFullYear()} {portfolio.name}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onJump("home")}
            className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-paper"
          >
            <span>cd ~</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
