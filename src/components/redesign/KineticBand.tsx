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
      className="kinetic-band relative overflow-hidden border-y border-line bg-void/75 py-8 [contain:layout_style_paint] sm:py-11"
    >
      <div className="space-y-3 sm:space-y-4">
        {/* Solid subtle row drifting slowly left */}
        <div className="kinetic-row-left flex w-max items-center gap-8 whitespace-nowrap will-change-transform sm:gap-12">
          {[...ROW_ONE, ...ROW_ONE].map((item, i) => (
            <span
              key={`r1-${i}`}
              className="flex items-center gap-8 sm:gap-12"
            >
              <span className="font-sans text-[clamp(1.45rem,3.4vw,3rem)] font-light tracking-[-0.04em] text-paper/80">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent/65" />
            </span>
          ))}
        </div>

        {/* Hollow hairline-outlined row on desktop; lightweight muted fill on mobile */}
        <div className="kinetic-row-right -ml-[12%] flex w-max items-center gap-8 whitespace-nowrap will-change-transform sm:-ml-[16%] sm:gap-12">
          {[...ROW_TWO, ...ROW_TWO].map((item, i) => (
            <span
              key={`r2-${i}`}
              className="flex items-center gap-8 sm:gap-12"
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
  );
}
