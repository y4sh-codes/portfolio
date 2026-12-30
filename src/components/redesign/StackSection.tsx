"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import SplitHeading from "./SplitHeading";

const MARQUEE_ITEMS = [
  "Python",
  "C",
  "C++",
  "Java",
  "TypeScript",
  "JavaScript",
  "SQL",
  "Bash",
  "PyTorch",
  "Next.js",
  "Bun",
  "Linux",
  "Docker",
  "FastAPI",
  "MCP Servers",
  "Qdrant",
  "PostgreSQL",
  "GSAP",
  "Git",
];

export default function StackSection() {
  const [marqueePaused, setMarqueePaused] = useState(false);

  return (
    <section
      id="stack"
      className="relative overflow-x-clip px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div
        aria-hidden="true"
        data-drift="-9"
        style={{ color: "var(--watermark)" }}
        className="section-watermark pointer-events-none absolute -top-6 left-0 select-none whitespace-nowrap font-sans text-[clamp(7rem,19vw,16rem)] font-medium leading-none tracking-[-0.06em] will-change-transform"
      >
        TECH STACK
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="draw-line mb-12 h-px w-full origin-left bg-gradient-to-r from-line-strong via-line to-transparent will-change-transform" />
        <div className="reveal-section mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-xs text-accent">
              03 &nbsp;/&nbsp; stack
            </p>
            <SplitHeading primary="Tools I reach for" secondary="every day." />
          </div>
          <p className="max-w-xs font-mono text-xs text-subtle">
            pulled from active repositories &amp; daily Linux workflow
          </p>
        </div>

        {/* Languages full-width lead card + 2x2 Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {portfolio.stack.map((group) => (
            <article
              key={group.id}
              className={`spotlight-card stack-card rounded-2xl p-6 sm:p-7 ${
                group.id === "languages" ? "md:col-span-2" : ""
              }`}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-lg font-medium tracking-[-0.02em] text-paper">
                  {group.label}
                </h3>
                <span className="rounded-md border border-line bg-void px-2.5 py-1 font-mono text-[11px] text-accent/90">
                  $ {group.command}
                </span>
              </div>

              <p className="mb-6 text-sm leading-relaxed text-muted">
                {group.summary}
              </p>

              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="stack-pill glass-pill rounded-full border px-3 py-1 font-mono text-[11px] text-paper/85 transition-colors duration-200 hover:border-accent/55 hover:text-paper will-change-transform"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Quiet infinite marquee strip with accessible pause control */}
        <div className="mt-10 flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="relative flex-1 overflow-hidden rounded-full border border-line bg-surface/50 py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
          >
            <div
              className="marquee-track flex w-max animate-marquee items-center gap-8 px-4 font-mono text-xs tracking-wide text-subtle"
              style={
                marqueePaused ? { animationPlayState: "paused" } : undefined
              }
            >
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span key={`${item}-${idx}`} className="flex items-center gap-8">
                  <span className="whitespace-nowrap">{item}</span>
                  <span className="h-1 w-1 rounded-full bg-accent/45" />
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-pressed={marqueePaused}
            aria-label={
              marqueePaused ? "Resume tech marquee" : "Pause tech marquee"
            }
            className="glass-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-muted transition-colors hover:text-paper focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            {marqueePaused ? (
              <Play className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
