export type StackGroup = {
  id: string;
  label: string;
  command: string;
  summary: string;
  items: string[];
};

export const portfolio = {
  name: "Yashraj Singh",
  firstName: "Yashraj",
  lastName: "Singh",
  handle: "y4sh-codes",
  githubUsername: "y4sh-codes",
  domain: "y4sh-codes.tech",
  title: "AI Engineer",
  subtitle: "Systems, Deep Learning & Linux-native tooling",
  field: "Computer Science and Engineering (Artificial Intelligence)",
  year: "3rd Year",
  university: "Institute of Engineering and Management, Kolkata",
  gpa: "9.36",
  location: "Kolkata, India",
  timezone: "IST (UTC+5:30)",
  status: "Available for AI & software engineering roles",
  email: "yashrajsingh231105@gmail.com",
  /**
   * Swap your photo here or replace public/images/portrait-silhouette.jpg directly.
   * Square or 4:5 portraits frame best in the editorial card.
   */
  profilePhoto: "/images/google-profile.png",
  silhouettePhoto: "/images/portrait-silhouette.jpg",
  portrait: "/images/portrait-cutout.png",
  portraitOriginal: "/images/portrait.png",
  roles: [
    "AI Engineer",
    "MCP & Agent Builder",
    "Linux-first Developer",
  ],
  about: [
    "I am Yashraj Singh, a Computer Science student specialising in Artificial Intelligence and Machine Learning. I live in the Linux terminal and spend my time building intelligent systems that move cleanly from research notebooks into reliable software.",
    "My work spans deep learning, generative model security, agentic memory protocols, and the full-stack infrastructure required to deploy them in production.",
    "I enjoy experimenting with ideas, sharpening fundamentals in algorithms and systems, and shipping practical products with quiet, intentional interfaces.",
  ],
  keywords: [
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Agentic Systems",
    "Software Development",
    "MLOps & Linux",
  ],
  stack: [
    {
      id: "languages",
      label: "Languages",
      command: "ls ./lang",
      summary:
        "Core programming languages I use for AI research, DSA, systems, and full-stack development.",
      items: [
        "Python",
        "C",
        "C++",
        "Java",
        "TypeScript",
        "JavaScript",
        "SQL",
        "Bash / Shell",
      ],
    },
    {
      id: "ai",
      label: "AI, ML & Research",
      command: "ls ./models",
      summary:
        "Training, evaluating, and securing vision, diffusion, and agentic systems.",
      items: [
        "PyTorch",
        "Vision Transformers",
        "TimeSformer",
        "Flow Matching / DiTs",
        "MCP Servers",
        "RAG & HNSW",
        "Qdrant",
        "NumPy",
        "SciPy",
        "Pandas",
      ],
    },
    {
      id: "systems",
      label: "Systems & Full-Stack",
      command: "ls ./services",
      summary:
        "Fast backends, type-safe APIs, and production web interfaces built end-to-end.",
      items: [
        "Next.js",
        "React",
        "Bun",
        "FastAPI",
        "Hono",
        "Node.js",
        "Atlassian Forge",
        "PostgreSQL",
        "SQLite",
        "Drizzle / Prisma",
        "Arweave",
      ],
    },
    {
      id: "linux",
      label: "Linux, Infra & Core",
      command: "uname -a",
      summary:
        "Daily-driving Linux terminals with reproducible builds, containers, and telemetry.",
      items: [
        "Linux",
        "Zsh / Bash",
        "Docker",
        "Git",
        "uv / just",
        "AWS S3 / SQS",
        "OpenTelemetry",
        "Playwright",
      ],
    },
    {
      id: "ui",
      label: "Interfaces & Motion",
      command: "ls ./craft",
      summary:
        "Minimal dark & light surfaces with compositor-first scroll and interaction design.",
      items: [
        "Tailwind CSS",
        "GSAP",
        "Anime.js",
        "Three.js",
        "D3.js",
        "Leaflet",
        "Figma",
      ],
    },
  ] as StackGroup[],
} as const;
