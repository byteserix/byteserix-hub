export type ProjectCategory =
  | "visual-studios"
  | "dev-tools"
  | "cli-infra"
  | "productivity";

export type IssueSeverity = "low" | "medium" | "high";
export type IssueStatus = "monitoring" | "workaround" | "resolved";
export type RoadmapPhaseStatus = "done" | "in-progress" | "planned";

export interface ProjectCategoryMeta {
  id: ProjectCategory;
  label: string;
  description: string;
}

export interface ArchitectureLayer {
  name: string;
  tech: string;
  role: string;
}

export interface ProjectArchitecture {
  summary: string;
  layers: ArchitectureLayer[];
  guarantees: string[];
}

export interface ProjectChangelogEntry {
  version: string;
  date: string;
  summary: string;
  items: string[];
}

export interface ProjectRoadmapPhase {
  phase: string;
  status: RoadmapPhaseStatus;
  summary: string;
  items: string[];
}

export interface ProjectKnownIssue {
  id: string;
  severity: IssueSeverity;
  title: string;
  detail: string;
  status: IssueStatus;
  updatedAt: string;
}

export interface ProjectRecord {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  featured: boolean;
  category: ProjectCategory;
  categoryLabel: string;
  version: string;
  releasedAt: string;
  license: "MIT";
  liveUrl: string;
  githubUrl: string;
  healthPaths: string[];
  runtime: string;
  techStack: string[];
  architecture: ProjectArchitecture;
  highlights: string[];
  changelog: ProjectChangelogEntry[];
  roadmap: ProjectRoadmapPhase[];
  knownIssues: ProjectKnownIssue[];
}

export interface AggregatedChangelogItem {
  projectSlug: string;
  projectName: string;
  projectCode: string;
  version: string;
  date: string;
  summary: string;
  items: string[];
}

export const PROJECT_CATEGORIES: readonly ProjectCategoryMeta[] = [
  {
    id: "visual-studios",
    label: "Visual Studios",
    description: "Interactive canvases for databases, architecture diagrams, and visual knowledge.",
  },
  {
    id: "dev-tools",
    label: "Dev Tools",
    description: "Everyday browser-local utilities, snippet vaults, and API engineering workbenches.",
  },
  {
    id: "cli-infra",
    label: "CLI & Infra",
    description: "Zero-dependency CLIs and publishing tools for environments and public roadmaps.",
  },
  {
    id: "productivity",
    label: "Productivity",
    description: "Minimal focus tools designed around keyboard speed and Obsidian workflows.",
  },
];

