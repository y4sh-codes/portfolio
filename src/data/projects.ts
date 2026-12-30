export type ProjectVisual =
  | "lopt"
  | "context0"
  | "atlas"
  | "chimera"
  | "bankai"
  | "lucius";

export type Project = {
  id: string;
  index: string;
  name: string;
  category: string;
  accent: string;
  tagline: string;
  description: string;
  tech: string[];
  repo: string;
  demo?: string;
  demoLabel?: string;
  hasVideo?: boolean;
  visual: ProjectVisual;
};

/**
 * Verified against github.com/y4sh-codes and merged PR #6 on Itz-Agasta/lucius.
 * Edit this file to update the gallery. No project copy lives inside the
 * UI components.
 */
export const projects: Project[] = [
  {
    id: "lopt",
    index: "01",
    name: "Lopt",
    category: "Computer Vision · Safety",
    accent: "#ff5c3a",
    tagline: "Multimodal deepfake detection.",
    description:
      "A multimodal deepfake classification framework that pairs Vision Transformers for image analysis with TimeSformer for video, exposed through a FastAPI backend and a React interface.",
    tech: [
      "Python",
      "PyTorch",
      "Vision Transformers",
      "TimeSformer",
      "FastAPI",
    ],
    repo: "https://github.com/y4sh-codes/Lopt",
    demo: "https://lopt-eight.vercel.app/",
    hasVideo: true,
    visual: "lopt",
  },
  {
    id: "context0",
    index: "02",
    name: "Context0",
    category: "Agentic AI · Protocol",
    accent: "#9b87ff",
    tagline: "Decentralised memory for AI agents.",
    description:
      "A decentralised memory-sharing protocol for AI agents, pairing an Arweave-native vector database with an MCP server and a Next.js dashboard for persistent, user-owned context.",
    tech: ["TypeScript", "Next.js", "Arweave", "HNSW", "MCP"],
    repo: "https://github.com/y4sh-codes/context0",
    demo: "https://context0-liard.vercel.app/",
    hasVideo: true,
    visual: "context0",
  },
  {
    id: "atlas",
    index: "03",
    name: "Atlas",
    category: "Data · AI Query",
    accent: "#38bdf8",
    tagline: "Argo ocean data, made legible.",
    description:
      "An Argo float data visualisation platform developed for INCOIS under Smart India Hackathon, combining interactive ocean maps, parameter profiles and an AI query layer for marine data.",
    tech: ["Next.js", "TypeScript", "Leaflet", "D3", "Qdrant", "PostgreSQL"],
    repo: "https://github.com/y4sh-codes/Atlas",
    hasVideo: true,
    visual: "atlas",
  },
  {
    id: "chimera",
    index: "04",
    name: "Chimera",
    category: "ML Security · Research",
    accent: "#f5b041",
    tagline: "Clean-label backdoors in DiTs.",
    description:
      "A research project introducing Flow-Anchor Poisoning, a clean-label backdoor attack targeting flow-matching diffusion transformers such as FLUX.1 and Stable Diffusion 3.",
    tech: [
      "Python",
      "PyTorch",
      "Diffusion Transformers",
      "Flow Matching",
      "Jupyter",
    ],
    repo: "https://github.com/y4sh-codes/Chimera",
    hasVideo: true,
    visual: "chimera",
  },
  {
    id: "bankai",
    index: "05",
    name: "Bankai",
    category: "AI Systems · Field Ops",
    accent: "#eab308",
    tagline: "Equipment verification for data centers.",
    description:
      "I’m building Bankai to help data center crews check equipment before installation. It compares site photos with purchase orders and current drawings, cites the records behind each finding, and turns dictated site notes into updates for a person to approve.",
    tech: ["TypeScript", "Bun", "SQLite", "MCP"],
    repo: "https://github.com/y4sh-codes/bankai",
    hasVideo: true,
    visual: "bankai",
  },
  {
    id: "lucius",
    index: "06",
    name: "Lucius",
    category: "Agentic AI · MCP & Rovo",
    accent: "#3ce6a6",
    tagline: "Parts expediter agent & MCP server for Jira.",
    description:
      "Built for Codegeist 2026: Lucius chases late hardware suppliers in Jira Service Management, reads their replies, and shifts blocked build tasks and releases. I built the Expediter Rovo agent and its MCP server over one shared set of five Forge actions (list-at-risk-builds, explain-slip, chase-po, confirm-review-card, supplier-profile) with Authorize API checks and explicit write confirmations — merged in PR #6.",
    tech: [
      "TypeScript",
      "MCP",
      "Atlassian Forge",
      "Rovo Agent",
      "Jira REST API",
    ],
    repo: "https://github.com/Itz-Agasta/lucius",
    demo: "https://github.com/Itz-Agasta/lucius/pull/6",
    demoLabel: "View PR #6",
    hasVideo: false,
    visual: "lucius",
  },
];
