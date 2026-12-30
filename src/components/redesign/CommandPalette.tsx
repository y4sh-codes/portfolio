"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  CornerDownLeft,
  FolderGit2,
  Hash,
  Moon,
  Search,
  Sun,
  Terminal,
} from "lucide-react";
import { projects } from "@/data/projects";
import { portfolio } from "@/data/portfolio";
import { socialLinks } from "@/data/social";

type CommandItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords: string;
  icon: "section" | "project" | "link" | "copy" | "terminal" | "theme";
  action: () => void;
};

type Props = {
  open: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onClose: () => void;
  onOpenProject: (index: number) => void;
  onJump: (id: string) => void;
};

export default function CommandPalette({
  open,
  theme,
  onToggleTheme,
  onClose,
  onOpenProject,
  onJump,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery("");
      setActiveIndex(0);
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const sections: CommandItem[] = [
      { id: "sec-home", group: "Navigate", label: "Home", hint: "~/home", keywords: "top start hero", icon: "section", action: () => onJump("home") },
      { id: "sec-work", group: "Navigate", label: "Selected Work", hint: "~/projects", keywords: "projects portfolio films", icon: "section", action: () => onJump("work") },
      { id: "sec-activity", group: "Navigate", label: "GitHub Activity", hint: "~/contributions", keywords: "github commits heatmap graph", icon: "section", action: () => onJump("activity") },
      { id: "sec-stack", group: "Navigate", label: "Tech Stack", hint: "~/stack", keywords: "skills tools pytorch linux python typescript", icon: "section", action: () => onJump("stack") },
      { id: "sec-about", group: "Navigate", label: "About & Shell", hint: "~/whoami", keywords: "bio education gpa terminal linux", icon: "terminal", action: () => onJump("about") },
      { id: "sec-contact", group: "Navigate", label: "Contact", hint: "~/contact", keywords: "email reach hire message", icon: "section", action: () => onJump("contact") },
    ];

    const projectItems: CommandItem[] = projects.map((p, i) => ({
      id: `proj-${p.id}`,
      group: "Projects",
      label: p.name,
      hint: p.tagline,
      keywords: `${p.name} ${p.tagline} ${p.tech.join(" ")}`,
      icon: "project",
      action: () => onOpenProject(i),
    }));

    const actions: CommandItem[] = [
      {
        id: "toggle-theme",
        group: "Actions",
        label: `Switch to ${theme === "dark" ? "light" : "dark"} mode`,
        hint: `current: ${theme}`,
        keywords: "theme dark light mode appearance color",
        icon: "theme",
        action: onToggleTheme,
      },
      {
        id: "copy-email",
        group: "Actions",
        label:
          copyState === "copied"
            ? "Copied email address"
            : copyState === "failed"
              ? "Copy failed — use email link"
              : "Copy email address",
        hint: portfolio.email,
        keywords: "email copy mail contact",
        icon: "copy",
        action: () => {
          const resetLater = () => {
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            copyTimerRef.current = setTimeout(() => {
              setCopyState("idle");
              copyTimerRef.current = null;
            }, 1600);
          };
          if (!navigator.clipboard?.writeText) {
            setCopyState("failed");
            resetLater();
            return;
          }
          navigator.clipboard
            .writeText(portfolio.email)
            .then(() => {
              setCopyState("copied");
              resetLater();
            })
            .catch(() => {
              setCopyState("failed");
              resetLater();
            });
        },
      },
      ...socialLinks
        .filter((l) => l.external)
        .map<CommandItem>((l) => ({
          id: `link-${l.label}`,
          group: "External",
          label: l.label,
          hint: l.handle,
          keywords: `${l.label} ${l.handle}`,
          icon: "link",
          action: () => window.open(l.href, "_blank", "noopener,noreferrer"),
        })),
    ];

    return [...sections, ...projectItems, ...actions];
  }, [copyState, theme, onToggleTheme, onJump, onOpenProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const groupedItems = useMemo(() => {
    const groups: { name: string; id: string; items: { item: CommandItem; idx: number }[] }[] = [];
    filtered.forEach((item, idx) => {
      const last = groups[groups.length - 1];
      if (!last || last.name !== item.group) {
        groups.push({
          name: item.group,
          id: `cmd-group-${item.group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          items: [{ item, idx }],
        });
      } else {
        last.items.push({ item, idx });
      }
    });
    return groups;
  }, [filtered]);

  const execute = (item: CommandItem | undefined) => {
    if (!item) return;
    if (item.id !== "copy-email") {
      onClose();
    }
    item.action();
  };

  const renderIcon = (kind: CommandItem["icon"]) => {
    switch (kind) {
      case "project":
        return <FolderGit2 className="h-4 w-4 text-accent/80" />;
      case "link":
        return <ArrowUpRight className="h-4 w-4 text-muted" />;
      case "copy":
        return copyState === "copied" ? (
          <Check className="h-4 w-4 text-accent" />
        ) : (
          <Copy className="h-4 w-4 text-muted" />
        );
      case "terminal":
        return <Terminal className="h-4 w-4 text-accent/80" />;
      case "theme":
        return theme === "dark" ? (
          <Sun className="h-4 w-4 text-accent/80" />
        ) : (
          <Moon className="h-4 w-4 text-accent/80" />
        );
      default:
        return <Hash className="h-4 w-4 text-muted" />;
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cmd-dialog"
      aria-label="Command palette"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
        <Search className="h-4 w-4 shrink-0 text-muted" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded={open}
          aria-controls={
            open && filtered.length > 0 ? "cmd-palette-listbox" : undefined
          }
          aria-activedescendant={
            open && filtered[activeIndex]
              ? `cmd-opt-${filtered[activeIndex].id}`
              : undefined
          }
          aria-autocomplete="list"
          aria-label="Search commands and projects"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((i) =>
                filtered.length ? (i + 1) % filtered.length : 0,
              );
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) =>
                filtered.length
                  ? (i - 1 + filtered.length) % filtered.length
                  : 0,
              );
            } else if (e.key === "Enter") {
              e.preventDefault();
              execute(filtered[activeIndex]);
            }
          }}
          placeholder="Type a command or search projects..."
          className="w-full bg-transparent font-mono text-sm text-paper placeholder:text-subtle focus:outline-none"
        />
        <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle sm:inline-block">
          ESC
        </kbd>
      </div>

      <div data-lenis-prevent className="max-h-[54vh] overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-10 font-mono text-xs text-subtle">
            <Code2 className="h-4 w-4" />
            <span>no matches for &ldquo;{query}&rdquo;</span>
          </div>
        ) : (
          <div
            id="cmd-palette-listbox"
            role="listbox"
            aria-label="Commands"
            className="space-y-1"
          >
            {groupedItems.map((group) => (
              <div
                key={group.id}
                role="group"
                aria-labelledby={group.id}
                className="space-y-0.5"
              >
                <div
                  id={group.id}
                  className="px-3 pb-1 pt-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle"
                >
                  {group.name}
                </div>
                {group.items.map(({ item, idx }) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => execute(item)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        isSelected
                          ? "bg-paper/[0.08] text-paper"
                          : "text-muted hover:bg-paper/[0.04] hover:text-paper"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        {renderIcon(item.icon)}
                        <span className="truncate font-medium">
                          {item.label}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {item.hint && (
                          <span className="hidden max-w-[200px] truncate font-mono text-[11px] text-subtle sm:inline">
                            {item.hint}
                          </span>
                        )}
                        {isSelected && (
                          <CornerDownLeft className="h-3.5 w-3.5 text-accent" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line px-4 py-2 font-mono text-[10px] text-subtle">
        <span>↑↓ navigate · ↵ open</span>
        <span className="text-accent/80">y4sh@linux</span>
      </div>
    </dialog>
  );
}
