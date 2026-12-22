"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { MonoBadge } from "@/components/ui/Primitives";
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  getFeaturedProjects,
  searchProjects,
  type ProjectCategory,
  type ProjectRecord,
} from "@/lib/projects/registry";

function FeaturedProjectCard({ project }: { project: ProjectRecord }) {
  return (
    <article className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 min-w-10 items-center justify-center rounded border border-border bg-bg px-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-secondary">
              {project.code}
            </span>
            <MonoBadge tone="accent">v{project.version}</MonoBadge>
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
              {project.categoryLabel}
            </span>
          </div>
          <MonoBadge tone="ok">Live</MonoBadge>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
            <Link
              href={`/projects/${project.slug}`}
              className="hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-sm"
            >
              {project.name}
            </Link>
          </h3>
          <p className="text-[13px] leading-5 text-ink-secondary">
            {project.tagline}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent bg-accent px-3 text-xs font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span>Live Demo</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </a>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-bg px-3 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <Github className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} />
          <span>GitHub</span>
        </a>
        <Link
          href={`/projects/${project.slug}`}
          className="ml-auto inline-flex h-8 items-center gap-1 rounded-md px-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span>Details</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </div>
    </article>
  );
}

export function ProjectsShowcase({
  showFeatured = true,
}: {
  showFeatured?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | "all">("all");
  const [query, setQuery] = useState("");

  const featured = useMemo(() => getFeaturedProjects(), []);

  const filtered = useMemo(() => {
    const searched = searchProjects(query);
    if (selectedCategory === "all") return searched;
    return searched.filter((project) => project.category === selectedCategory);
  }, [query, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const map = new Map<ProjectCategory, number>();
    for (const p of PROJECTS) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    return map;
  }, []);

  return (
    <div className="flex flex-col gap-14">
      {showFeatured ? (
        <section
          aria-labelledby="featured-projects-heading"
          className="space-y-6"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Featured Projects</span>
              </p>
              <h2
                id="featured-projects-heading"
                className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[26px]"
              >
                Flagship Builds
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:text-accent"
            >
              <span>Browse all {PROJECTS.length} projects</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {featured.map((project) => (
              <FeaturedProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      ) : null}

      {/* All Projects with Category Filter & Search */}
      <section aria-labelledby="all-projects-heading" className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
              Projects by ByteSerix · Categorized Directory
            </p>
            <h2
              id="all-projects-heading"
              className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[26px]"
            >
              All Shipped Apps &amp; Tools
            </h2>
          </div>
          <Link
            href="/status"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:text-accent"
          >
            <span>Check live status</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        {/* Category & Search Toolbar */}
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter projects by category"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`h-8 cursor-pointer rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                selectedCategory === "all"
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
              }`}
            >
              All ({PROJECTS.length})
            </button>
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              const count = categoryCounts.get(category.id) ?? 0;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={active}
                  className={`h-8 cursor-pointer rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {category.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter name, tech, version..."
              aria-label="Filter projects"
              className="h-8 w-full rounded-md border border-border bg-bg pl-8 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <p
          aria-live="polite"
          className="sr-only"
        >
          Showing {filtered.length} of {PROJECTS.length} projects
        </p>

        {/* Project Rows */}
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface px-5 py-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
              No projects match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setQuery("");
              }}
              className="mt-3 inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-bg px-3 font-mono text-xs text-ink hover:border-border-strong"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <div className="divide-y divide-border">
              {filtered.map((project) => (
                <article
                  key={project.slug}
                  className="grid grid-cols-1 items-start gap-4 px-4 py-4 transition-colors hover:bg-surface-subtle/40 sm:px-5 lg:grid-cols-12 lg:items-center"
                >
                  <div className="flex items-start gap-3 lg:col-span-4 min-w-0">
                    <span className="mt-0.5 inline-flex h-8 w-11 shrink-0 items-center justify-center rounded border border-border bg-bg font-mono text-[11px] font-medium tracking-[0.05em] text-ink-secondary">
                      {project.code}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="font-display text-[15px] font-semibold text-ink transition-colors hover:text-accent"
                        >
                          {project.name}
                        </Link>
                        <MonoBadge tone="neutral">v{project.version}</MonoBadge>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.05em] text-ink-muted">
                        {project.categoryLabel} · {project.runtime}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 lg:col-span-4 min-w-0">
                    <p className="text-[13px] leading-5 text-ink-secondary">
                      {project.tagline}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[9px] text-ink-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:col-span-4 lg:justify-end">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-accent bg-accent px-2.5 font-mono text-[11px] font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover whitespace-nowrap"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
                    </a>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-bg px-2.5 font-mono text-[11px] font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle whitespace-nowrap"
                    >
                      <Github className="h-3 w-3 text-ink-muted" strokeWidth={1.75} />
                      <span>GitHub</span>
                    </a>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-surface px-2.5 font-mono text-[11px] font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