export const PROJECTS: readonly ProjectRecord[] = [
  {
    slug: "schemata",
    code: "SCH",
    name: "Schemata",
    tagline: "Visual database studio, multi-dialect DDL parser, migration risk analyzer & codegen.",
    description:
      "CAD-style ER canvas that parses PostgreSQL, MySQL, SQL Server, and SQLite DDL, introspects live schemas, detects drift, generates rollback-safe migrations with destructive-change risk analysis, and exports EF Core, Prisma, Drizzle, SQL, and Mermaid.",
    featured: true,
    category: "visual-studios",
    categoryLabel: "Visual Studios",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://schemata-olive.vercel.app",
    githubUrl: "https://github.com/byteserix/schemata",
    healthPaths: ["/", "/diff", "/docs"],
    runtime: "Next.js 15 · Local-First + CLI",
    techStack: ["Next.js 15", "TypeScript", "PostgreSQL", "MySQL", "SQL Server", "SQLite", "EF Core", "Prisma", "Drizzle"],
    architecture: {
      summary:
        "A pure TypeScript schema AST engine drives both the interactive drafting canvas and the headless CLI. All parsing, diffing, risk scoring, and code generation run deterministically with zero server persistence.",
      layers: [
        { name: "DDL Parser Engine", tech: "Pure TypeScript AST", role: "Tokenizes and parses PostgreSQL, MySQL, SQL Server, and SQLite schemas." },
        { name: "Diff & Risk Analyzer", tech: "Semantic Graph Diff", role: "Detects schema drift, computes migration UP/DOWN SQL, and flags destructive changes." },
        { name: "Codegen Targets", tech: "Template Emitters", role: "Outputs SQL DDL, Prisma, Drizzle, EF Core entities/configs, and Mermaid ER diagrams." },
        { name: "Drafting Canvas", tech: "React 19 · Virtualized SVG", role: "High-density ER table layout with undo/redo history, autosave, and keyboard navigation." },
      ],
      guarantees: [
        "Zero server database storage — schemas stay inside local browser memory.",
        "Destructive migration approval gate previews SQL before applying or exporting.",
        "Round-trip parser and import/export test coverage.",
      ],
    },
    highlights: [
      "4 SQL dialect parsers: PostgreSQL, MySQL, SQL Server, and SQLite",
      "Real database schema introspection import & drift detection",
      "Rollback-safe migration SQL preview with destructive risk scoring",
      "EF Core, Prisma, Drizzle, SQL & Mermaid code generation",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Upgraded from ER diagram drawer to full local database development studio.",
        items: [
          "Expanded PostgreSQL DDL parser and added MySQL, SQL Server, and complete SQLite support.",
          "Added live schema introspection import, semantic drift detection, and rollback migration generation.",
          "Added destructive-change risk analysis with preview and approval confirmation flow.",
          "Improved EF Core entity/configuration codegen, canvas performance, undo/redo, and autosave.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial Schemata drafting sheet ER canvas and 5-target generator.",
        items: [
          "Launched interactive ER canvas, /diff migration studio, and /docs generator.",
          "Verified 30/30 Vitest unit tests and CLI schema checks.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — Visual ER Foundation",
        status: "done",
        summary: "Core CAD-style ER diagrammer, SQL importer, and 5 codegen targets.",
        items: ["Interactive ER canvas", "Linter with auto-fix", "CLI & Vitest suite"],
      },
      {
        phase: "v2.0 — Database Dev Studio",
        status: "done",
        summary: "Multi-dialect DDL parsing, introspection, drift, and migration safety.",
        items: ["PostgreSQL/MySQL/MSSQL/SQLite", "Migration UP/DOWN & risk analysis", "EF Core, Prisma & Drizzle"],
      },
      {
        phase: "v2.x — Team Review Bundles",
        status: "planned",
        summary: "Shareable read-only schema diff bundles and CI PR annotation output.",
        items: ["GitHub PR diff comment generator", "Encrypted local snapshot bundles"],
      },
    ],
    knownIssues: [
      {
        id: "sch-1",
        severity: "low",
        title: "Complex stored procedures ignored during DDL import",
        detail: "Table definitions, constraints, enums, and indexes parse accurately; PL/pgSQL function bodies are preserved as comments.",
        status: "workaround",
        updatedAt: "2026-12-22",
      },
    ],
  },
  {
    slug: "slatework",
    code: "SLW",
    name: "Slatework",
    tagline: "Visual knowledge workspace with dual Sketch/Vector canvas, WikiLinks & Yjs CRDT.",
    description:
      "Dual-engine visual notes and architecture diagramming workspace combining Rough.js sketch and crisp vector rendering, spatial-grid culling for large boards, Markdown backlinks, Knowledge Graph search/filters, PDF/SVG/PNG/Mermaid export, and Yjs realtime collaboration.",
    featured: true,
    category: "visual-studios",
    categoryLabel: "Visual Studios",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://slatework-coral.vercel.app",
    githubUrl: "https://github.com/byteserix/slatework",
    healthPaths: ["/"],
    runtime: "React 19 · Vite 6 · Yjs CRDT",
    techStack: ["React 19", "Vite 6", "TypeScript", "Zustand", "Rough.js", "Yjs", "KaTeX", "Mermaid"],
    architecture: {
      summary:
        "Built for large visual-plus-text workspaces. A SpatialGrid culls off-screen shapes while an LRU Rough.js cache keeps pan/zoom smooth. State mutations flow through unified undo/redo history and fine-grained Yjs CRDT updates.",
      layers: [
        { name: "Canvas Engine", tech: "Rough.js + SpatialGrid + LOD", role: "Renders sketch and vector shapes with viewport culling and cached drawables." },
        { name: "State & Recovery", tech: "Zustand + Undo/Redo + IndexedDB", role: "Unified labeled history across canvas/notes with autosave crash recovery." },
        { name: "Collaboration", tech: "Yjs CRDT + Offline Queue", role: "Conflict-free realtime sync, presence indicators, and live cursor sharing." },
        { name: "Knowledge Graph", tech: "Markdown Backlinks + Export", role: "WikiLink indexing, graph filtering/search, Mermaid I/O, and PDF 1.4/SVG/PNG export." },
      ],
      guarantees: [
        "Local-first persistence with crash recovery and offline reconnection queueing.",
        "Pure conflict resolution tested across concurrent Yjs edits.",
        "Responsive touch/pinch-zoom canvas and mobile drawer controls.",
      ],
    },
    highlights: [
      "SpatialGrid viewport culling, LOD simplification & LRU Rough.js cache",
      "Unified undo/redo, autosave crash recovery & offline Yjs queue",
      "Realtime collaboration status, presence avatars & live cursors",
      "Markdown backlinks, Knowledge Graph filters & PDF 1.4 / SVG / PNG export",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Transformed into a fast, usable visual knowledge workspace.",
        items: [
          "Added SpatialGrid culling, LOD rendering, and LRU Rough.js cache for large diagrams.",
          "Implemented unified undo/redo, crash recovery, offline reconnect handling, and Yjs conflict tests.",
          "Added visible collaboration state, user presence/cursors, Markdown backlinks, and graph search/filters.",
          "Upgraded PDF 1.4, SVG, PNG, and Mermaid import/export plus tablet/mobile canvas ergonomics.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Migrated and integrated Slatework under ByteSerix.",
        items: [
          "Unified ByteSerix branding, MIT license, GitHub Actions CI, and Vercel deployment.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — Dual Engine Canvas",
        status: "done",
        summary: "Sketch & vector board with linked Markdown notes and KaTeX.",
        items: ["Rough.js + vector shapes", "WikiLinks & graph", "ByteSerix integration"],
      },
      {
        phase: "v2.0 — Scalable Knowledge Workspace",
        status: "done",
        summary: "Performance culling, reliable Yjs collab, and complete export suite.",
        items: ["SpatialGrid & LOD", "Crash recovery & presence", "PDF/SVG/PNG/Mermaid export"],
      },
      {
        phase: "v2.x — Vault File Bridge",
        status: "planned",
        summary: "Optional direct two-way sync with local Obsidian folders.",
        items: ["File System Access sync", "Frontmatter graph metadata"],
      },
    ],
    knownIssues: [
      {
        id: "slw-1",
        severity: "low",
        title: "Custom web fonts fallback inside rasterized PDF export",
        detail: "Complex Unicode symbols may use system sans/mono fallback in the client-side PDF 1.4 writer; SVG export retains exact vector glyphs.",
        status: "workaround",
        updatedAt: "2026-12-22",
      },
    ],
  },
  {
    slug: "snipstack",
    code: "SNP",
    name: "SnipStack",
    tagline: "Personal developer knowledge vault for code, SQL, CLI recipes & AI prompts.",
    description:
      "Local-first snippet manager turned personal knowledge vault featuring folder/tag organization, full-text & fuzzy search, snippet versioning with LCS diff history, Git vault sync, JSON/Markdown/PKZIP import/export, share format, bulk actions, syntax highlighting, template validation, CLI autocomplete, and Obsidian MOC sync.",
    featured: true,
    category: "dev-tools",
    categoryLabel: "Dev Tools",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://snipstack-chi.vercel.app",
    githubUrl: "https://github.com/byteserix/snipstack",
    healthPaths: ["/", "/transfer", "/docs"],
    runtime: "Next.js 15 · Local-First + CLI",
    techStack: ["Next.js 15", "TypeScript", "Tailwind v4", "Vitest", "Obsidian", "Git Sync", "PKZIP"],
    architecture: {
      summary:
        "A browser-safe core vault engine manages templates, fuzzy ranking, version diffs, and portable archives, while the companion CLI handles shell completions, Git vault sync, and direct Obsidian exports.",
      layers: [
        { name: "Search & Indexing", tech: "Full-Text + Fuzzy Matcher", role: "Ranks snippets by title, tags, body, operators, and typo-tolerant fuzzy score." },
        { name: "Versioning & Diff", tech: "Immutable Snapshots + LCS", role: "Stores revision history per snippet with line-level changelog comparison." },
        { name: "Template Engine", tech: "{{var=default}} Validator", role: "Validates placeholders, types, and live variable substitution before copy/run." },
        { name: "Transfer & CLI", tech: "JSON · MD · PKZIP · Git", role: "Handles bulk import/export, snipstack-share/v1 format, Obsidian MOC, and shell autocomplete." },
      ],
      guarantees: [
        "100% browser-local storage by default with zero cloud accounts.",
        "Deterministic 43/43 Vitest suite covering search, diffing, templates, and zip archives.",
        "Native bash, zsh, fish, and PowerShell autocomplete scripts via CLI.",
      ],
    },
    highlights: [
      "Folder/tag CRUD, multi-select bulk actions & typo-tolerant fuzzy search",
      "Snippet versioning with LCS diff history & change log",
      "Git vault sync, JSON/Markdown/PKZIP export & snipstack-share/v1 format",
      "8-language syntax highlighting, template validation & Obsidian MOC sync",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Expanded into a personal knowledge vault for code, SQL, CLI, and AI prompts.",
        items: [
          "Added folder/tag management, full-text & fuzzy search, and multi-select bulk operations.",
          "Implemented snippet versioning, LCS diff viewer, and revision changelog.",
          "Added Git vault sync, JSON/Markdown/PKZIP archives, and snipstack-share/v1 sharing format.",
          "Upgraded 8-language syntax highlighting, template validation, CLI autocomplete, and Obsidian MOC export.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial parameterized snippet vault and CLI.",
        items: [
          "Shipped 3-column workbench, Ctrl+K operator search, Obsidian Markdown I/O, and 30/30 Vitest tests.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — Parameterized Vault",
        status: "done",
        summary: "Core {{var=default}} snippet manager with Obsidian I/O.",
        items: ["3-column UI", "Live variable fill", "CLI import/export"],
      },
      {
        phase: "v2.0 — Developer Knowledge Vault",
        status: "done",
        summary: "Versioning, fuzzy search, PKZIP/Git sync, and autocomplete.",
        items: ["Version history & LCS diff", "Bulk actions & folders", "Shell completions & MOC"],
      },
      {
        phase: "v2.x — Prompt Eval Presets",
        status: "planned",
        summary: "Token estimation and reusable system-prompt checklists for AI snippets.",
        items: ["Client-side token estimate", "Tag-based prompt collections"],
      },
    ],
    knownIssues: [],
  },
  {
    slug: "byteserix-api",
    code: "GAP",
    name: "ByteSerix API (serixapi)",
    tagline: "Git-native API testing, collection runner, webhook replay & CI testing CLI.",
    description:
      "Positioned as a Git-native CI API testing tool rather than a heavy Postman clone. Zero-dependency Go CLI and Next.js web workbench supporting plain-text .http collections, secret masking, OAuth 2.0/JWT helpers, request chaining, JSON Schema validation, pre/post hooks, WebSocket & SSE testing, dynamic mock rules, webhook signature verification/replay, JUnit/JSON reports, and 6-platform release binaries.",
    featured: true,
    category: "dev-tools",
    categoryLabel: "Dev Tools",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://byteserix-api.vercel.app",
    githubUrl: "https://github.com/byteserix/byteserix-api",
    healthPaths: ["/"],
    runtime: "Go 1.27 CLI + Next.js 15",
    techStack: ["Go 1.27", "Next.js 15", "TypeScript", "OAuth 2.0", "JWT", "WebSocket", "SSE", "JSON Schema", "GitHub Actions"],
    architecture: {
      summary:
        "Split cleanly between a zero-dependency Go runtime that executes collections, mock servers, and webhook verification directly in CI, and a browser-local workbench for inspecting requests, diffs, and reports.",
      layers: [
        { name: "Collection Engine", tech: "Go stdlib .http Parser", role: "Parses plain-text Git-friendly collections with environment inheritance and chaining." },
        { name: "Auth & Security", tech: "OAuth 2.0 · JWT · Masker", role: "Manages secret vaults, redacts credentials from logs, and builds/inspects JWTs." },
        { name: "Realtime & Mocks", tech: "WS · SSE · Dynamic Rules", role: "Tests streaming protocols, serves rule-based mocks, and replays signed webhooks." },
        { name: "CI Reporting", tech: "JUnit XML · JSON · Action", role: "Exports machine-readable test results and ships cross-compiled release binaries." },
      ],
      guarantees: [
        "Zero external Go dependencies in the CLI binary.",
        "Automatic secret masking prevents accidental credential leaks in CI logs.",
        "6 prebuilt release targets: Linux, macOS, and Windows (amd64 & arm64).",
      ],
    },
    highlights: [
      "Environment/variable vault with secret masking, OAuth 2.0 & JWT helpers",
      "Request chaining, JSON Schema validation & pre/post script hooks",
      "Collection runner, history persistence & response diff comparison",
      "WebSocket/SSE testing, dynamic mocks, webhook replay & JUnit/JSON CI reports",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Full Git-native CI API testing platform (18/18 checklist items).",
        items: [
          "Added environment vault, secret masking, OAuth 2.0 flows, JWT helpers, and request chaining.",
          "Added JSON Schema validation, pre/post hooks, collection runner, run history, and response diffing.",
          "Added WebSocket & SSE testing, dynamic mock rules, multi-provider webhook verification, and replay.",
          "Added GitHub Actions workflow, JUnit/JSON reporting, and 6-platform release binaries.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial Go CLI and browser-local workbench.",
        items: [
          "Shipped run, catch, mock, curl, and lint subcommands with 19/19 Go -race tests.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — Zero-Dep .http Core",
        status: "done",
        summary: "Plain-text request parser, HMAC webhook catcher, and mock server.",
        items: ["Go CLI binary", "Browser workbench", "14/14 dogfood assertions"],
      },
      {
        phase: "v2.0 — Git-Native CI Testing",
        status: "done",
        summary: "Complete automated API, streaming, mock, and webhook CI suite.",
        items: ["OAuth2/JWT & masking", "WS/SSE & dynamic mocks", "JUnit/JSON & 6-OS binaries"],
      },
      {
        phase: "v2.x — OpenAPI Import Sync",
        status: "planned",
        summary: "Generate baseline .http collections straight from OpenAPI 3.1 specs.",
        items: ["OpenAPI-to-.http converter", "Contract drift check mode"],
      },
    ],
    knownIssues: [
      {
        id: "api-1",
        severity: "low",
        title: "Browser workbench respects remote CORS headers",
        detail: "Direct browser calls require CORS on target APIs; use the zero-dep serixapi CLI for unrestricted local/CI execution.",
        status: "monitoring",
        updatedAt: "2026-12-22",
      },
    ],
  },
  {
    slug: "byteserix-env",
    code: "WEM",
    name: "ByteSerix Env (serixenv)",
    tagline: "Cross-platform Developer Environment Inspector for Linux, macOS, Windows & Docker.",
    description:
      "Zero-dependency Go CLI/TUI and browser-local inspector that audits runtimes, PATH conflicts, listening ports with conflict fix hints, Docker/Compose services, .env drift, snapshot comparison history, 5-pillar environment health scores, JSON/Markdown reports, and CI threshold gates.",
    featured: false,
    category: "cli-infra",
    categoryLabel: "CLI & Infra",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://byteserix-env.vercel.app",
    githubUrl: "https://github.com/byteserix/byteserix-env",
    healthPaths: ["/"],
    runtime: "Go 1.27 CLI/TUI + Next.js 15",
    techStack: ["Go 1.27", "Next.js 15", "TypeScript", "Docker", "Compose", "Linux", "macOS", "Windows"],
    architecture: {
      summary:
        "OS-specific Go adapters inspect Linux, macOS, and Windows runtimes without external binaries, emitting a redacted serixenv/v1 snapshot consumed identically by the CI gate and the browser inspector.",
      layers: [
        { name: "OS Adapters", tech: "Go Build Tags (linux/darwin/windows)", role: "Collects tool versions, PATH entries, ports, and shell info natively." },
        { name: "Container Audit", tech: "Docker / Podman / Compose", role: "Inspects running containers, exposed ports, networks, and Compose drift." },
        { name: "Analysis & Scoring", tech: "Health Engine + Diff", role: "Calculates 5-pillar health scores, port fix hints, and .env variable diffs." },
        { name: "Reports & Web UI", tech: "serixenv/v1 · JSON/MD · Web", role: "Compares historical snapshots and enforces CI thresholds via `serixenv ci`." },
      ],
      guarantees: [
        "Strict --redact mode strips secrets before snapshots leave the terminal.",
        "Zero external Go dependencies; verified with `go test -race` across 10 packages.",
        "3-OS cross-compiled binaries run identically on dev machines and CI runners.",
      ],
    },
    highlights: [
      "Native Windows, macOS & multi-distro Linux runtime inspection",
      "Docker & Docker Compose service audit + port conflict fix hints",
      "Missing/duplicate PATH detection, .env diff & snapshot history",
      "5-pillar Health Score, JSON/Markdown reports & `serixenv ci` gates",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Evolved into a cross-platform Developer Environment Inspector (12/12 items).",
        items: [
          "Added native Windows, macOS, and expanded Linux distribution adapters.",
          "Added Docker/Podman and Compose inspection plus port conflict resolution hints.",
          "Added PATH auditing, enhanced .env diff, snapshot history, JSON/MD reports, and 5-pillar health score.",
          "Added `serixenv ci` threshold gates and 3-OS cross-compile workflow.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial WSL2/Fedora Go CLI/TUI and snapshot web inspector.",
        items: [
          "Audited FedoraLinux-45 with health score 89/100 and shipped web diff inspector.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — WSL2/Fedora Auditor",
        status: "done",
        summary: "Linux /proc port scanner, tool audit, and web snapshot diff.",
        items: ["Go stdlib CLI/TUI", "serixenv/v1 schema", "Redacted reporting"],
      },
      {
        phase: "v2.0 — Cross-Platform Inspector",
        status: "done",
        summary: "Windows/macOS/Linux, Docker/Compose, health score, and CI mode.",
        items: ["3-OS native support", "PATH & port conflict hints", "JSON/MD reports & CI gates"],
      },
      {
        phase: "v2.x — Team Baseline Profiles",
        status: "planned",
        summary: "Shareable `.serixenv.toml` baseline checks for onboarding scripts.",
        items: ["Declarative version ranges", "Fix-script suggestions"],
      },
    ],
    knownIssues: [],
  },
  {
    slug: "roadpress",
    code: "ORP",
    name: "Roadpress (byteserix-roadmap)",
    tagline: "Reliable, focused public roadmap & changelog publisher powered by Markdown & GitHub.",
    description:
      "Intentionally focused tool for publishing reliable roadmaps and changelogs. Integrates GitHub Releases, Issues, and Projects v2, auto-generates SemVer changelogs, supports categories and public/internal visibility, custom HTML themes, RSS 2.0 & Atom 1.0 feeds, live JSON API endpoints, and strict Markdown validation.",
    featured: false,
    category: "cli-infra",
    categoryLabel: "CLI & Infra",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://byteserix-roadmap.vercel.app",
    githubUrl: "https://github.com/byteserix/byteserix-roadmap",
    healthPaths: ["/", "/studio", "/api/roadmap", "/api/changelog"],
    runtime: "Next.js 15 · Edge/JSON API + CLI",
    techStack: ["Next.js 15", "TypeScript", "GitHub API", "RSS 2.0", "Atom 1.0", "SemVer", "Vitest"],
    architecture: {
      summary:
        "A deterministic Markdown-and-GitHub compiler produces roadpress/v1 documents that feed static HTML, RSS/Atom feeds, Release Markdown, and live JSON API routes without any database.",
      layers: [
        { name: "Source Parsers", tech: "Markdown + GitHub API", role: "Reads local Markdown roadmaps, Releases, Issues, and Projects v2 items." },
        { name: "Validation & SemVer", tech: "Pure TypeScript Engine", role: "Validates syntax, categories, visibility scopes, and SemVer release sorting." },
        { name: "Feed & Theme Emitters", tech: "HTML · RSS · Atom · JSON", role: "Renders themed public pages, syndication feeds, and Release Markdown." },
        { name: "Studio & API", tech: "Next.js App Router", role: "Provides /studio editor plus /api/roadmap and /api/changelog JSON endpoints." },
      ],
      guarantees: [
        "Strictly scoped to roadmap and changelog publishing — zero bloated PM suite.",
        "33/33 Vitest unit tests verify parsing, feeds, SemVer, and Markdown validation.",
        "Public/internal filtering keeps private planning notes out of public feeds.",
      ],
    },
    highlights: [
      "GitHub Releases, Issues & Projects v2 integration",
      "Auto-generated SemVer changelogs with roadmap categories",
      "Public/private visibility filtering & HTML theme customization",
      "RSS 2.0, Atom 1.0, live JSON API & Markdown validator",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Completed reliable roadmap & changelog publishing stack (10/10 items).",
        items: [
          "Added GitHub Releases, Issues, and Projects v2 sync adapters.",
          "Added conventional-commit auto-changelog generation, SemVer ordering, and roadmap categories.",
          "Added public/private visibility filtering, HTML theme customization, and Markdown validation.",
          "Added Atom 1.0 alongside RSS 2.0 plus live /api/roadmap and /api/changelog endpoints.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial Obsidian roadmap compiler and /studio.",
        items: [
          "Compiled Markdown roadmaps into HTML, roadpress/v1 JSON, RSS 2.0 XML, and Release MD.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — Markdown Compiler",
        status: "done",
        summary: "CLI and /studio converting Obsidian notes into 4 public formats.",
        items: ["Markdown parser", "HTML/JSON/RSS/MD emitters", "24/24 Vitest tests"],
      },
      {
        phase: "v2.0 — Focused Publisher",
        status: "done",
        summary: "GitHub integration, SemVer, visibility, themes, Atom, API & validation.",
        items: ["GitHub Releases/Issues/Projects", "Atom + JSON API", "Markdown validation"],
      },
      {
        phase: "v2.x — Multi-Repo Feed Aggregator",
        status: "planned",
        summary: "Combine release feeds from multiple repositories into one digest.",
        items: ["Multi-source RSS merge", "Webhook rebuild helper"],
      },
    ],
    knownIssues: [],
  },
  {
    slug: "byteserix-focus",
    code: "FOC",
    name: "ByteSerix Focus (serixfocus)",
    tagline: "Minimal focus chronometer, daily goals, timer recovery & Obsidian Daily/Weekly Notes.",
    description:
      "Intentionally minimal local-first focus chronometer with weekly/monthly stats, project time reports, Pomodoro history filters, daily goals, current/longest/goal streak system, RFC-4180 CSV & JSON exports, expanded keyboard shortcuts (`?` modal), Web Audio presets + desktop notifications, browser-close timer recovery, and EN/TR Obsidian Daily & Weekly Review exports.",
    featured: false,
    category: "productivity",
    categoryLabel: "Productivity",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://byteserix-focus.vercel.app",
    githubUrl: "https://github.com/byteserix/byteserix-focus",
    healthPaths: ["/", "/history", "/export"],
    runtime: "Next.js 15 · Local-First + CLI",
    techStack: ["Next.js 15", "TypeScript", "Web Audio API", "Notification API", "Obsidian", "Vitest"],
    architecture: {
      summary:
        "Everything runs in the browser with deterministic SSR hydration and zero runtime dependencies. Wall-clock timestamps keep countdowns drift-free and reconstruct active sessions after tab reloads or browser restarts.",
      layers: [
        { name: "Timer & Recovery", tech: "Wall-Clock Refs + localStorage", role: "Persists active timer snapshots to recover running, paused, or away-completed blocks." },
        { name: "Analytics Engine", tech: "Pure TypeScript Modules", role: "Computes 7d/30d rollups, project time reports, Pomodoro stats, and streak records." },
        { name: "Audio & Alerts", tech: "Web Audio + Notification API", role: "Synthesizes chime/bell/wood presets with optional desktop completion notifications." },
        { name: "Obsidian & CLI", tech: "MD / CSV / serixfocus/v1", role: "Renders EN/TR Daily & Weekly Review notes and supports `focuslog` CLI exports." },
      ],
      guarantees: [
        "100% minimal — no Kanban, epics, priorities, or project-management bloat.",
        "Backward-compatible serixfocus/v1 JSON backup schema with optional settings.",
        "Zero external audio files; zero bytes leave browser storage.",
      ],
    },
    highlights: [
      "Weekly (7d) & monthly (30d) charts, project reports & Pomodoro history",
      "Daily goal progress bar, current/longest/goal streaks & RFC-4180 CSV export",
      "Browser-close timer recovery, Web Audio presets & desktop notifications",
      "EN/TR Obsidian Daily & Weekly Review notes + `focuslog` v2.0 CLI",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Minimal v2.0 upgrade completing all 10 focus, reporting, and Obsidian items.",
        items: [
          "Added weekly (7d) and monthly (30d) stats, project time reports, and Pomodoro history filters.",
          "Added daily goals, current/longest/goal streak system, and RFC-4180 CSV + JSON exports.",
          "Added expanded keyboard shortcuts (`?` modal), Web Audio presets, desktop notifications, and timer recovery.",
          "Added EN/TR Weekly Review notes, Obsidian folder URI path, showSaveFilePicker save, and focuslog v2.0.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial minimal chronometer and Obsidian Daily Note exporter.",
        items: [
          "Shipped /, /history (28-day matrix), /export, focuslog CLI, and 13/13 Vitest tests.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — Minimal Chronometer",
        status: "done",
        summary: "Drift-free focus timer, 28-day activity grid, and EN/TR daily log.",
        items: ["Web Audio chime", "Obsidian URI export", "focuslog CLI"],
      },
      {
        phase: "v2.0 — Reporting & Recovery",
        status: "done",
        summary: "Goals, streaks, recovery, CSV, notifications, and Weekly Review notes.",
        items: ["Weekly/monthly & project reports", "Timer recovery across close", "Direct folder save & CLI v2.0"],
      },
      {
        phase: "v2.x — Optional Ambient Profiles",
        status: "planned",
        summary: "Lightweight offline PWA installability and custom focus profiles.",
        items: ["PWA manifest", "50/10 & 90/20 cycle profiles"],
      },
    ],
    knownIssues: [
      {
        id: "foc-1",
        severity: "low",
        title: "Direct folder write requires Chromium File System Access API",
        detail: "Firefox and Safari fall back cleanly to standard .md file download when clicking Save to Folder.",
        status: "workaround",
        updatedAt: "2026-12-22",
      },
    ],
  },
  {
    slug: "byteserix-hub",
    code: "DTB",
    name: "ByteSerix Hub & DevToolbox",
    tagline: "Central hub, project directory, live status page & 8 browser-local engineering utilities.",
    description:
      "The solo-developer home connecting every app shipped under ByteSerix. Includes Featured Projects, categorized project directory, dedicated detail/architecture pages, global Ctrl+K search, ecosystem Roadmap & Changelog aggregation, automated broken-link checks, live ByteSerix Status health page, and 8 client-side DevToolbox utilities.",
    featured: false,
    category: "dev-tools",
    categoryLabel: "Dev Tools",
    version: "2.0.0",
    releasedAt: "2026-12-22",
    license: "MIT",
    liveUrl: "https://byteserix-hub.vercel.app",
    githubUrl: "https://github.com/byteserix/byteserix-hub",
    healthPaths: ["/", "/projects", "/tools", "/roadmap", "/changelog", "/status"],
    runtime: "Next.js 15 · App Router",
    techStack: ["Next.js 15", "React 19", "TypeScript", "Tailwind v4", "Vitest", "GitHub Actions"],
    architecture: {
      summary:
        "A centralized typed project registry powers the homepage showcase, category directory, static detail pages, sitemap, Open Graph metadata, global command palette, changelog explorer, and live HTTP status monitor.",
      layers: [
        { name: "Project & Tool Registry", tech: "Strict TypeScript Data Layer", role: "Single source of truth for all 8 projects, versions, architecture, and 8 DevToolbox tools." },
        { name: "Client Utility Engines", tech: "Pure TS + Web Crypto", role: "Powers JSON/YAML/TOML, JWT, Regex, Cron, Encode, IDs, Diff, and Timestamp locally." },
        { name: "Health & Link Checks", tech: "Next Route Handler + CI Script", role: "Probes live demo URLs in `/api/status` and runs scheduled GitHub Actions link checks." },
        { name: "Discovery & A11y", tech: "SEO · OG Image · Ctrl+K · Skip Link", role: "Delivers dynamic Open Graph cards, sitemap/robots, keyboard search, and WCAG-friendly UI." },
      ],
      guarantees: [
        "DevToolbox utilities keep 0 KB leaving the browser.",
        "Zero runtime database; static pages regenerate deterministically on every push.",
        "Scheduled automated link & deployment health checks every 6 hours.",
      ],
    },
    highlights: [
      "Featured Projects, categories & dedicated /projects/[slug] architecture pages",
      "ByteSerix Status (/status) with live reachability, latency & known issues",
      "Global Ctrl+K / `/` search across projects, tools, pages & actions",
      "SEO, Open Graph image, sitemap/robots, accessibility & automated link checks",
    ],
    changelog: [
      {
        version: "2.0.0",
        date: "2026-12-22",
        summary: "Full ByteSerix Hub v2.0 upgrade and ByteSerix Status dashboard (14/14 items + Status).",
        items: [
          "Added Featured Projects, categorized directory, and dedicated /projects/[slug] detail/architecture pages.",
          "Added prominent Live Demo/GitHub CTAs, version badges, aggregated /changelog, and dynamic /roadmap.",
          "Added ByteSerix Status (/status + /api/status) with live HTTP probes, latency, last checked, and known issues.",
          "Upgraded global Ctrl+K search, mobile navigation, SEO/OG image, sitemap/robots, a11y skip link, and automated link-check CI.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-12-21",
        summary: "Initial Hub & 8-tool local-first DevToolbox.",
        items: [
          "Shipped Drafting Paper/Carbon Bench themes, 8 tested client-side tools, and Ctrl+K palette.",
        ],
      },
    ],
    roadmap: [
      {
        phase: "v1.0 — DevToolbox Foundation",
        status: "done",
        summary: "Core shell, 8 local-first utilities, and initial project catalog.",
        items: ["8 tested engines", "Command palette", "Design system tokens"],
      },
      {
        phase: "v2.0 — Ecosystem Hub & Status",
        status: "done",
        summary: "Project detail pages, search, SEO/OG, a11y, link checks, and Status page.",
        items: ["Featured & categorized catalog", "ByteSerix Status monitor", "Changelog/roadmap integration"],
      },
      {
        phase: "v2.x — Offline & URL Sharing",
        status: "planned",
        summary: "PWA offline caching and client-side URL hash presets for DevToolbox tools.",
        items: ["Service worker caching", "Zero-backend share fragments"],
      },
    ],
    knownIssues: [],
  },
];

export const PROJECT_COUNT_LABEL = String(PROJECTS.length).padStart(2, "0");

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getProjectNeighbors(
  slug: string,
): { prev: ProjectRecord; next: ProjectRecord } | null {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  return { prev, next };
}

export function getFeaturedProjects(): ProjectRecord[] {
  return PROJECTS.filter((project) => project.featured);
}

export function getProjectsByCategory(
  category: ProjectCategory | "all",
): ProjectRecord[] {
  if (category === "all") return [...PROJECTS];
  return PROJECTS.filter((project) => project.category === category);
}

export function searchProjects(query: string): ProjectRecord[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return [...PROJECTS];

  return PROJECTS.filter((project) => {
    const haystack = [
      project.slug,
      project.code,
      project.name,
      project.tagline,
      project.description,
      project.categoryLabel,
      project.version,
      `v${project.version}`,
      project.runtime,
      ...project.techStack,
      ...project.highlights,
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

export function getAggregatedChangelog(): AggregatedChangelogItem[] {
  const entries: AggregatedChangelogItem[] = [];
  for (const project of PROJECTS) {
    for (const entry of project.changelog) {
      entries.push({
        projectSlug: project.slug,
        projectName: project.name,
        projectCode: project.code,
        version: entry.version,
        date: entry.date,
        summary: entry.summary,
        items: entry.items,
      });
    }
  }
  return entries.sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    if (b.version !== a.version) return b.version.localeCompare(a.version);
    return a.projectName.localeCompare(b.projectName);
  });
}

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export function validateProjectRegistry(
  projects: readonly ProjectRecord[] = PROJECTS,
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const codes = new Set<string>();

  for (const project of projects) {
    if (!project.slug) errors.push("Project has empty slug");
    if (slugs.has(project.slug)) errors.push(`Duplicate slug: ${project.slug}`);
    slugs.add(project.slug);

    if (!project.code) errors.push(`${project.slug}: empty code`);
    if (codes.has(project.code)) errors.push(`Duplicate code: ${project.code}`);
    codes.add(project.code);

    if (!SEMVER_RE.test(project.version)) {
      errors.push(`${project.slug}: invalid semver "${project.version}"`);
    }
    if (!project.liveUrl.startsWith("https://")) {
      errors.push(`${project.slug}: liveUrl must use https://`);
    }
    if (!project.githubUrl.startsWith("https://github.com/")) {
      errors.push(`${project.slug}: githubUrl must point to GitHub over https://`);
    }
    if (project.githubUrl.includes("byteserix-dev")) {
      errors.push(`${project.slug}: must not reference private repository byteserix-dev`);
    }
    if (project.techStack.length === 0) {
      errors.push(`${project.slug}: techStack must not be empty`);
    }
    if (project.architecture.layers.length === 0) {
      errors.push(`${project.slug}: architecture.layers must not be empty`);
    }
    if (project.changelog.length === 0) {
      errors.push(`${project.slug}: changelog must not be empty`);
    }
    if (project.roadmap.length === 0) {
      errors.push(`${project.slug}: roadmap must not be empty`);
    }
  }

  return { ok: errors.length === 0, errors };
}
