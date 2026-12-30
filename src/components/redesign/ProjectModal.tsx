"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { projects } from "@/data/projects";

type Props = {
  selectedIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
};

export default function ProjectModal({
  selectedIndex,
  onClose,
  onChangeIndex,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const infoScrollRef = useRef<HTMLDivElement>(null);
  const project = selectedIndex !== null ? projects[selectedIndex] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (selectedIndex === null && dialog.open) {
      dialog.close();
    }
  }, [selectedIndex]);

  // Reset both scroll containers when navigating Prev / Next
  useEffect(() => {
    if (selectedIndex === null) return;
    if (bodyScrollRef.current) bodyScrollRef.current.scrollTop = 0;
    if (infoScrollRef.current) infoScrollRef.current.scrollTop = 0;
  }, [selectedIndex]);

  return (
    <dialog
      ref={dialogRef}
      className="case-dialog"
      aria-label={project ? `${project.name} project details` : "Project"}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onKeyDown={(e) => {
        if (selectedIndex === null) return;
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            'input, textarea, select, video, [contenteditable="true"]',
          )
        ) {
          return;
        }
        e.preventDefault();
        if (e.key === "ArrowRight") {
          onChangeIndex((selectedIndex + 1) % projects.length);
        } else {
          onChangeIndex((selectedIndex - 1 + projects.length) % projects.length);
        }
      }}
    >
      {project && selectedIndex !== null && (
        <div
          ref={bodyScrollRef}
          data-lenis-prevent
          className="grid max-h-[90dvh] grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden"
        >
          {/* Media column */}
          <div className="relative bg-black lg:col-span-7 lg:flex lg:items-center">
            {project.hasVideo !== false ? (
              <video
                key={project.id}
                autoPlay
                muted
                loop
                playsInline
                controls
                poster={`/films/${project.id}.jpg`}
                src={`/films/${project.id}.mp4`}
                className="aspect-[16/9] w-full object-contain lg:h-full"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={project.id}
                src={`/films/${project.id}.jpg`}
                alt={`${project.name} architecture visual`}
                className="aspect-[16/9] w-full object-cover lg:h-full lg:object-contain"
              />
            )}
          </div>

          {/* Info column */}
          <div
            ref={infoScrollRef}
            className="relative flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:max-h-[90dvh] lg:overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project dialog"
              className="glass-pill absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border text-muted transition-colors hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-10">
              <div className="flex items-center gap-2 font-mono text-[11px] text-subtle">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: project.accent }}
                />
                <span>
                  {project.index} / {String(projects.length).padStart(2, "0")}
                </span>
                <span>·</span>
                <span>{project.category}</span>
              </div>

              <h3 className="mt-4 text-3xl font-light tracking-[-0.03em] text-paper sm:text-4xl">
                {project.name}
              </h3>

              <p className="mt-2 font-mono text-xs text-accent/90">
                {project.tagline}
              </p>

              <p className="mt-5 text-sm leading-[1.7] text-muted">
                {project.description}
              </p>

              <div className="mt-6">
                <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                  Stack
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="glass-pill rounded-md border px-2.5 py-1 font-mono text-[11px] text-paper/85"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-medium text-void transition-transform hover:scale-[1.02]"
                >
                  <FaGithub className="h-3.5 w-3.5" />
                  <span>Source on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium text-paper transition-colors"
                  >
                    <span>{project.demoLabel ?? "Live demo"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                  </a>
                )}
              </div>
            </div>

            {/* Footer Prev/Next */}
            <div className="mt-8 flex items-center justify-between border-t border-line pt-4">
              <button
                type="button"
                onClick={() =>
                  onChangeIndex(
                    (selectedIndex - 1 + projects.length) % projects.length,
                  )
                }
                className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-paper"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>prev</span>
              </button>

              <span className="font-mono text-[10px] text-subtle">
                ← / → keys
              </span>

              <button
                type="button"
                onClick={() =>
                  onChangeIndex((selectedIndex + 1) % projects.length)
                }
                className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-paper"
              >
                <span>next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
