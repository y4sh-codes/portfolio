"use client";

import { useEffect, useRef } from "react";
import { animate, stagger, svg } from "animejs";

/**
 * Minimal anime.js v5 SVG circuit-trace divider that draws itself smoothly
 * when scrolled into view (subtle AI / systems engineering signature).
 */
export function AnimeCircuitLine({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      el.querySelectorAll<SVGCircleElement>(".anime-node").forEach((node) => {
        node.style.opacity = "1";
        node.style.transform = "scale(1)";
      });
      return;
    }

    const paths = el.querySelectorAll(".anime-trace");
    const drawables = svg.createDrawable(paths);

    // Start hidden
    animate(drawables, { draw: "0 0", duration: 0 });

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        animate(drawables, {
          draw: ["0 0", "0 1"],
          ease: "inOutCubic",
          duration: 1450,
          delay: stagger(160),
        });
        animate(el.querySelectorAll(".anime-node"), {
          scale: [0, 1],
          opacity: [0, 1],
          ease: "outElastic(1, 0.7)",
          duration: 950,
          delay: stagger(140, { start: 520 }),
        });
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1120 36"
      fill="none"
      aria-hidden="true"
      className={`h-8 w-full overflow-visible ${className}`}
    >
      <path
        className="anime-trace"
        d="M0 18 H320 L344 6 H480 L504 18 H760 L784 30 H960 L984 18 H1120"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
      <path
        className="anime-trace"
        d="M120 18 H320 L344 6 H440"
        stroke="var(--accent)"
        strokeOpacity="0.65"
        strokeWidth="1.35"
      />
      <circle
        cx="344"
        cy="6"
        r="3"
        fill="var(--accent)"
        className="anime-node origin-center opacity-0"
      />
      <circle
        cx="504"
        cy="18"
        r="2.6"
        fill="currentColor"
        fillOpacity="0.45"
        className="anime-node origin-center opacity-0"
      />
      <circle
        cx="784"
        cy="30"
        r="3"
        fill="var(--accent)"
        className="anime-node origin-center opacity-0"
      />
    </svg>
  );
}
