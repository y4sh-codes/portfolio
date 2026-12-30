"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

type Props = {
  onComplete: () => void;
};

type Quote = {
  text: string;
  author: string;
  role: string;
};

const QUOTES: Quote[] = [
  {
    text: "Talk is cheap. Show me the code.",
    author: "Linus Torvalds",
    role: "Creator of Linux & Git",
  },
  {
    text: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
    role: "Computer Scientist",
  },
  {
    text: "First, solve the problem. Then, write the code.",
    author: "John Johnson",
    role: "Software Engineer",
  },
  {
    text: "Programs must be written for people to read, and only incidentally for machines to execute.",
    author: "Harold Abelson",
    role: "SICP Co-author, MIT",
  },
  {
    text: "Make it work, make it right, make it fast.",
    author: "Kent Beck",
    role: "Creator of Extreme Programming",
  },
  {
    text: "The only way to learn a new programming language is by writing programs in it.",
    author: "Dennis Ritchie",
    role: "Creator of C & Unix",
  },
  {
    text: "When in doubt, use brute force.",
    author: "Ken Thompson",
    role: "Co-creator of Unix & Go",
  },
  {
    text: "Controlling complexity is the essence of computer programming.",
    author: "Brian Kernighan",
    role: "Co-author of The C Programming Language",
  },
  {
    text: "Premature optimization is the root of all evil.",
    author: "Donald Knuth",
    role: "The Art of Computer Programming",
  },
  {
    text: "The most dangerous phrase in the language is, 'We've always done it this way.'",
    author: "Grace Hopper",
    role: "Computer Science Pioneer",
  },
  {
    text: "Simple things should be simple, complex things should be possible.",
    author: "Alan Kay",
    role: "Pioneer of Object-Oriented Programming",
  },
  {
    text: "Low-level programming is good for the programmer's soul.",
    author: "John Carmack",
    role: "Engine Architect",
  },
  {
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
    role: "Turing Award Laureate",
  },
  {
    text: "Clear is better than clever.",
    author: "Rob Pike",
    role: "Co-creator of Go & UTF-8",
  },
];

const BOOT_STEPS = [
  "init kernel::portfolio",
  "mounting projects & mcp tools",
  "hydrating github::y4sh-codes",
  "system ready",
];

/**
 * Unhurried ~3.4s obsidian/paper boot preloader with rotating developer quotes
 * (guarantees a fresh quote on every reload) and a dual-shutter curtain exit.
 */
