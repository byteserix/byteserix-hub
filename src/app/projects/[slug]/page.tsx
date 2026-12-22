import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  Cpu,
  Github,
  History,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { MonoBadge } from "@/components/ui/Primitives";
import {
  PROJECTS,
  getProjectBySlug,
  getProjectNeighbors,
  type RoadmapPhaseStatus,
} from "@/lib/projects/registry";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: `${project.name} (v${project.version})`,
    description: project.tagline,
    openGraph: {
      title: `${project.name} v${project.version} · ByteSerix`,
      description: project.description,
      url: `/projects/${project.slug}`,
    },
  };
}

function PhaseIcon({ status }: { status: RoadmapPhaseStatus }) {
  if (status === "done") {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-ok" strokeWidth={1.75} />;
  }
  if (status === "in-progress") {
    return <Clock className="h-4 w-4 shrink-0 text-warn" strokeWidth={1.75} />;
  }
  return <Circle className="h-4 w-4 shrink-0 text-info" strokeWidth={1.75} />;
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }
  const neighbors = getProjectNeighbors(project.slug);

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
        <Link href="/" className="hover:text-ink">
          Hub
        </Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-ink">
          Projects
        </Link>
        <span>/</span>
        <span className="text-ink">{project.name}</span>
      </nav>

      {/* Hero Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 items-center justify-center rounded border border-border bg-surface px-2 font-mono text-[11px] font-semibold tracking-[0.06em] text-ink-secondary">
              {project.code}
            </span>
            <MonoBadge tone="accent">v{project.version}</MonoBadge>
            <MonoBadge tone="ok">Live</MonoBadge>
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
              {project.categoryLabel} · {project.runtime}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl lg:text-5xl">
              {project.name}
            </h1>
            <p className="text-sm leading-6 text-ink-secondary sm:text-base">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-secondary"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-stretch lg:min-w-[200px]">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            <span>Open Live Demo</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            <Github className="h-4 w-4 text-ink-muted" strokeWidth={1.75} />
            <span>GitHub Source</span>
          </a>
          <Link
            href="/status"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-bg px-3 font-mono text-[11px] text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
          >
            <Activity className="h-3.5 w-3.5 text-ok" strokeWidth={1.75} />
            <span>Check Status</span>
          </Link>
        </div>
      </header>

      {/* Highlights */}
      <section aria-labelledby="highlights-heading" className="space-y-4">
        <h2
          id="highlights-heading"
          className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
        >
          Key Capabilities
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {project.highlights.map((item) => (
            <div
              key={item}
              className="flex items-start gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-ink"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Architecture & Tech Stack */}
      <section
        aria-labelledby="architecture-heading"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="space-y-4 rounded-lg border border-border bg-surface p-5 lg:col-span-8">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Layers className="h-4 w-4 text-accent" strokeWidth={1.75} />
            <h2
              id="architecture-heading"
              className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink"
            >
              Technical Architecture
            </h2>
          </div>

          <p className="text-sm leading-6 text-ink-secondary">
            {project.architecture.summary}
          </p>

          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/60">
                  <th className="px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Layer
                  </th>
                  <th className="px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Technology
                  </th>
                  <th className="px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Responsibility
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {project.architecture.layers.map((layer) => (
                  <tr key={layer.name}>
                    <td className="px-3.5 py-2.5 text-xs font-medium text-ink whitespace-nowrap">
                      {layer.name}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[11px] text-accent whitespace-nowrap">
                      {layer.tech}
                    </td>
                    <td className="px-3.5 py-2.5 text-xs leading-5 text-ink-secondary">
                      {layer.role}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Cpu className="h-4 w-4 text-accent" strokeWidth={1.75} />
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink">
              Engineering Guarantees
            </h3>
          </div>
          <ul className="space-y-2.5 text-[13px] leading-5 text-ink-secondary">
            {project.architecture.guarantees.map((guarantee) => (
              <li key={guarantee} className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ok" strokeWidth={1.75} />
                <span>{guarantee}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto space-y-2 border-t border-border pt-4 font-mono text-[11px] text-ink-muted">
            <div className="flex justify-between gap-2">
              <span>Latest Release</span>
              <span className="text-ink">v{project.version} ({project.releasedAt})</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>License</span>
              <span className="text-ink">{project.license}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Monitored Paths</span>
              <span className="text-ink">{project.healthPaths.join(", ")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Changelog & Roadmap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Changelog */}
        <section aria-labelledby="changelog-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="changelog-heading"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
            >
              <History className="h-3.5 w-3.5" />
              <span>Changelog</span>
            </h2>
            <Link
              href="/changelog"
              className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
            >
              All releases →
            </Link>
          </div>
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {project.changelog.map((entry) => (
              <article key={entry.version} className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MonoBadge tone={entry.version.startsWith("2.") ? "accent" : "neutral"}>
                      v{entry.version}
                    </MonoBadge>
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                      {entry.date}
                    </span>
                  </div>
                </div>
                <h3 className="text-sm font-semibold text-ink">{entry.summary}</h3>
                <ul className="space-y-1 text-xs leading-5 text-ink-secondary">
                  {entry.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-muted"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Roadmap */}
        <section aria-labelledby="roadmap-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="roadmap-heading"
              className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
            >
              Roadmap
            </h2>
            <Link
              href="/roadmap"
              className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
            >
              Ecosystem roadmap →
            </Link>
          </div>
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {project.roadmap.map((phase) => (
              <article key={phase.phase} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PhaseIcon status={phase.status} />
                    <h3 className="text-sm font-semibold text-ink">{phase.phase}</h3>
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
                <p className="text-xs leading-5 text-ink-secondary">{phase.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {phase.items.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Known Issues */}
      <section aria-labelledby="issues-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="issues-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Known Issues &amp; Status Notes
          </h2>
          <Link
            href="/status"
            className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary hover:text-accent"
          >
            ByteSerix Status →
          </Link>
        </div>

        {project.knownIssues.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-4 py-3.5 text-xs text-ink-secondary">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-ok" strokeWidth={1.75} />
            <span>No active known issues reported for {project.name}.</span>
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {project.knownIssues.map((issue) => (
              <article key={issue.id} className="space-y-1.5 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-warn" />
                  <span className="text-sm font-medium text-ink">{issue.title}</span>
                  <MonoBadge tone={issue.severity === "high" ? "err" : issue.severity === "medium" ? "warn" : "neutral"}>
                    {issue.severity}
                  </MonoBadge>
                  <MonoBadge tone={issue.status === "resolved" ? "ok" : "info"}>
                    {issue.status}
                  </MonoBadge>
                </div>
                <p className="text-xs leading-5 text-ink-secondary">{issue.detail}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Prev / Next Navigation */}
      {neighbors ? (
        <nav
          aria-label="Adjacent projects"
          className="grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2"
        >
          <Link
            href={`/projects/${neighbors.prev.slug}`}
            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" />
            <div className="min-w-0 text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                Previous Project
              </p>
              <p className="truncate font-display text-sm font-semibold text-ink">
                {neighbors.prev.name}
              </p>
            </div>
          </Link>
          <Link
            href={`/projects/${neighbors.next.slug}`}
            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                Next Project
              </p>
              <p className="truncate font-display text-sm font-semibold text-ink">
                {neighbors.next.name}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
          </Link>
        </nav>
      ) : null}
    </main>
  );
}
