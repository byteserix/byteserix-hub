import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Clock } from "lucide-react";
import { MonoBadge } from "@/components/ui/Primitives";
import { TOOL_COUNT_LABEL, TOOLS } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: "Roadmap & Changelog",
  description:
    "Public release phases, planned ByteSerix Studio projects, and chronological changelog for ByteSerix Hub & DevToolbox.",
};

interface RoadmapItem {
  title: string;
  code: string;
  detail: string;
  status: "done" | "planned" | "horizon";
}

interface RoadmapPhase {
  id: string;
  label: string;
  title: string;
  badge: string;
  tone: "ok" | "warn" | "info";
  summary: string;
  items: RoadmapItem[];
}

const PHASES: RoadmapPhase[] = [
  {
    id: "phase-1",
    label: "Phase 01",
    title: "DevToolbox v1.0 Foundation",
    badge: "Live",
    tone: "ok",
    summary:
      "Core design system, keyboard-accessible shell, client-side engine modules, and the initial 8 zero-telemetry utilities.",
    items: [
      {
        title: "Precision Workbench Shell",
        code: "SHL",
        detail:
          "Drafting Paper & Carbon Bench themes, Ctrl+K command palette, collapsible sidebar, and local favorite pinning.",
        status: "done",
      },
      {
        title: `Core Utility Suite (01–${TOOL_COUNT_LABEL})`,
        code: "ENG",
        detail:
          "Pure TypeScript engines with browser Web Crypto and Vitest unit coverage across JSON/YAML/TOML, JWT, Regex, Cron, Encoding, Generators, Diff, and Timestamps.",
        status: "done",
      },
      {
        title: "Public Hub & Studio Catalog",
        code: "HUB",
        detail:
          "Minimal entry hub exposing quick-launch matrix, engineering principles, and roadmap transparency.",
        status: "done",
      },
    ],
  },
  {
    id: "phase-2",
    label: "Phase 02",
    title: "Power Workflows & Offline UX",
    badge: "Planned",
    tone: "warn",
    summary:
      "Refinements focused on faster repeat usage, deep linking without servers, and installable offline reliability.",
    items: [
      {
        title: "URL Hash State Sharing",
        code: "URL",
        detail:
          "Encode non-sensitive tool presets and regex/cron expressions in URL fragments so links stay client-side.",
        status: "planned",
      },
      {
        title: "Local Snippet History",
        code: "HIS",
        detail:
          "Opt-in localStorage scratchpad ring buffer per tool with one-click clear and zero background sync.",
        status: "planned",
      },
      {
        title: "Offline PWA Manifest",
        code: "PWA",
        detail:
          "Service worker caching for instant cold starts on planes, trains, and air-gapped developer setups.",
        status: "planned",
      },
      {
        title: "In-Tool Keyboard Shortcuts",
        code: "KEY",
        detail:
          "Standardized shortcuts for run/format, copy output, swap panes, and load sample across every tool.",
        status: "planned",
      },
    ],
  },
  {
    id: "phase-3",
    label: "Phase 03",
    title: "ByteSerix Project Ecosystem",
    badge: "Live",
    tone: "ok",
    summary:
      "Independent apps, CLIs, and local-first tools built by a solo developer and published under the ByteSerix name.",
    items: [
      {
        title: "Slatework v1.0",
        code: "SLW",
        detail:
          "Shipped live at slatework-coral.vercel.app (github.com/byteserix/slatework) — dual Sketch/Vector canvas, connected Markdown notes, Knowledge Graph, Mermaid, KaTeX, and live Yjs collab.",
        status: "done",
      },
      {
        title: "SnipStack v1.0",
        code: "SNP",
        detail:
          "Shipped live at snipstack-chi.vercel.app (github.com/byteserix/snipstack) — parameterized code, CLI, SQL & AI prompt vault with live fill, Obsidian Markdown sync, and CLI.",
        status: "done",
      },
      {
        title: "Schemata v1.0",
        code: "SCH",
        detail:
          "Shipped live at schemata-olive.vercel.app (github.com/byteserix/schemata) — visual ER canvas, SQL DDL importer, 5-target codegen, lint auto-fix, and migration diff studio.",
        status: "done",
      },
      {
        title: "ByteSerix Roadmap (roadpress) v1.0",
        code: "ORP",
        detail:
          "Shipped live at byteserix-roadmap.vercel.app (github.com/byteserix/byteserix-roadmap) — Obsidian Markdown to HTML, roadpress/v1 JSON, RSS 2.0 XML, and Release MD via CLI & local studio.",
        status: "done",
      },
      {
        title: "ByteSerix Env (serixenv) v1.0",
        code: "WEM",
        detail:
          "Shipped live at byteserix-env.vercel.app (github.com/byteserix/byteserix-env) — zero-dep Go CLI/TUI for WSL2/Fedora runtimes, /proc ports, .env audit, and snapshot diffing.",
        status: "done",
      },
      {
        title: "ByteSerix API (serixapi) v1.0",
        code: "GAP",
        detail:
          "Shipped live at byteserix-api.vercel.app (github.com/byteserix/byteserix-api) — zero-dep Go CLI for .http collections, assertions, HMAC webhooks, and mock server.",
        status: "done",
      },
      {
        title: "ByteSerix Focus (serixfocus) v1.0",
        code: "FOC",
        detail:
          "Shipped live at byteserix-focus.vercel.app (github.com/byteserix/byteserix-focus) — keyboard-first chronometer, 28-day activity matrix, and EN/TR Obsidian Daily Note logger.",
        status: "done",
      },
    ],
  },
];

