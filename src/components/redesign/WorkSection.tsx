"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight, Play } from "lucide-react";
import { projects, type Project } from "@/data/projects";
import SplitHeading from "./SplitHeading";

type Props = {
  onSelectProject: (index: number) => void;
};

function ProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Subtle GPU-composited 3D tilt inspired by robinmastromarino.com
  useEffect(() => {
    const canHover = window.matchMedia(
      "(any-hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches;
    const card = cardRef.current;
    if (!canHover || !card) return;

    const rotY = gsap.quickTo(card, "rotationY", {
      duration: 0.45,
      ease: "power3.out",
    });
    const rotX = gsap.quickTo(card, "rotationX", {
      duration: 0.45,
      ease: "power3.out",
    });

    const onMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 6.5);
      rotX(-ny * 5);
    };

    const onLeave = () => {
      rotY(0);
      rotX(0);
    };

    card.addEventListener("mousemove", onMove, { passive: true });
    card.addEventListener("mouseleave", onLeave);

    return () => {
      card.removeEventListener("mousemove", onMove);
      card.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const handleEnter = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = videoRef.current;
    if (!v) return;
    void v.play().catch(() => {
      // Ignore autoplay interruptions on rapid hover
    });
  };

  const handleLeave = () => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
  };

  return (
    <div className="[perspective:1200px]">
      <button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
        data-cursor-label="VIEW"
        style={
          {
            "--spot-color": `${project.accent}22`,
          } as React.CSSProperties
        }
        className="spotlight-card project-card group flex h-full w-full flex-col rounded-2xl p-3 text-left will-change-transform [transform-style:preserve-3d]"
      >
        {/* Film preview */}
        <div className="project-media relative overflow-hidden rounded-xl border border-white/[0.06] bg-black will-change-[clip-path]">
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <div className="project-media-inner h-full w-full will-change-transform">
            {project.hasVideo !== false ? (
              <video
                ref={videoRef}
                muted
                loop
                playsInline
                preload="metadata"
                poster={`/films/${project.id}.jpg`}
                src={`/films/${project.id}.mp4`}
                className="h-full w-full object-cover transition-transform duration-700 ease-outExpo group-hover:scale-[1.05]"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={`/films/${project.id}.jpg`}
                alt={`${project.name} architecture visual`}
                className="h-full w-full object-cover transition-transform duration-700 ease-outExpo group-hover:scale-[1.06]"
              />
            )}
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
          />

          {/* Subtle play/inspect chip */}
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-paper/90 backdrop-blur-md transition-colors group-hover:border-white/30 group-hover:text-white">
            {project.hasVideo !== false ? (
              <>
                <Play className="h-2.5 w-2.5 fill-current" />
                <span>preview</span>
              </>
            ) : (
              <>
                <ArrowUpRight className="h-3 w-3 text-[#3CE6A6]" />
                <span>case study</span>
              </>
            )}
          </span>

          {/* Accent hairline along bottom on hover */}
          <span
            aria-hidden="true"
            style={{ backgroundColor: project.accent }}
            className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 transition-transform duration-500 ease-outExpo group-hover:scale-x-100"
          />
        </div>
      </div>

      {/* Meta */}
      <div className="flex flex-1 flex-col justify-between p-3 pt-4">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-subtle">
            <span className="flex items-center gap-2">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: project.accent }}
              />
              {project.index} &nbsp;·&nbsp; {project.category}
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
          </div>

          <h3 className="mt-3 text-2xl font-normal tracking-[-0.03em] text-paper">
            {project.name}
          </h3>

          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {project.tagline}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.tech.slice(0, 4).map((t) => (
            <span
              key={t}
              className="glass-pill rounded-md border px-2 py-0.5 font-mono text-[10px] text-paper/80"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      </button>
    </div>
  );
}

export default function WorkSection({ onSelectProject }: Props) {
  return (
    <section
      id="work"
      className="relative overflow-x-clip px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      {/* Subtle kinetic background watermark scrubbed with scroll */}
      <div
        aria-hidden="true"
        data-drift="-10"
        style={{ color: "var(--watermark)" }}
        className="section-watermark pointer-events-none absolute -top-6 left-0 select-none whitespace-nowrap font-sans text-[clamp(7rem,19vw,16rem)] font-medium leading-none tracking-[-0.06em] will-change-transform"
      >
        SELECTED WORK
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="draw-line mb-12 h-px w-full origin-left bg-gradient-to-r from-line-strong via-line to-transparent will-change-transform" />
        <div className="reveal-section mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-xs text-accent">
              01 &nbsp;/&nbsp; selected work
            </p>
            <SplitHeading
              primary="Systems shipped"
              secondary="across AI & engineering."
            />
          </div>
          <p className="font-mono text-xs text-subtle">
            {String(projects.length).padStart(2, "0")} curated builds · hover to preview
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={() => onSelectProject(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
