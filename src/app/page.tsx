import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Code2,
  GitBranch,
  History,
  Keyboard,
  ShieldCheck,
} from "lucide-react";
import { ProjectsShowcase } from "@/components/hub/ProjectsShowcase";
import { MonoBadge } from "@/components/ui/Primitives";
import {
  PROJECT_COUNT_LABEL,
  getAggregatedChangelog,
} from "@/lib/projects/registry";
import { TOOL_COUNT_LABEL, TOOLS } from "@/lib/tools/registry";

const PRINCIPLES = [
  {
    index: "P1",
    icon: ShieldCheck,
    title: "0 KB Leaves Your Browser",
    body: "JWTs, secrets, production payloads, and diff snippets stay in local memory. DevToolbox runs entirely through Web APIs and deterministic client modules.",
  },
  {
    index: "P2",
    icon: Keyboard,
    title: "Keyboard-First Density",
    body: "Jump across all projects, tools, and pages with Ctrl K or /, inspect structured monospace tables with tabular numerals, and avoid visual clutter.",
  },
  {
    index: "P3",
    icon: Code2,
    title: "Open & Forkable",
    body: "Published under the MIT license with clean TypeScript and zero-dep Go modules, verified by unit tests and scheduled link/deployment health checks.",
  },
];

export default function HubPage() {
  const recentReleases = getAggregatedChangelog().slice(0, 4);

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="bg-bench-grid pointer-events-none absolute inset-0 opacity-65"
            style={{
              maskImage:
                "radial-gradient(ellipse 82% 78% at 50% 35%, #000 32%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 82% 78% at 50% 35%, #000 32%, transparent 100%)",
            }}
          />

          <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <MonoBadge tone="accent">Hub v2.0 Live</MonoBadge>
              <span>·</span>
              <span className="tabular-nums">
                {PROJECT_COUNT_LABEL} Projects · {TOOL_COUNT_LABEL} DevTools
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-ink-secondary">
                <ShieldCheck className="h-3.5 w-3.5 text-ok" strokeWidth={2} />
                LOCAL · 0 KB SENT
              </span>
            </div>

            <div className="max-w-3xl space-y-5">
              <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[56px]">
                Every app &amp; tool I build, shipped under ByteSerix.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-ink-secondary sm:text-[17px]">
                ByteSerix is my solo-developer home for open-source, local-first
                software—from visual database studios and CLI tools to everyday
                utilities. No corporate fluff, no telemetry, just focused apps
                built and maintained by one developer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <span>Explore Projects</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/tools"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <span>Open DevToolbox</span>
              </Link>
              <Link
                href="/status"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Activity className="h-4 w-4 text-ok" strokeWidth={1.75} />
                <span>ByteSerix Status</span>
              </Link>
            </div>

            {/* Specification Readout Strip */}
            <dl className="grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
              <div className="bg-surface px-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
                  Projects
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">
                  {PROJECT_COUNT_LABEL} Live (v2.0)
                </dd>
              </div>
              <div className="bg-surface px-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
                  Telemetry
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ok tabular-nums">
                  0 KB Sent
                </dd>
              </div>
              <div className="bg-surface px-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
                  Global Search
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink">
                  Ctrl + K / /
                </dd>
              </div>
              <div className="bg-surface px-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
                  License
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink">
                  MIT Open
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Featured & Categorized Projects Showcase */}
        <div className="border-b border-border">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <ProjectsShowcase showFeatured />
          </div>
        </div>

        {/* Live 8-Tool Quick-Launch Matrix */}
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                  DevToolbox Matrix · 01–{TOOL_COUNT_LABEL}
                </p>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[26px]">
                  Quick-Launch Workbench
                </h2>
              </div>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:text-accent"
              >
                <span>Open full directory</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.map((tool) => (
                <Link
                  key={tool.id}
                  href={tool.path}
                  className="group relative flex min-h-[168px] flex-col justify-between bg-surface p-5 transition-colors hover:bg-surface-subtle/60 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-150 group-hover:scale-x-100"
                  />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                        {tool.index}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                          {tool.categoryLabel}
                        </span>
                        <span className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.05em] text-ink-secondary transition-colors group-hover:border-accent/40 group-hover:bg-accent-soft group-hover:text-accent">
                          {tool.code}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                        {tool.shortName}
                      </h3>
                      <p className="line-clamp-3 text-[13px] leading-5 text-ink-secondary">
                        {tool.summary}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between pt-2 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-muted transition-colors group-hover:text-ink">
                    <span>Open tool</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      strokeWidth={1.75}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Recent Releases & Ecosystem Health */}
        <section className="border-b border-border">
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-6 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-end justify-between gap-2">
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                    <History className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Changelog Feed</span>
                  </p>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink">
                    Recent Releases
                  </h2>
                </div>
                <Link
                  href="/changelog"
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
                >
                  <span>Full changelog</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {recentReleases.map((entry) => (
                  <Link
                    key={`${entry.projectSlug}-${entry.version}`}
                    href={`/projects/${entry.projectSlug}`}
                    className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs text-ink-muted tabular-nums">
                        {entry.date}
                      </span>
                      <MonoBadge tone="accent">v{entry.version}</MonoBadge>
                      <span className="font-display text-sm font-semibold text-ink">
                        {entry.projectName}
                      </span>
                    </div>
                    <span className="truncate text-xs text-ink-secondary sm:max-w-md">
                      {entry.summary}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ok">
                    <Activity className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>ByteSerix Status</span>
                  </span>
                  <MonoBadge tone="ok">Live Monitor</MonoBadge>
                </div>
                <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                  Real-time deployment health &amp; known issues
                </h3>
                <p className="text-[13px] leading-5 text-ink-secondary">
                  Inspect live HTTP reachability, latency, last checked
                  timestamps, and documented service notes for all 8 public apps.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <Link
                  href="/status"
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-accent bg-accent px-3.5 text-xs font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  <span>Open Status Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/roadmap"
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-bg px-3.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
                >
                  <GitBranch className="h-3.5 w-3.5 text-ink-muted" />
                  <span>View Ecosystem Roadmap</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Engineering Principles */}
        <section>
          <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 space-y-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                Architecture Notes
              </p>
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[26px]">
                Engineering Principles
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.index}
                    className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                        {item.index}
                      </span>
                      <Icon
                        className="h-4 w-4 text-ink-muted"
                        strokeWidth={1.75}
                      />
                    </div>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-ink">
                      {item.title}
                    </h3>
                    <p className="text-[13px] leading-6 text-ink-secondary">
                      {item.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
