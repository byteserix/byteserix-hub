"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MonoBadge } from "@/components/ui/Primitives";
import {
  PROJECTS,
  getAggregatedChangelog,
} from "@/lib/projects/registry";

export function ChangelogExplorer() {
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const allEntries = useMemo(() => getAggregatedChangelog(), []);

  const filtered = useMemo(() => {
    if (projectFilter === "all") return allEntries;
    return allEntries.filter((entry) => entry.projectSlug === projectFilter);
  }, [allEntries, projectFilter]);

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter changelog by project"
      >
        <button
          type="button"
          onClick={() => setProjectFilter("all")}
          aria-pressed={projectFilter === "all"}
          className={`h-8 cursor-pointer rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
            projectFilter === "all"
              ? "border-accent bg-accent text-white"
              : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
          }`}
        >
          All Projects ({allEntries.length})
        </button>
        {PROJECTS.map((project) => {
          const active = projectFilter === project.slug;
          return (
            <button
              key={project.slug}
              type="button"
              onClick={() => setProjectFilter(project.slug)}
              aria-pressed={active}
              className={`h-8 cursor-pointer rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
              }`}
            >
              {project.code}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        Showing {filtered.length} changelog entries
      </p>

      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
        {filtered.map((entry) => (
          <article
            key={`${entry.projectSlug}-${entry.version}-${entry.date}`}
            className="grid grid-cols-1 gap-4 px-5 py-5 md:grid-cols-12"
          >
            <div className="flex flex-wrap items-center gap-2 md:col-span-3 md:flex-col md:items-start">
              <time className="font-mono text-xs font-medium text-ink tabular-nums">
                {entry.date}
              </time>
              <div className="flex flex-wrap items-center gap-1.5">
                <MonoBadge tone={entry.version.startsWith("2.") ? "accent" : "neutral"}>
                  v{entry.version}
                </MonoBadge>
                <span className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary">
                  {entry.projectCode}
                </span>
              </div>
              <Link
                href={`/projects/${entry.projectSlug}`}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-ink-muted hover:text-accent"
              >
                <span>{entry.projectName}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-2 md:col-span-9">
              <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                {entry.summary}
              </h2>
              <ul className="space-y-1.5 text-[13px] leading-5 text-ink-secondary">
                {entry.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-muted"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
