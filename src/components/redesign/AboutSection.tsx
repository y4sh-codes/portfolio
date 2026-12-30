"use client";

import { portfolio } from "@/data/portfolio";
import { education } from "@/data/education";
import MiniTerminal from "./MiniTerminal";
import SplitHeading from "./SplitHeading";
import { AnimeCircuitLine } from "./AnimeMotion";

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-x-clip px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div
        aria-hidden="true"
        data-drift="8"
        style={{ color: "var(--watermark)" }}
        className="section-watermark pointer-events-none absolute -top-6 right-0 select-none whitespace-nowrap font-sans text-[clamp(7rem,19vw,16rem)] font-medium leading-none tracking-[-0.06em] will-change-transform"
      >
        ABOUT
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-10 text-paper">
          <AnimeCircuitLine />
        </div>
        <div className="reveal-section mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-xs text-accent">
              04 &nbsp;/&nbsp; about
            </p>
            <SplitHeading primary="About me" />
          </div>
          <p className="max-w-xs font-mono text-xs text-subtle">
            {portfolio.timezone} · {portfolio.location}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Bio + Education */}
          <div className="reveal-section space-y-8 lg:col-span-6">
            <div className="space-y-4 text-[15px] leading-[1.72] text-muted sm:text-base">
              {portfolio.about.map((paragraph, i) => (
                <p key={i} className={i === 0 ? "text-paper/90" : ""}>
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Education timeline */}
            <div className="border-t border-line pt-7">
              <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
                Education
              </p>
              <div className="space-y-4">
                {[...education].reverse().map((item) => (
                  <div
                    key={item.level}
                    className="edu-card flex flex-col justify-between gap-1 rounded-xl border border-line bg-surface/60 px-4 py-3.5 will-change-transform sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-paper">
                        {item.degree
                          ? `${item.degree} · ${item.year}`
                          : item.level}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {item.branch
                          ? `${item.branch} — ${item.institution}`
                          : item.institution}
                      </p>
                    </div>
                    <div className="shrink-0 sm:text-right">
                      <span className="font-mono text-base font-medium text-paper">
                        {item.score}
                      </span>
                      <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-subtle sm:ml-0 sm:block">
                        {item.scoreLabel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Tasteful interactive mini terminal + domain tags */}
          <div className="reveal-section flex flex-col justify-between gap-6 lg:col-span-6">
            <MiniTerminal />

            <div className="rounded-2xl border border-line bg-surface/60 p-5">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
                Core Focus
              </p>
              <div className="flex flex-wrap gap-2">
                {portfolio.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-line bg-void px-3 py-1 font-mono text-[11px] text-paper/80"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
