"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Search, Sun } from "lucide-react";
import { ByteSerixMark } from "@/components/brand/ByteSerixMark";
import { useTheme } from "@/components/providers/ThemeProvider";

export const OPEN_PALETTE_EVENT = "byteserix:open-palette";

const NAV_ITEMS = [
  { href: "/", label: "Hub", match: (path: string) => path === "/" },
  {
    href: "/projects",
    label: "Projects",
    match: (path: string) => path === "/projects" || path.startsWith("/projects/"),
  },
  {
    href: "/tools",
    label: "Tools",
    match: (path: string) => path === "/tools" || path.startsWith("/tools/"),
  },
  {
    href: "/roadmap",
    label: "Roadmap",
    match: (path: string) =>
      path === "/roadmap" ||
      path.startsWith("/roadmap/") ||
      path === "/changelog" ||
      path.startsWith("/changelog/"),
  },
  {
    href: "/status",
    label: "Status",
    match: (path: string) => path === "/status" || path.startsWith("/status/"),
  },
];

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function Topbar() {
  const pathname = usePathname() ?? "/";
  const { theme, toggleTheme, mounted } = useTheme();

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent(OPEN_PALETTE_EVENT));
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-bg">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Desktop Nav */}
        <div className="flex min-w-0 items-center gap-5 sm:gap-7">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
          >
            <ByteSerixMark size={20} className="shrink-0 text-ink" />
            <span className="font-mono text-xs font-semibold tracking-[0.14em] uppercase">
              ByteSerix
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden h-14 items-center gap-1 md:flex lg:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full items-center px-2.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "text-ink"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  <span>{item.label}</span>
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-1.5 bottom-0 h-[2px] bg-accent"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Palette trigger, Theme toggle, GitHub */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openPalette}
            aria-label="Open global search (Ctrl K)"
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Search className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-ink-muted md:inline-block">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
                : "Toggle theme"
            }
            title={
              mounted
                ? theme === "dark"
                  ? "Light theme (Drafting Paper)"
                  : "Dark theme (Carbon Bench)"
                : "Toggle theme"
            }
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-ink-secondary transition-colors hover:border-border-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <a
            href="https://github.com/byteserix/byteserix-hub"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ByteSerix Hub on GitHub"
            title="GitHub repository"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-ink-secondary transition-colors hover:border-border-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Mobile Secondary Navigation Strip */}
      <nav
        aria-label="Primary mobile"
        className="flex items-center gap-1 overflow-x-auto border-t border-border bg-surface-subtle/40 px-3 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-md border px-2.5 text-xs font-medium transition-colors ${
                active
                  ? "border-border-strong bg-surface text-ink"
                  : "border-transparent text-ink-secondary hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