const CHANGELOG_ENTRIES = [
  {
    date: "2026-12-21",
    version: "v1.3.0",
    tag: "Release" as const,
    tone: "accent" as const,
    title: "Integrated Slatework v1.0 (8 Live Projects)",
    notes: [
      "Migrated Slatework repository to github.com/byteserix/slatework, deployed to Vercel under byte-serix, and added Slatework to the hub catalog, roadmap, and suite footer.",
    ],
  },
  {
    date: "2026-12-21",
    version: "v1.2.0",
    tag: "Release" as const,
    tone: "accent" as const,
    title: "Added SnipStack v1.0 (7 Live Projects)",
    notes: [
      "Added SnipStack — local-first parameterized code, CLI, SQL & AI prompt vault — to the catalog, roadmap, and shared suite footer.",
    ],
  },
  {
    date: "2026-12-21",
    version: "v1.1.0",
    tag: "Release" as const,
    tone: "accent" as const,
    title: "Solo-Developer Project Home & Schemata Added (6 Live Projects)",
    notes: [
      "Reframed ByteSerix Hub as a solo developer's umbrella home covering every app, CLI, and tool shipped under the ByteSerix name.",
      "Added Schemata v1.0 (visual database & migration studio) to the main catalog, roadmap, and shared suite footer.",
      "Removed the private internal dotfiles entry from the public homepage catalog.",
    ],
  },
  {
    date: "2026-12-21",
    version: "v0.1.0",
    tag: "Release" as const,
    tone: "accent" as const,
    title: "Initial Workbench Shell, Design Tokens & 8-Tool Registry",
    notes: [
      "Established ByteSerix Precision Workbench visual language with light (Drafting Paper) and dark (Carbon Bench) CSS tokens.",
      "Configured Space Grotesk, IBM Plex Sans, and JetBrains Mono typography with pre-hydration no-FOUC theme script.",
      "Built reusable ToolShell, Pane, SegmentedControl, ActionButton, CopyButton, MonoBadge, StatPill, CodeArea, and NoticeBanner primitives.",
      "Shipped Hub landing page, filterable /tools directory, collapsible sidebar, Ctrl+K command palette, and public roadmap.",
    ],
  },
  {
    date: "2026-12-21",
    version: "083d0be",
    tag: "System" as const,
    tone: "neutral" as const,
    title: "Design Tokens & Tool Registry",
    notes: [
      "Defined centralized TOOLS registry (01–08) with category taxonomy, slugs, keywords, and neighbor traversal helpers.",
      "Added Tailwind v4 @theme inline token bindings and subtle drafting grid utility.",
    ],
  },
  {
    date: "2026-12-21",
    version: "30f90c6",
    tag: "Init" as const,
    tone: "neutral" as const,
    title: "Repository Scaffold",
    notes: [
      "Initialized Next.js 15 App Router, TypeScript strict mode, Tailwind v4, ESLint, and Vitest test runner.",
      "Published open-source repository at github.com/byteserix/byteserix-hub.",
    ],
  },
];

