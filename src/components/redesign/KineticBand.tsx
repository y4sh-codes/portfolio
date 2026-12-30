"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

const ROW_ONE = [
  "DEEP LEARNING",
  "AGENTIC SYSTEMS",
  "LINUX WORKFLOW",
  "FLOW MATCHING",
  "PYTORCH",
  "MCP PROTOCOLS",
];

const ROW_TWO = [
  "VISION TRANSFORMERS",
  "TYPESCRIPT",
  "VECTOR MEMORY",
  "BUN & FASTAPI",
  "SYSTEMS DESIGN",
  "CLEAN UI",
];

/**
 * Ambient dual-row auto-scrolling headline ticker (same design, zero scroll lag).
 * Row 1 drifts continuously left; Row 2 drifts continuously right with its
 * original horizontal stagger preserved. Includes an accessible pause control.
 */
export default function KineticBand() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="kinetic-band relative overflow-hidden border-y border-line bg-void/75 py-8 [contain:layout_style_paint] sm:py-11">
      <div aria-hidden="true" className="space-y-3 sm:space-y-4">
        {/* Solid subtle row auto-scrolling left */}
        <div
          className="marquee-track flex w-max animate-marquee-slow items-center whitespace-nowrap will-change-transform"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {[...ROW_ONE, ...ROW_ONE].map((item, i) => (
            <span
              key={`r1-${i}`}
              className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
            >
              <span className="font-sans text-[clamp(1.45rem,3.4vw,3rem)] font-light tracking-[-0.04em] text-paper/80">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent/65" />
            </span>
          ))}
        </div>

        {/* Hollow hairline-outlined row on desktop; lightweight muted fill on mobile */}
        <div className="-ml-[12%] sm:-ml-[16%]">
          <div
            className="marquee-track flex w-max animate-marquee-reverse-slow items-center whitespace-nowrap will-change-transform"
            style={paused ? { animationPlayState: "paused" } : undefined}
          >
            {[...ROW_TWO, ...ROW_TWO].map((item, i) => (
              <span
                key={`r2-${i}`}
                className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
              >
                <span className="kinetic-outline font-sans text-[clamp(1.45rem,3.4vw,3rem)] font-light tracking-[-0.04em] text-paper/30 md:text-transparent">
                  {item}
                </span>
                <span className="font-mono text-xs text-accent/55">{"//"}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle pause/resume control for keyboard and touch accessibility */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "Resume headline ticker" : "Pause headline ticker"}
        className="glass-pill absolute bottom-2.5 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border text-muted transition-colors hover:text-paper focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
      >
        {paused ? (
          <Play className="h-3 w-3 fill-current" />
        ) : (
          <Pause className="h-3 w-3" />
        )}
      </button>
    </div>
  );
}
