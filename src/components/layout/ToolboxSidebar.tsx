"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import {
  TOOL_COUNT_LABEL,
  TOOLS,
  type ToolDefinition,
} from "@/lib/tools/registry";
import { useFavorites } from "@/components/providers/FavoritesProvider";

const SIDEBAR_STORAGE_KEY = "byteserix:sidebar-collapsed";

function SidebarToolLink({
  tool,
  active,
  collapsed,
  pinned,
  onNavigate,
}: {
  tool: ToolDefinition;
  active: boolean;
  collapsed: boolean;
  pinned?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={tool.path}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? `${tool.index} ${tool.code} — ${tool.shortName}` : undefined}
      className={`group relative flex items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
        collapsed ? "h-9 justify-center px-1" : "gap-2.5 px-2.5 py-2"
      } ${
        active
          ? "bg-surface text-ink"
          : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
      }`}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-accent"
        />
      ) : null}

      {collapsed ? (
        <span
          className={`font-mono text-[10px] font-semibold tracking-[0.04em] ${
            active ? "text-accent" : "text-ink-secondary group-hover:text-ink"
          }`}
        >
          {tool.code}
        </span>
      ) : (
        <>
          <span
            className={`w-5 shrink-0 font-mono text-[11px] tabular-nums ${
              active ? "text-accent" : "text-ink-muted"
            }`}
          >
            {tool.index}
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
            {tool.shortName}
          </span>
          {pinned ? (
            <Star
              className="h-3 w-3 shrink-0 text-accent"
              strokeWidth={1.75}
              fill="currentColor"
            />
          ) : null}
          <span
            className={`shrink-0 rounded border px-1 py-0.5 font-mono text-[9px] font-medium leading-none tracking-[0.04em] ${
              active
                ? "border-accent/35 bg-accent-soft text-accent"
                : "border-border bg-bg text-ink-muted"
            }`}
          >
            {tool.code}
          </span>
        </>
      )}
    </Link>
  );
}

export function ToolboxSidebar() {
  const pathname = usePathname() ?? "/tools";
  const { favorites, hydrated } = useFavorites();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1");
    } catch {
      // Ignore storage errors.
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  const pinnedTools = hydrated
    ? favorites
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is ToolDefinition => Boolean(t))
    : [];

  const activeTool = TOOLS.find(
    (t) => pathname === t.path || pathname.startsWith(`${t.path}/`),
  );

  const renderNavContent = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Directory link + collapse control */}
      <div
        className={`flex items-center border-b border-border px-2.5 py-2.5 ${
          isCollapsed ? "flex-col gap-2" : "justify-between gap-2"
        }`}
      >
        <Link
          href="/tools"
          onClick={onNavigate}
          aria-current={pathname === "/tools" ? "page" : undefined}
          title={isCollapsed ? "All Tools" : undefined}
          className={`flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
            pathname === "/tools"
              ? "bg-surface text-ink border border-border"
              : "text-ink-secondary hover:bg-surface-subtle hover:text-ink border border-transparent"
          } ${isCollapsed ? "justify-center px-1.5" : "flex-1"}`}
        >
          <LayoutGrid className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          {!isCollapsed ? (
            <span className="truncate font-mono text-[11px] uppercase tracking-[0.06em]">
              All Tools · {TOOL_COUNT_LABEL}
            </span>
          ) : null}
        </Link>

        {!onNavigate ? (
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-ink-muted transition-colors hover:border-border hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <PanelLeftClose className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        ) : null}
      </div>

      {/* Tool groups */}
      <nav
        aria-label="Workbench tools"
        className="flex-1 overflow-y-auto px-2 py-3"
      >
        {pinnedTools.length > 0 ? (
          <div className="mb-4">
            {!isCollapsed ? (
              <div className="mb-1.5 flex items-center gap-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                <Star className="h-2.5 w-2.5 text-accent" fill="currentColor" />
                <span>Pinned</span>
              </div>
            ) : (
              <div className="mx-auto mb-1.5 h-px w-6 bg-border" />
            )}
            <div className="space-y-0.5">
              {pinnedTools.map((tool) => (
                <SidebarToolLink
                  key={`pin-${tool.id}`}
                  tool={tool}
                  active={pathname === tool.path}
                  collapsed={isCollapsed}
                  pinned
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div>
          {!isCollapsed ? (
            <div className="mb-1.5 flex items-center justify-between px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              <span>Index</span>
              <span className="tabular-nums">01–{TOOL_COUNT_LABEL}</span>
            </div>
          ) : null}
          <div className="space-y-0.5">
            {TOOLS.map((tool) => (
              <SidebarToolLink
                key={tool.id}
                tool={tool}
                active={pathname === tool.path}
                collapsed={isCollapsed}
                pinned={hydrated && favorites.includes(tool.id)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </nav>

      {/* Footer status */}
      <div className="border-t border-border px-3 py-2.5">
        {isCollapsed ? (
          <div
            className="flex justify-center"
            title="Local execution · 0 KB sent"
          >
            <ShieldCheck className="h-4 w-4 text-ok" strokeWidth={1.75} />
          </div>
        ) : (
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-ok" strokeWidth={2} />
            <span>LOCAL · 0 KB SENT</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sub-bar */}
      <div className="flex h-11 w-full items-center justify-between border-b border-border bg-surface-subtle/50 px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-label="Open tools navigation"
          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink"
        >
          <Menu className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Tools</span>
        </button>

        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-secondary">
          {activeTool ? (
            <>
              <span className="tabular-nums text-ink-muted">{activeTool.index}</span>
              <span className="rounded border border-accent/35 bg-accent-soft px-1 py-0.5 text-[10px] text-accent">
                {activeTool.code}
              </span>
              <span className="truncate font-sans text-xs font-medium normal-case tracking-normal text-ink">
                {activeTool.shortName}
              </span>
            </>
          ) : (
            <span>Directory · {TOOL_COUNT_LABEL}</span>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Tools navigation"
        >
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border-strong bg-bg">
            <div className="flex h-12 items-center justify-between border-b border-border px-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                DevToolbox
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close tools navigation"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-ink-secondary hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              {renderNavContent(false, () => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      ) : null}

      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-border bg-bg transition-[width] duration-150 lg:sticky lg:top-14 lg:flex lg:h-[calc(100vh-3.5rem)] lg:flex-col ${
          collapsed ? "lg:w-14" : "lg:w-60"
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>
    </>
  );
}