function StatusIcon({ status }: { status: RoadmapItem["status"] }) {
  if (status === "done") {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-ok" strokeWidth={1.75} />;
  }
  if (status === "planned") {
    return <Clock className="h-4 w-4 shrink-0 text-warn" strokeWidth={1.75} />;
  }
  return <Circle className="h-4 w-4 shrink-0 text-info" strokeWidth={1.75} />;
}

export default function RoadmapPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
            <MonoBadge tone="accent">Public Roadmap</MonoBadge>
            <span>·</span>
            <span>Build in Public</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Roadmap &amp; Changelog
          </h1>
          <p className="text-sm leading-6 text-ink-secondary sm:text-[15px]">
            Transparent execution log for ByteSerix Hub &amp; DevToolbox. Every
            milestone tracks real engineering increments—no speculative vaporware
            dates.
          </p>
        </div>

        <Link
          href="/tools"
          className="inline-flex h-9 w-fit items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
        >
          <span>Open DevToolbox</span>
          <ArrowRight className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
        </Link>
      </header>

      {/* Phases */}
      <section aria-labelledby="phases-heading" className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2
            id="phases-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Release Phases
          </h2>
          <span className="font-mono text-[11px] text-ink-muted tabular-nums">
            03 Phases · {TOOL_COUNT_LABEL} Live Modules
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {PHASES.map((phase) => (
            <article
              key={phase.id}
              className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface"
            >
              <div className="border-b border-border bg-surface-subtle/60 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                    {phase.label}
                  </span>
                  <MonoBadge tone={phase.tone}>{phase.badge}</MonoBadge>
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.015em] text-ink">
                  {phase.title}
                </h3>
                <p className="mt-1 text-[13px] leading-5 text-ink-secondary">
                  {phase.summary}
                </p>
              </div>

              <ul className="divide-y divide-border">
                {phase.items.map((item) => (
                  <li key={item.code} className="flex items-start gap-3 px-4 py-3.5">
                    <div className="mt-0.5">
                      <StatusIcon status={item.status} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-medium text-ink">
                          {item.title}
                        </span>
                        <span className="rounded border border-border bg-bg px-1 py-0.5 font-mono text-[9px] font-medium tracking-[0.05em] text-ink-muted">
                          {item.code}
                        </span>
                      </div>
                      <p className="text-xs leading-5 text-ink-secondary">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Shipped v1 Tool Matrix Strip */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            v1.0 Module Registry
          </h2>
          <Link
            href="/tools"
            className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:text-accent"
          >
            Browse all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4 lg:grid-cols-8">
          {TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={tool.path}
              className="group flex flex-col gap-1.5 bg-surface px-3 py-3 transition-colors hover:bg-surface-subtle/60"
            >
              <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                {tool.index}
              </span>
              <span className="font-mono text-xs font-semibold text-ink transition-colors group-hover:text-accent">
                {tool.code}
              </span>
              <span className="truncate text-[11px] text-ink-secondary">
                {tool.shortName}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Changelog */}
      <section aria-labelledby="changelog-heading" className="space-y-5">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2
            id="changelog-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Changelog
          </h2>
          <a
            href="https://github.com/byteserix/byteserix-hub"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:text-accent"
          >
            View repository →
          </a>
        </div>

        <div className="divide-y divide-border rounded-lg border border-border bg-surface">
          {CHANGELOG_ENTRIES.map((entry) => (
            <article
              key={entry.version}
              className="grid grid-cols-1 gap-4 px-5 py-5 md:grid-cols-12"
            >
              <div className="flex flex-row items-center gap-3 md:col-span-3 md:flex-col md:items-start md:gap-2">
                <time className="font-mono text-xs font-medium text-ink tabular-nums">
                  {entry.date}
                </time>
                <div className="flex items-center gap-2">
                  <MonoBadge tone={entry.tone}>{entry.tag}</MonoBadge>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {entry.version}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 md:col-span-9">
                <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                  {entry.title}
                </h3>
                <ul className="space-y-1.5 text-[13px] leading-5 text-ink-secondary">
                  {entry.notes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-muted"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
