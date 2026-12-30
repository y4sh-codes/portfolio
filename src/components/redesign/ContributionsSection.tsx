"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import fallbackData from "@/data/github-contributions.json";
import { portfolio } from "@/data/portfolio";
import { social } from "@/data/social";
import {
  buildContributionSummary,
  formatContributionDate,
  type ContributionDay,
  type ContributionResponse,
} from "@/lib/github";
import SplitHeading from "./SplitHeading";

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[#E5E3DC] border-[#D6D3C9] dark:bg-[#12151B] dark:border-white/[0.03]",
  1: "bg-[#BCEAD5] border-[#9CD9BE] dark:bg-[#0E3B2C] dark:border-[#14553F]/60",
  2: "bg-[#72CFA8] border-[#52BA8E] dark:bg-[#146648] dark:border-[#1C825C]/60",
  3: "bg-[#25A776] border-[#1B8A60] dark:bg-[#21A572] dark:border-[#2FC68C]/50",
  4: "bg-[#0B734E] border-[#07583C] dark:bg-[#3CE6A6] dark:border-[#6CF2BF]/60",
};

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

export default function ContributionsSection() {
  const [data, setData] = useState<ContributionResponse>(
    fallbackData as ContributionResponse,
  );
  const [hovered, setHovered] = useState<ContributionDay | null>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetch(
      `https://github-contributions-api.jogruber.de/v4/${portfolio.githubUsername}?y=last`,
      { signal: controller.signal },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((json: ContributionResponse | null) => {
        if (!active || !json?.contributions?.length) return;
        setData(json);
        setIsLive(true);
      })
      .catch(() => {
        // Silently keep the verified bundled snapshot when offline or rate-limited
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const summary = useMemo(() => buildContributionSummary(data), [data]);

  const stats = [
    {
      label: "contributions",
      value: summary.total,
      suffix: "",
      display: summary.total.toLocaleString("en-US"),
    },
    {
      label: "active days",
      value: summary.activeDays,
      suffix: "",
      display: String(summary.activeDays),
    },
    {
      label: "peak day",
      value: summary.peakCount,
      suffix: " contributions",
      display: `${summary.peakCount} contributions`,
    },
    {
      label: "longest streak",
      value: summary.longestStreak,
      suffix: "d",
      display: `${summary.longestStreak}d`,
    },
  ];

  return (
    <section
      id="activity"
      className="relative overflow-x-clip px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div
        aria-hidden="true"
        data-drift="9"
        style={{ color: "var(--watermark)" }}
        className="section-watermark pointer-events-none absolute -top-6 right-0 select-none whitespace-nowrap font-sans text-[clamp(7rem,19vw,16rem)] font-medium leading-none tracking-[-0.06em] will-change-transform"
      >
        CONTRIBUTIONS
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="draw-line mb-12 h-px w-full origin-left bg-gradient-to-r from-line-strong via-line to-transparent will-change-transform" />
        <div className="reveal-section mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-xs text-accent">
              02 &nbsp;/&nbsp; github activity
            </p>
            <SplitHeading
              primary="Proof of work,"
              secondary="one commit at a time."
            />
          </div>

          <a
            href={social.github}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor-label="GITHUB"
            className="glass-pill inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs text-paper transition-colors"
          >
            <FaGithub className="h-3.5 w-3.5" />
            <span>@{portfolio.githubUsername}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
          </a>
        </div>

        <div className="reveal-section spotlight-card rounded-2xl p-5 sm:p-7">
          {/* Stat header row */}
          <div className="mb-7 grid grid-cols-2 gap-4 border-b border-line pb-6 sm:grid-cols-4 sm:gap-6">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div
                  data-count={stat.value}
                  data-suffix={stat.suffix}
                  className="stat-counter font-sans text-2xl font-light tracking-[-0.03em] text-paper tabular-nums sm:text-3xl"
                >
                  {stat.display}
                </div>
                <div className="mt-1 font-mono text-[11px] text-subtle">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive heatmap container */}
          <div className="overflow-x-auto pb-2">
            <div className="inline-block min-w-full">
              {/* Month row */}
              <div className="mb-2 flex items-center pl-8">
                <div
                  className="relative h-4"
                  style={{ width: `${summary.weeks.length * 17}px` }}
                >
                  {summary.months.map((m) => (
                    <span
                      key={`${m.label}-${m.weekIndex}`}
                      style={{ left: `${m.weekIndex * 17}px` }}
                      className="absolute top-0 font-mono text-[10px] text-subtle"
                    >
                      {m.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Grid */}
              <div className="flex gap-2">
                <div className="grid w-6 shrink-0 grid-rows-7 gap-[2px] font-mono text-[9px] leading-none text-subtle">
                  {WEEKDAY_LABELS.map((label, i) => (
                    <span key={i} className="flex items-center">
                      {label}
                    </span>
                  ))}
                </div>

                <div
                  className="heatmap-grid flex gap-[2px]"
                  onMouseLeave={() => setHovered(null)}
                >
                  {summary.weeks.map((week, wIdx) => (
                    <div
                      key={wIdx}
                      className="heatmap-col grid grid-rows-7 gap-[2px] will-change-transform"
                    >
                      {week.map((day, dIdx) =>
                        day ? (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() => setHovered(day)}
                            onFocus={() => setHovered(day)}
                            aria-label={`${day.count} contributions on ${formatContributionDate(day.date)}`}
                            className="group flex h-[15px] w-[15px] items-center justify-center rounded-[3px] focus:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-void"
                          >
                            <span
                              className={`block h-[11px] w-[11px] rounded-[2.5px] border transition-transform duration-150 group-hover:scale-[1.25] group-focus-visible:scale-[1.25] ${LEVEL_CLASSES[day.level]}`}
                            />
                          </button>
                        ) : (
                          <span
                            key={`empty-${wIdx}-${dIdx}`}
                            className="h-[15px] w-[15px]"
                            aria-hidden="true"
                          />
                        ),
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom live readout + legend */}
          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-line pt-4 font-mono text-[11px] text-subtle sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  isLive ? "bg-accent" : "bg-accent/60"
                }`}
              />
              {hovered ? (
                <span className="text-paper/90">
                  <span className="text-accent">{hovered.count}</span>{" "}
                  contribution{hovered.count === 1 ? "" : "s"} on{" "}
                  {formatContributionDate(hovered.date)}
                </span>
              ) : (
                <span>
                  {summary.rangeLabel}
                  {isLive ? " · live" : ""}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span>less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={`h-[10px] w-[10px] rounded-[2px] border ${LEVEL_CLASSES[lvl]}`}
                />
              ))}
              <span>more</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
