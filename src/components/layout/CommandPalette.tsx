"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  Compass,
  CornerDownLeft,
  Moon,
  Search,
  Star,
  Sun,
  Wrench,
} from "lucide-react";
import { PROJECTS } from "@/lib/projects/registry";
import { TOOLS } from "@/lib/tools/registry";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { OPEN_PALETTE_EVENT } from "@/components/layout/Topbar";

interface PaletteItem {
  id: string;
  group: "Projects" | "Tools" | "Pages" | "Actions";
  label: string;
  subtitle: string;
  badge?: string;
  index?: string;
  searchText: string;
  pinned?: boolean;
  onSelect: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { isFavorite, hydrated } = useFavorites();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router],
  );

  // Global keyboard shortcuts (Ctrl/Cmd + K, or `/` outside editable inputs)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setActiveIndex(0);
            return false;
          }
          return true;
        });
        return;
      }

      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        event.key === "/"
      ) {
        const target = event.target;
        const isEditable =
          target instanceof HTMLElement &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable);
        if (!isEditable && !open) {
          event.preventDefault();
          setOpen(true);
          setActiveIndex(0);
        }
      }
    };

    const onOpenEvent = () => {
      setOpen(true);
      setActiveIndex(0);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpenEvent);
    };
  }, [open]);

  // Lock scroll & focus input when open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const projectItems: PaletteItem[] = PROJECTS.map((project) => ({
      id: `project:${project.slug}`,
      group: "Projects",
      label: project.name,
      subtitle: `${project.categoryLabel} · v${project.version} · ${project.tagline}`,
      badge: project.code,
      searchText: [
        project.slug,
        project.code,
        project.name,
        project.categoryLabel,
        project.version,
        `v${project.version}`,
        project.tagline,
        project.description,
        project.runtime,
        ...project.techStack,
      ]
        .join(" ")
        .toLowerCase(),
      onSelect: () => navigate(`/projects/${project.slug}`),
    }));

    const toolItems: PaletteItem[] = TOOLS.map((tool) => {
      const pinned = hydrated && isFavorite(tool.id);
      return {
        id: `tool:${tool.id}`,
        group: "Tools",
        label: tool.name,
        subtitle: tool.summary,
        badge: tool.code,
        index: tool.index,
        pinned,
        searchText: [
          tool.index,
          tool.code,
          tool.name,
          tool.shortName,
          tool.categoryLabel,
          tool.summary,
          ...tool.keywords,
        ]
          .join(" ")
          .toLowerCase(),
        onSelect: () => navigate(tool.path),
      };
    });

    const pageItems: PaletteItem[] = [
      {
        id: "page:hub",
        group: "Pages",
        label: "ByteSerix Hub",
        subtitle: "Studio overview, tool matrix, and engineering principles.",
        badge: "HUB",
        searchText: "home hub byteserix overview index start",
        onSelect: () => navigate("/"),
      },
      {
        id: "page:projects",
        group: "Pages",
        label: "Projects Directory",
        subtitle: "Featured projects, categories, tech stacks, and version badges.",
        badge: "PRJ",
        searchText: "projects catalog directory featured categories apps",
        onSelect: () => navigate("/projects"),
      },
      {
        id: "page:tools",
        group: "Pages",
        label: "All Tools Directory",
        subtitle: "Browse, search, and filter all 8 local-first workbench tools.",
        badge: "DIR",
        searchText: "all tools directory list filter categories",
        onSelect: () => navigate("/tools"),
      },
      {
        id: "page:roadmap",
        group: "Pages",
        label: "Roadmap",
        subtitle: "Ecosystem release phases and upcoming milestones across all projects.",
        badge: "MAP",
        searchText: "roadmap releases phases future milestones",
        onSelect: () => navigate("/roadmap"),
      },
      {
        id: "page:changelog",
        group: "Pages",
        label: "Changelog",
        subtitle: "Chronological version release log across all 8 ByteSerix projects.",
        badge: "LOG",
        searchText: "changelog versions releases history updates",
        onSelect: () => navigate("/changelog"),
      },
      {
        id: "page:status",
        group: "Pages",
        label: "ByteSerix Status",
        subtitle: "Live reachability checks, latency, last checked, and known issues.",
        badge: "STS",
        searchText: "status health uptime latency monitoring down operational issues",
        onSelect: () => navigate("/status"),
      },
    ];

    const actionItems: PaletteItem[] = [
      {
        id: "action:status",
        group: "Actions",
        label: "Run Live Health Check",
        subtitle: "Open ByteSerix Status and probe all 8 demo deployments.",
        badge: "CHK",
        searchText: "health check ping status probe deployments live",
        onSelect: () => navigate("/status"),
      },
      {
        id: "action:theme",
        group: "Actions",
        label:
          theme === "dark"
            ? "Switch to Light Theme (Drafting Paper)"
            : "Switch to Dark Theme (Carbon Bench)",
        subtitle: "Toggle interface polarity and persist preference locally.",
        badge: theme === "dark" ? "LGT" : "DRK",
        searchText: "theme dark light mode toggle appearance drafting paper carbon bench",
        onSelect: () => {
          toggleTheme();
          close();
        },
      },
      {
        id: "action:github",
        group: "Actions",
        label: "Open GitHub Repository",
        subtitle: "github.com/byteserix/byteserix-hub",
        badge: "EXT",
        searchText: "github repo source code open mit fork",
        onSelect: () => {
          close();
          window.open(
            "https://github.com/byteserix/byteserix-hub",
            "_blank",
            "noopener,noreferrer",
          );
        },
      },
    ];

    return [...projectItems, ...toolItems, ...pageItems, ...actionItems];
  }, [close, hydrated, isFavorite, navigate, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    if (tokens.length === 0) {
      return items;
    }

    return items.filter((item) =>
      tokens.every(
        (token) =>
          item.searchText.includes(token) ||
          item.label.toLowerCase().includes(token),
      ),
    );
  }, [items, query]);

  const clampedIndex =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-palette-index="${clampedIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex, open]);

  const handleModalKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % filtered.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length === 0) return;
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      return;
    }
    if (event.key === "Enter") {
      const target = filtered[clampedIndex];
      if (target) {
        event.preventDefault();
        target.onSelect();
      }
    }
  };

  if (!open) return null;

  const grouped: Array<{ group: PaletteItem["group"]; entries: Array<{ item: PaletteItem; flatIndex: number }> }> = [];
  filtered.forEach((item, flatIndex) => {
    const existing = grouped.find((g) => g.group === item.group);
    if (existing) {
      existing.entries.push({ item, flatIndex });
    } else {
      grouped.push({ group: item.group, entries: [{ item, flatIndex }] });
    }
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onKeyDown={handleModalKeyDown}
    >
      {/* Solid dark scrim (no blur/glassmorphism) */}
      <div
        className="fixed inset-0 bg-black/45"
        onClick={close}
        aria-hidden="true"
      />

      {/* Palette panel */}
      <div className="relative z-10 flex w-full max-w-xl flex-col overflow-hidden rounded-lg border border-border-strong bg-surface shadow-xl">
        {/* Search Input */}
        <div className="flex h-12 items-center gap-3 border-b border-border px-3.5">
          <Search
            className="h-4 w-4 shrink-0 text-ink-muted"
            strokeWidth={1.75}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search projects, tools, tech stack, or pages... (Ctrl K / /)"
            aria-label="Global search across projects, tools, pages, and actions"
            aria-controls="command-palette-listbox"
            aria-activedescendant={
              filtered[clampedIndex]
                ? `palette-opt-${clampedIndex}`
                : undefined
            }
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <kbd className="shrink-0 rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-ink-muted">
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div
          id="command-palette-listbox"
          ref={listRef}
          className="max-h-[58vh] overflow-y-auto p-2"
          role="listbox"
        >
          {grouped.length === 0 ? (
            <div className="px-3 py-10 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
                No matching entries
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Try searching for a tool code like JSON, JWT, RGX, or CRN.
              </p>
            </div>
          ) : (
            grouped.map(({ group, entries }) => (
              <div key={group} className="mb-2 last:mb-0">
                <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  {group}
                </div>
                <div className="space-y-0.5">
                  {entries.map(({ item, flatIndex }) => {
                    const active = flatIndex === clampedIndex;
                    return (
                      <button
                        id={`palette-opt-${flatIndex}`}
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-palette-index={flatIndex}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={item.onSelect}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors ${
                          active
                            ? "bg-surface-subtle text-ink"
                            : "text-ink-secondary hover:bg-surface-subtle/60"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-border bg-bg font-mono text-[10px] font-medium text-ink-muted tabular-nums">
                            {item.index ? (
                              item.index
                            ) : item.group === "Projects" ? (
                              <Boxes className="h-3.5 w-3.5" strokeWidth={1.75} />
                            ) : item.group === "Pages" ? (
                              <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
                            ) : item.id === "action:status" ? (
                              <Activity className="h-3.5 w-3.5" strokeWidth={1.75} />
                            ) : item.id === "action:theme" ? (
                              theme === "dark" ? (
                                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                              ) : (
                                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                              )
                            ) : (
                              <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
                            )}
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-[13px] font-medium text-ink">
                                {item.label}
                              </span>
                              {item.pinned ? (
                                <Star
                                  className="h-3 w-3 shrink-0 text-accent"
                                  strokeWidth={2}
                                  fill="currentColor"
                                />
                              ) : null}
                            </div>
                            <p className="truncate text-[11px] text-ink-muted">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {item.badge ? (
                            <span className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.05em] text-ink-secondary">
                              {item.badge}
                            </span>
                          ) : null}
                          {item.id === "action:github" ? (
                            <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
                          ) : active ? (
                            <CornerDownLeft className="h-3.5 w-3.5 text-accent" />
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-border bg-surface-subtle/60 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <span className="tabular-nums">{filtered.length} Results</span>
        </div>
      </div>
    </div>
  );
}