export default function Preloader({ onComplete }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [done, setDone] = useState(false);

  // Pick a fresh quote on every page reload without repeating the previous one
  useEffect(() => {
    try {
      const lastRaw = localStorage.getItem("portfolio-last-quote");
      const lastIdx = lastRaw !== null ? Number(lastRaw) : -1;
      let nextIdx = Math.floor(Math.random() * QUOTES.length);
      if (nextIdx === lastIdx && QUOTES.length > 1) {
        nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (QUOTES.length - 1))) % QUOTES.length;
      }
      localStorage.setItem("portfolio-last-quote", String(nextIdx));
      setQuote(QUOTES[nextIdx]);
    } catch {
      setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }
  }, []);

  useGSAP(
    () => {
      if (!quote) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduced) {
        onComplete();
        setDone(true);
        return;
      }

      const progress = { value: 0 };
      let lastStep = -1;
      let triggered = false;

      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
        },
      });

      // Draw monogram stroke cleanly
      tl.from(".preloader-stroke", {
        strokeDashoffset: 48,
        duration: 0.65,
        ease: "power3.out",
        stagger: 0.1,
      })
        .from(
          ".preloader-fade",
          {
            y: 16,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            stagger: 0.08,
          },
          "-=0.45",
        )
        .from(
          ".preloader-quote",
          {
            y: 18,
            opacity: 0,
            duration: 0.72,
            ease: "power3.out",
            stagger: 0.12,
          },
          "-=0.32",
        )
        // Unhurried smooth numeric counter 000 -> 100 + progress rail
        .to(
          progress,
          {
            value: 100,
            duration: 2.35,
            ease: "power1.inOut",
            onUpdate: () => {
              const v = Math.round(progress.value);
              if (counterRef.current) {
                counterRef.current.textContent = String(v).padStart(3, "0");
              }
              if (barRef.current) {
                gsap.set(barRef.current, { scaleX: progress.value / 100 });
              }
              const stepIdx = Math.min(
                BOOT_STEPS.length - 1,
                Math.floor((v / 100) * BOOT_STEPS.length),
              );
              if (stepIdx !== lastStep && statusRef.current) {
                lastStep = stepIdx;
                statusRef.current.textContent = BOOT_STEPS[stepIdx];
              }
            },
          },
          "-=0.65",
        )
        // Brief readable pause at 100% before lifting shutters
        .to({}, { duration: 0.28 })
        .to(".preloader-core", {
          y: -24,
          opacity: 0,
          duration: 0.42,
          ease: "power3.in",
        })
        // Kick off hero entrance right as shutters begin parting
        .call(() => {
          if (!triggered) {
            triggered = true;
            onComplete();
          }
        })
        // Split-curtain dual shutter sweep
        .to(
          ".preloader-top",
          {
            yPercent: -100,
            duration: 0.88,
            ease: "power4.inOut",
          },
          "<",
        )
        .to(
          ".preloader-bottom",
          {
            yPercent: 100,
            duration: 0.88,
            ease: "power4.inOut",
          },
          "<",
        );
    },
    { scope: rootRef, dependencies: [quote] },
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Top & bottom shutter halves */}
      <div className="preloader-top absolute inset-x-0 top-0 h-[50.2%] bg-void will-change-transform" />
      <div className="preloader-bottom absolute inset-x-0 bottom-0 h-[50.2%] bg-void will-change-transform" />

      {/* Centered minimal telemetry core + rotating quote */}
      <div className="preloader-core absolute inset-0 flex flex-col items-center justify-center px-6 will-change-transform">
        <div className="flex w-full max-w-xl flex-col gap-9">
          {/* Motivational quote block */}
          <div className="min-h-[116px] border-l border-accent/60 pl-5 sm:min-h-[108px] sm:pl-6">
            {quote && (
              <>
                <blockquote className="preloader-quote font-sans text-[clamp(1.2rem,2.6vw,1.75rem)] font-light leading-[1.35] tracking-[-0.025em] text-paper text-balance">
                  &ldquo;{quote.text}&rdquo;
                </blockquote>
                <div className="preloader-quote mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
                  <span className="text-accent">— {quote.author}</span>
                  <span className="text-subtle">·</span>
                  <span className="text-muted">{quote.role}</span>
                </div>
              </>
            )}
          </div>

          {/* Monogram + Counter + Hairline rail */}
          <div className="flex flex-col gap-4">
            <div className="flex items-end justify-between">
              <div className="flex items-center gap-3">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 32 32"
                  fill="none"
                  className="shrink-0"
                >
                  <path
                    d="M7 9L14 16L7 23"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="48"
                    className="preloader-stroke"
                  />
                  <line
                    x1="17"
                    y1="23"
                    x2="25"
                    y2="23"
                    stroke="var(--fg)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray="48"
                    className="preloader-stroke"
                  />
                </svg>
                <div className="preloader-fade">
                  <div className="font-mono text-xs text-paper">y4sh@linux</div>
                  <div className="font-mono text-[10px] text-subtle">
                    loading portfolio
                  </div>
                </div>
              </div>

              <span
                ref={counterRef}
                className="preloader-fade font-sans text-4xl font-light tracking-[-0.05em] text-paper tabular-nums sm:text-5xl"
              >
                000
              </span>
            </div>

            <div className="preloader-fade relative h-px w-full overflow-hidden bg-line">
              <div
                ref={barRef}
                className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-accent/60 via-accent to-paper will-change-transform"
              />
            </div>

            <div className="preloader-fade flex items-center justify-between font-mono text-[11px] text-subtle">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span ref={statusRef}>{BOOT_STEPS[0]}</span>
              </span>
              <span>kolkata, in</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
