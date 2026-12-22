import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  History,
} from "lucide-react";
import { MonoBadge } from "@/components/ui/Primitives";
import {
  PROJECTS,
  PROJECT_COUNT_LABEL,
  getAggregatedChangelog,
  type RoadmapPhaseStatus,
} from "@/lib/projects/registry";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "Unified public roadmap across all 8 ByteSerix projects—completed v2.0 releases and upcoming milestones.",
  openGraph: {
    title: "Ecosystem Roadmap · ByteSerix",
    description:
      "Public release phases and next milestones across Schemata, Slatework, SnipStack, API, Env, Roadpress, Focus, and Hub.",
    url: "/roadmap",
  },
};

function StatusIcon({ status }: { status: RoadmapPhaseStatus }) {
  if (status === "done") {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-ok" strokeWidth={1.75} />;
  }
  if (status === "in-progress") {
    return <Clock className="h-4 w-4 shrink-0 text-warn" strokeWidth={1.75} />;
  }
  return <Circle className="h-4 w-4 shrink-0 text-info" strokeWidth={1.75} />;
}

export default function RoadmapPage() {
  const recentChangelog = getAggregatedChangelog().slice(0, 6);

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
            <MonoBadge tone="accent">Unified Roadmap</MonoBadge>
            <span>·</span>
            <span>{PROJECT_COUNT_LABEL} Projects at v2.0.0</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Ecosystem Roadmap
          </h1>
          <p className="text-sm leading-6 text-ink-secondary sm:text-[15px]">
            Aggregated release milestones straight from the ByteSerix project
            registry. Every project shows completed releases and next focused
            increments—no speculative vaporware dates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/changelog"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            <History className="h-3.5 w-3.5 text-ink-muted" />
            <span>Full Changelog</span>
          </Link>
          <Link
            href="/status"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-accent bg-accent px-3.5 text-xs font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            <span>ByteSerix Status</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Per-Project Roadmaps */}
      <section aria-labelledby="project-roadmaps-heading" className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2
            id="project-roadmaps-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Project Milestones ({PROJECT_COUNT_LABEL})
          </h2>
          <Link
            href="/projects"
            className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
          >
            View directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <article
              key={project.slug}
              className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                    {project.code}
                  </span>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="truncate font-display text-base font-semibold text-ink hover:text-accent"
                  >
                    {project.name}
                  </Link>
                  <MonoBadge tone="accent">v{project.version}</MonoBadge>
                </div>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
                >
                  <span>Demo</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>

              <ul className="divide-y divide-border">
                {project.roadmap.map((phase) => (
                  <li key={phase.phase} className="space-y-1.5 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <StatusIcon status={phase.status} />
                        <span className="truncate text-[13px] font-medium text-ink">
                          {phase.phase}
                        </span>
                      </div>
                      <MonoBadge
                        tone={
                          phase.status === "done"
                            ? "ok"
                            : phase.status === "in-progress"
                              ? "warn"
                              : "info"
                        }
                      >
                        {phase.status}
                      </MonoBadge>
                    </div>
                    <p className="pl-6 text-xs leading-5 text-ink-secondary">
                      {phase.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Recent Changelog Preview */}
      <section aria-labelledby="recent-log-heading" className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2
            id="recent-log-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Latest Releases
          </h2>
          <Link
            href="/changelog"
            className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
          >
            Browse full changelog →
          </Link>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {recentChangelog.map((entry) => (
            <Link
              key={`${entry.projectSlug}-${entry.version}`}
              href={`/projects/${entry.projectSlug}`}
              className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <time className="font-mono text-xs text-ink-muted tabular-nums">
                  {entry.date}
                </time>
                <MonoBadge tone="accent">v{entry.version}</MonoBadge>
                <span className="text-sm font-medium text-ink">
                  {entry.projectName}
                </span>
              </div>
              <span className="text-xs text-ink-secondary sm:max-w-lg sm:text-right">
                {entry.summary}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
