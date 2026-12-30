"use client";

const CHAPTERS = [
  { id: "home", num: "00", label: "Index" },
  { id: "work", num: "01", label: "Work" },
  { id: "activity", num: "02", label: "Activity" },
  { id: "stack", num: "03", label: "Stack" },
  { id: "about", num: "04", label: "About" },
  { id: "contact", num: "05", label: "Contact" },
];

type Props = {
  activeSection: string;
  onJump: (id: string) => void;
};

/**
 * Minimal right-edge vertical chapter ruler inspired by robinmastromarino.com.
 * Hidden on smaller viewports to preserve breathing room.
 */
export default function ChapterRail({ activeSection, onJump }: Props) {
  return (
    <aside
      aria-label="Chapter progress"
      className="fixed right-3 top-1/2 z-50 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {CHAPTERS.map((ch) => {
        const active = activeSection === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            aria-current={active ? "location" : undefined}
            onClick={() => onJump(ch.id)}
            aria-label={`Jump to ${ch.label}`}
            className="group flex items-center gap-2 py-0.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent/60 rounded-full"
          >
            <span
              className={`rounded-full border border-line bg-void/90 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] transition-all duration-300 ${
                active
                  ? "translate-x-0 text-accent opacity-100"
                  : "pointer-events-none translate-x-2 text-subtle opacity-0 group-hover:translate-x-0 group-hover:text-paper group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:text-paper group-focus-visible:opacity-100"
              }`}
            >
              {ch.num} {ch.label.toLowerCase()}
            </span>
            <span
              className={`block h-[2px] rounded-full transition-all duration-300 ease-outExpo ${
                active
                  ? "w-7 bg-accent"
                  : "w-3 bg-paper/20 group-hover:w-5 group-hover:bg-paper/55 group-focus-visible:w-5 group-focus-visible:bg-paper/55"
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
