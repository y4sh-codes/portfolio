"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "01_/\\[]{}<>#*$@~";

type Props = {
  text: string;
  trigger: boolean;
  delay?: number;
  duration?: number;
  className?: string;
};

/**
 * Lightweight CLI-style glyph scramble reveal.
 * Runs once when trigger turns true; leaves exact final text for reduced motion.
 */
export default function ScrambleText({
  text,
  trigger,
  delay = 0,
  duration = 680,
  className = "",
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !trigger) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      el.textContent = text;
      return;
    }

    let rafId = 0;
    const timeoutId = window.setTimeout(() => {
      const start = performance.now();
      const len = text.length;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const settled = Math.floor(progress * len);
        let out = "";
        for (let i = 0; i < len; i++) {
          const ch = text[i];
          if (ch === " " || i < settled) {
            out += ch;
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        el.textContent = out;
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          el.textContent = text;
        }
      };

      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
      if (el) el.textContent = text;
    };
  }, [text, trigger, delay, duration]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
