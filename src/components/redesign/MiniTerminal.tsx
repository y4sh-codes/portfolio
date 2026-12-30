"use client";

import { useState } from "react";
import { portfolio } from "@/data/portfolio";
import { projects } from "@/data/projects";

type Entry = {
  cmd: string;
  lines: string[];
};

const COMMANDS: Record<string, string[]> = {
  whoami: [
    `${portfolio.name} (${portfolio.handle})`,
    `${portfolio.title} · ${portfolio.year} B.Tech CSE (AI)`,
    `${portfolio.university} · GPA ${portfolio.gpa}`,
  ],
  stack: [
    "lang     → Python · C · C++ · Java · TypeScript · JavaScript · SQL · Bash",
    "ai/ml    → PyTorch · ViT · TimeSformer · Flow Matching · MCP · Qdrant",
    "systems  → Next.js · Bun · FastAPI · Hono · Atlassian Forge · PostgreSQL",
    "linux    → Linux · Zsh/Bash · Docker · Git · AWS · OpenTelemetry",
  ],
  projects: projects.map((p) => `${p.index}  ${p.name.padEnd(10)} ${p.tagline}`),
  linux: [
    "os       → Linux (terminal-first workflow)",
    "shell    → zsh / bash · git · docker · uv · just",
    "mindset  → reproducible environments, minimal UI, fast feedback loops",
  ],
  contact: [
    `email    → ${portfolio.email}`,
    `github   → github.com/${portfolio.handle}`,
    `site     → ${portfolio.domain}`,
  ],
  help: ["commands → whoami · stack · projects · linux · contact · clear"],
};

const PRESETS = ["whoami", "stack", "projects", "linux", "contact"] as const;

export default function MiniTerminal() {
  const [history, setHistory] = useState<Entry[]>([
    {
      cmd: "whoami",
      lines: COMMANDS.whoami,
    },
  ]);
  const [input, setInput] = useState("");

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") {
      setHistory([]);
      setInput("");
      return;
    }
    const output = Object.prototype.hasOwnProperty.call(COMMANDS, cmd)
      ? COMMANDS[cmd]
      : [
          `zsh: command not found: ${cmd}`,
          "try: whoami · stack · projects · linux · contact · clear",
        ];
    setHistory((prev) => [...prev.slice(-3), { cmd, lines: output }]);
    setInput("");
  };

  return (
    <div className="spotlight-card rounded-2xl p-1">
      <div className="rounded-[14px] bg-surface/95">
        {/* Window chrome */}
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
          </div>
          <span className="font-mono text-[11px] text-subtle">
            y4sh@linux: ~
          </span>
          <span className="font-mono text-[10px] text-subtle">zsh</span>
        </div>

        {/* Output */}
        <div
          aria-live="polite"
          aria-atomic="false"
          className="min-h-[168px] space-y-3 p-4 font-mono text-xs leading-relaxed"
        >
          {history.map((entry, idx) => (
            <div key={`${entry.cmd}-${idx}`} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-accent">➜</span>
                <span className="text-paper/60">~</span>
                <span className="text-paper">{entry.cmd}</span>
              </div>
              <div className="space-y-0.5 pl-5 text-muted">
                {entry.lines.map((line, i) => (
                  <div key={i} className="break-words whitespace-pre-wrap">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Quick preset pills + subtle input */}
        <div className="border-t border-line px-4 py-3">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {PRESETS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => run(cmd)}
                className="glass-pill rounded-md border px-2 py-0.5 font-mono text-[11px] text-muted transition-colors hover:border-accent/55 hover:text-accent"
              >
                {cmd}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
            }}
            className="flex items-center gap-2 font-mono text-xs"
          >
            <span className="text-accent">➜</span>
            <span className="text-paper/60">~</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="type a command (help)..."
              aria-label="Interactive mini terminal input"
              className="w-full rounded-sm bg-transparent text-paper placeholder:text-subtle focus:outline-none focus-visible:ring-1 focus-visible:ring-accent/65"
            />
          </form>
        </div>
      </div>
    </div>
  );
}
