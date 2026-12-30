"use client";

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
 * Scroll-scrubbed dual-row kinetic typography interstitial inspired by
 * hsmkrt1996.com & carterogunsola.com. Row 1 drifts left, Row 2 drifts right.
 */
export default function KineticBand() {
  return (
    <div
      aria-hidden="true"
      className="kinetic-band relative overflow-hidden border-y border-line bg-void/50 py-8 backdrop-blur-[2px] sm:py-11"
    >
      <div className="space-y-3 sm:space-y-4">
        {/* Solid subtle row drifting left */}
        <div className="kinetic-row-left flex w-max items-center gap-8 whitespace-nowrap will-change-transform sm:gap-12">
          {[...ROW_ONE, ...ROW_ONE].map((item, i) => (
            <span
              key={`r1-${i}`}
              className="flex items-center gap-8 sm:gap-12"
            >
              <span className="font-sans text-[clamp(1.6rem,3.6vw,3.1rem)] font-light tracking-[-0.04em] text-paper/80">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent/65" />
            </span>
          ))}
        </div>

        {/* Hollow hairline-outlined row drifting right */}
        <div className="kinetic-row-right -ml-[18%] flex w-max items-center gap-8 whitespace-nowrap will-change-transform sm:gap-12">
          {[...ROW_TWO, ...ROW_TWO].map((item, i) => (
            <span
              key={`r2-${i}`}
              className="flex items-center gap-8 sm:gap-12"
            >
              <span
                className="font-sans text-[clamp(1.6rem,3.6vw,3.1rem)] font-light tracking-[-0.04em] text-transparent"
                style={{ WebkitTextStroke: "1px var(--stroke-outline)" }}
              >
                {item}
              </span>
              <span className="font-mono text-xs text-accent/55">{"//"}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
