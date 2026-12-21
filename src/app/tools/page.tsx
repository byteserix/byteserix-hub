"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, ShieldCheck, Star, X } from "lucide-react";
import {
  TOOL_CATEGORIES,
  TOOL_COUNT_LABEL,
  TOOLS,
  type ToolCategory,
  type ToolDefinition,
} from "@/lib/tools/registry";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { MonoBadge } from "@/components/ui/Primitives";

function ToolDirectoryCard({
  tool,
  pinned,
  onTogglePin,
}: {
  tool: ToolDefinition;
  pinned: boolean;
  onTogglePin: (id: string) => void;
}) {
  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-border-strong">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-150 group-hover:scale-x-100"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
              {tool.index}
            </span>
            <MonoBadge tone="accent">{tool.code}</MonoBadge>
            <MonoBadge tone="neutral">{tool.categoryLabel}</MonoBadge>
          </div>

          <button
            type="button"
            onClick={() => onTogglePin(tool.id)}
            aria-pressed={pinned}
            aria-label={pinned ? `Unpin ${tool.shortName}` : `Pin ${tool.shortName}`}
            title={pinned ? "Unpin tool" : "Pin tool"}
            className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              pinned
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-transparent text-ink-muted hover:border-border hover:bg-surface-subtle hover:text-ink"
            }`}
          >
            <Star
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={pinned ? "currentColor" : "none"}
            />
          </button>
        </div>

        <Link
          href={tool.path}
          className="mt-4 flex flex-1 flex-col justify-between focus-visible:outline-none"
        >
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
              {tool.name}
            </h3>
            <p className="text-[13px] leading-5 text-ink-secondary">
              {tool.summary}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-3">
            <div className="flex flex-wrap gap-1">
              {tool.keywords.slice(0, 3).map((keyword) => (
                <span
                  key={keyword}
                  className="font-mono text-[10px] uppercase tracking-[0.04em] text-ink-muted"
                >
                  #{keyword}
                </span>
              ))}
            </div>

            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-secondary transition-colors group-hover:text-accent">
              <span>Open</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>
        </Link>
      </div>
    </article>
  );
}

export default function ToolsDirectoryPage() {
  const { favorites, isFavorite, toggleFavorite, hydrated } = useFavorites();
  const [category, setCategory] = useState<ToolCategory | "all">("all");
  const [query, setQuery] = useState("");

  const filteredTools = useMemo(() => {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return TOOLS.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (tokens.length === 0) return true;
      const haystack = [
        tool.index,
        tool.code,
        tool.name,
        tool.shortName,
        tool.categoryLabel,
        tool.summary,
        ...tool.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [category, query]);

  const pinnedTools = useMemo(() => {
    if (!hydrated) return [];
    const favoriteSet = new Set(favorites);
    return filteredTools.filter((tool) => favoriteSet.has(tool.id));
  }, [favorites, filteredTools, hydrated]);

  const hasFilters = category !== "all" || query.trim().length > 0;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
            <span className="tabular-nums">TOOLS 01–{TOOL_COUNT_LABEL}</span>
            <span>·</span>
            <span>DevToolbox v1.0</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded border border-border bg-surface px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
            <ShieldCheck className="h-3 w-3 text-ok" strokeWidth={2} />
            <span>LOCAL · 0 KB SENT</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[30px]">
            All Workbench Tools
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-ink-secondary">
            Filter by category, search by keyword or 3-letter tool code, and pin
            your most frequent utilities to the top of the sidebar.
          </p>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div
          role="group"
          aria-label="Filter tools by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {TOOL_CATEGORIES.map((item) => {
            const active = category === item.id;
            const count =
              item.id === "all"
                ? TOOLS.length
                : TOOLS.filter((t) => t.category === item.id).length;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.id)}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  active
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 md:w-72">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setQuery("");
                }
              }}
              placeholder="Filter by name, code, keyword..."
              aria-label="Filter tools"
              className="h-8 w-full rounded-md border border-border bg-surface pl-8 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-border-strong focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            ) : null}
          </div>

          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted tabular-nums">
            {String(filteredTools.length).padStart(2, "0")}/{TOOL_COUNT_LABEL}
          </span>
        </div>
      </div>

      {/* Pinned Favorites Section */}
      {pinnedTools.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            <Star className="h-3 w-3 text-accent" fill="currentColor" />
            <span>Pinned Favorites</span>
            <span className="tabular-nums">({pinnedTools.length})</span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pinnedTools.map((tool) => (
              <ToolDirectoryCard
                key={`pinned-${tool.id}`}
                tool={tool}
                pinned
                onTogglePin={toggleFavorite}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Full / Filtered Grid */}
      <section className="space-y-3">
        {pinnedTools.length > 0 ? (
          <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            <span>All Matching Modules</span>
            <span className="tabular-nums">{filteredTools.length}</span>
          </div>
        ) : null}

        {filteredTools.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-14 text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
              No matching tools
            </p>
            <p className="mt-1.5 text-sm text-ink-secondary">
              No utilities matched your current filter criteria.
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setQuery("");
                }}
                className="mt-4 inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-surface-subtle px-3 text-xs font-medium text-ink transition-colors hover:border-border-strong"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolDirectoryCard
                key={tool.id}
                tool={tool}
                pinned={hydrated && isFavorite(tool.id)}
                onTogglePin={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
