"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { portfolio } from "@/data/portfolio";
import { social } from "@/data/social";
import Magnetic from "./Magnetic";
import ScrambleText from "./ScrambleText";

type Props = {
  entered: boolean;
  onJump: (id: string) => void;
};

export default function HeroSection({ entered, onJump }: Props) {
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const [roleIdx, setRoleIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Quietly cycle the role label after entering
  useEffect(() => {
    if (!entered) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % portfolio.roles.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [entered]);

  // Subtle GPU-composited 3D pointer tilt on the portrait frame
  useEffect(() => {
    const canHover = window.matchMedia(
      "(any-hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches;
    const el = portraitWrapRef.current;
    if (!canHover || !el) return;

    const rotY = gsap.quickTo(el, "rotationY", {
      duration: 0.55,
      ease: "power3.out",
    });
    const rotX = gsap.quickTo(el, "rotationX", {
      duration: 0.55,
      ease: "power3.out",
    });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 14);
      rotX(-ny * 12);
    };

    const onLeave = () => {
      rotY(0);
      rotX(0);
    };

    el.addEventListener("mousemove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] items-center overflow-x-clip px-5 pb-16 pt-28 sm:px-8 lg:px-12"
    >
      {/* Subtle blueprint hairline grid */}
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 z-0"
      />
      {/* Soft emerald radial glow (pure gradient — zero GPU blur filter cost) */}
      <div
        aria-hidden="true"
        className="hero-glow hero-glow-bg pointer-events-none absolute right-[4%] top-[10%] z-0 h-[560px] w-[560px] rounded-full will-change-transform"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: Editorial copy */}
        <div className="lg:col-span-8">
          {/* Subtle Linux terminal eyebrow */}
          <div className="hero-reveal glass-pill mb-7 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 font-mono text-xs text-muted backdrop-blur-md">
            <span className="text-accent">y4sh@linux</span>
            <span className="text-subtle">:~$</span>
            <ScrambleText
              text="whoami"
              trigger={entered}
              delay={180}
              duration={520}
              className="text-paper/90"
            />
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-[7px] animate-caret bg-accent"
            />
          </div>

          <h1 className="text-[clamp(2.65rem,6.4vw,5.6rem)] font-light leading-[1.01] tracking-[-0.045em] text-paper [perspective:900px]">
            <span className="reveal-mask block">
              <span className="hero-line block origin-bottom will-change-transform">
                AI Engineer
              </span>
            </span>
            <span className="reveal-mask block">
              <span className="hero-line block origin-bottom text-paper/85 will-change-transform">
                building quiet,
              </span>
            </span>
            <span className="reveal-mask block">
              <span className="hero-line block origin-bottom will-change-transform">
                <span className="bg-gradient-to-r from-paper via-paper to-accent bg-clip-text text-transparent">
                  reliable systems.
                </span>
              </span>
            </span>
          </h1>

          <p className="hero-reveal mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            I&apos;m <span className="text-paper">{portfolio.name}</span> — a{" "}
            {portfolio.year} CS (AI) student at IEM Kolkata working across{" "}
            <span className="text-paper/90">deep learning</span>,{" "}
            <span className="text-paper/90">agentic protocols</span>, and{" "}
            <span className="text-paper/90">Linux-native tooling</span>.
          </p>

          <div className="hero-reveal mt-9 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.22}>
              <button
                type="button"
                onClick={() => onJump("work")}
                className="group inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-medium text-void transition-transform duration-300 ease-outExpo hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Selected work</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>
            </Magnetic>

            <Magnetic strength={0.22}>
              <button
                type="button"
                onClick={() => onJump("contact")}
                className="glass-pill inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium text-paper transition-colors"
              >
                <span>Get in touch</span>
                <ArrowUpRight className="h-4 w-4 text-accent" />
              </button>
            </Magnetic>

            <div className="ml-1 flex items-center gap-1.5">
              <Magnetic strength={0.35}>
                <a
                  href={social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-paper"
                >
                  <FaGithub className="h-4 w-4" />
                </a>
              </Magnetic>
              <Magnetic strength={0.35}>
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-paper"
                >
                  <FaLinkedinIn className="h-4 w-4" />
                </a>
              </Magnetic>
              <Magnetic strength={0.35}>
                <a
                  href={social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-paper"
                >
                  <FaXTwitter className="h-4 w-4" />
                </a>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* Right: Blurred silhouette → reveals full portrait on hover / tap */}
        <div className="hero-reveal lg:col-span-4 [perspective:1000px]">
          <div className="hero-portrait relative mx-auto max-w-[304px] will-change-transform lg:ml-auto lg:mr-0">
            <div
              ref={portraitWrapRef}
              role="button"
              tabIndex={0}
              aria-label="Hover or tap to reveal full portrait of Yashraj Singh"
              aria-pressed={revealed}
              onClick={() => setRevealed((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setRevealed((v) => !v);
                }
              }}
              data-cursor-label="YASHRAJ"
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-[0_30px_90px_rgba(0,0,0,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent will-change-transform [transform-style:preserve-3d]"
            >
              {/* Dark gallery frame keeps the emerald silhouette razor-sharp in both dark & light modes */}
              <div className="relative aspect-[864/960] overflow-hidden rounded-2xl bg-[#050807] [contain:paint]">
                {/* Full portrait: crisp glowing outline + shadowed face at rest, full photo on hover/tap */}
                <Image
                  src={portfolio.silhouettePhoto}
                  alt={portfolio.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 304px, 320px"
                  className={`object-cover object-center transition-all duration-700 ease-outExpo will-change-[filter,transform] ${
                    revealed
                      ? "scale-[1.01] blur-0 brightness-[1.08] contrast-[1.04]"
                      : "scale-[1.03] blur-[1.2px] brightness-[0.86] contrast-[1.32] group-hover:scale-[1.01] group-hover:blur-0 group-hover:brightness-[1.08] group-hover:contrast-[1.04]"
                  }`}
                />
                {/* Soft obsidian face-veil obscures inner detail while keeping the emerald hair & shoulder outlines crisp */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-outExpo ${
                    revealed
                      ? "opacity-0"
                      : "opacity-100 group-hover:opacity-0"
                  }`}
                  style={{
                    background:
                      "radial-gradient(ellipse 30% 28% at 49% 40%, rgba(4, 7, 6, 0.86) 0%, rgba(4, 7, 6, 0.62) 52%, rgba(4, 7, 6, 0.14) 82%, transparent 100%)",
                  }}
                />
                {/* Secondary subtle lower-suit darkening so only the glowing silhouette rim reads at rest */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-outExpo ${
                    revealed
                      ? "opacity-0"
                      : "opacity-100 group-hover:opacity-0"
                  }`}
                  style={{
                    background:
                      "radial-gradient(ellipse 38% 34% at 50% 78%, rgba(4, 7, 6, 0.68) 0%, transparent 78%)",
                  }}
                />
                {/* Subtle CV laser scanline sweep on hover (nod to Lopt) */}
                <div
                  aria-hidden="true"
                  className="scanline-bar pointer-events-none absolute inset-x-0 top-0 z-[2] h-[42%] opacity-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(60,230,166,0.14) 94%, rgba(60,230,166,0.75) 100%)",
                  }}
                />
                {/* Corner viewfinder brackets tighten on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-3 z-[3] h-4 w-4 border-l border-t border-white/25 transition-all duration-500 ease-outExpo group-hover:left-2.5 group-hover:top-2.5 group-hover:border-[#3CE6A6]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-3 z-[3] h-4 w-4 border-r border-t border-white/25 transition-all duration-500 ease-outExpo group-hover:right-2.5 group-hover:top-2.5 group-hover:border-[#3CE6A6]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-14 left-3 z-[3] h-4 w-4 border-b border-l border-white/25 transition-all duration-500 ease-outExpo group-hover:bottom-[52px] group-hover:left-2.5 group-hover:border-[#3CE6A6]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-14 right-3 z-[3] h-4 w-4 border-b border-r border-white/25 transition-all duration-500 ease-outExpo group-hover:bottom-[52px] group-hover:right-2.5 group-hover:border-[#3CE6A6]"
                />

                {/* Subtle hint pill that vanishes on reveal */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1/2 top-4 z-[3] -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#3CE6A6]/90 backdrop-blur-md transition-opacity duration-500 ${
                    revealed
                      ? "opacity-0"
                      : "opacity-90 group-hover:opacity-0"
                  }`}
                >
                  hover to reveal
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/80 via-transparent to-transparent"
                />
                <div className="absolute bottom-3 left-3 right-3 z-[3] flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/60 px-3 py-2 backdrop-blur-md">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#F3F2EE]">
                    <MapPin className="h-3 w-3 text-[#3CE6A6]" />
                    Kolkata, IN
                  </span>
                  <span className="font-mono text-[11px] text-[#3CE6A6]">
                    GPA {portfolio.gpa}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between px-1 font-mono text-[11px] text-subtle">
              <ScrambleText
                key={roleIdx}
                text={portfolio.roles[roleIdx]}
                trigger={entered}
                duration={580}
                className="text-muted"
              />
              <span>{portfolio.year} · B.Tech AI</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <div className="hero-reveal absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-subtle md:flex">
        <span>scroll</span>
        <span className="h-8 w-px overflow-hidden bg-line">
          <span className="block h-full w-full origin-top animate-pulse bg-accent" />
        </span>
      </div>
    </section>
  );
}
