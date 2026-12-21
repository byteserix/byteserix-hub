import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  GitBranch,
  Keyboard,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { ByteSerixMark } from "@/components/brand/ByteSerixMark";
import { MonoBadge } from "@/components/ui/Primitives";
import { TOOL_COUNT_LABEL, TOOLS } from "@/lib/tools/registry";

const STUDIO_CATALOG = [
  {
    id: "devtoolbox",
    name: "DevToolbox v1",
    code: "DTB",
    status: "Live" as const,
    tone: "ok" as const,
    description:
      "Eight browser-local engineering utilities for formatting, inspecting tokens, testing regex, scheduling cron, encoding, generating IDs, diffing, and converting timestamps.",
    meta: "v1.0 · Web / Client-side",
    href: "/tools",
    cta: "Launch",
  },
  {
    id: "byteserix-dev",
    name: "byteserix-dev",
    code: "DOT",
    status: "Private" as const,
    tone: "neutral" as const,
    description:
      "Reproducible shell, prompt, editor, and toolchain provisioning scripts tailored for local Fedora development on WSL2.",
    meta: "Internal Fedora WSL Dotfiles · Private",
    href: null,
    cta: null,
  },
  {
    id: "obsidian-roadmap",
    name: "ByteSerix Roadmap (roadpress)",
    code: "ORP",
    status: "Live" as const,
    tone: "ok" as const,
    description:
      "Compile Obsidian Markdown roadmaps and changelogs into standalone HTML, roadpress/v1 JSON, RSS 2.0 XML, and Release Markdown via CLI or local studio.",
    meta: "v1.0 · CLI + Browser Studio",
    href: "https://byteserix-roadmap.vercel.app",
    cta: "Open Live",
  },
  {
    id: "wsl-env-manager",
    name: "ByteSerix Env (serixenv)",
    code: "WEM",
    status: "Live" as const,
    tone: "ok" as const,
    description:
      "Zero-dependency Go CLI/TUI for auditing WSL2/Fedora runtimes, /proc listening ports, .env drift, and manifests—with a local snapshot diff inspector.",
    meta: "v1.0 · Zero-Dep Go CLI/TUI + Web Inspector",
    href: "https://byteserix-env.vercel.app",
    cta: "Open Live",
  },
  {
    id: "git-native-api",
    name: "ByteSerix API (serixapi)",
    code: "GAP",
    status: "Live" as const,
    tone: "ok" as const,
    description:
      "Plain-text .http collections, declarative assertions, HMAC webhook catcher, and mock server in zero-dep Go—with a browser-local workbench.",
    meta: "v1.0 · Zero-Dep Go CLI + Web Workbench",
    href: "https://byteserix-api.vercel.app",
    cta: "Open Live",
  },
  {
    id: "byteserix-focus",
    name: "ByteSerix Focus (serixfocus)",
    code: "FOC",
    status: "Live" as const,
    tone: "ok" as const,
    description:
      "Keyboard-first focus chronometer, 28-day activity matrix, micro-task queue, and EN/TR Obsidian Daily Note exporter with focuslog CLI.",
    meta: "v1.0 · Local Chronometer + Obsidian Log",
    href: "https://byteserix-focus.vercel.app",
    cta: "Open Live",
  },
];

const PRINCIPLES = [
  {
    index: "P1",
    icon: ShieldCheck,
    title: "0 KB Leaves Your Browser",
    body: "JWTs, secrets, production payloads, and diff snippets stay in local memory. Processing runs entirely through Web APIs and deterministic client modules.",
  },
  {
    index: "P2",
    icon: Keyboard,
    title: "Keyboard-First Density",
    body: "Jump between tools with Ctrl K, inspect structured monospace tables with tabular numerals, and keep controls crisp and scannable without clutter.",
  },
  {
    index: "P3",
    icon: Code2,
    title: "Open & Forkable",
    body: "Published under the MIT license with clean TypeScript modules, zero proprietary telemetry, and pure engines verified by Vitest unit suites.",
  },
];

export default function HubPage() {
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

          <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <MonoBadge tone="accent">v1.0 Live</MonoBadge>
              <span>·</span>
              <span className="tabular-nums">DEVTOOLBOX {TOOL_COUNT_LABEL}/{TOOL_COUNT_LABEL}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-ink-secondary">
                <ShieldCheck className="h-3.5 w-3.5 text-ok" strokeWidth={2} />
                LOCAL · 0 KB SENT
              </span>
            </div>

            <div className="max-w-3xl space-y-5">
              <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[58px]">
                Precision local-first tools for daily engineering.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-ink-secondary sm:text-[17px]">
                ByteSerix is an independent open-source software workshop
                building crisp, distraction-free utilities. Start immediately in
                DevToolbox—every parser, inspector, and generator executes
                inside your browser with zero network egress.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/tools"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <span>Open DevToolbox</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/roadmap"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <GitBranch className="h-4 w-4 text-ink-muted" strokeWidth={1.75} />
                <span>View Roadmap</span>
              </Link>
            </div>

            {/* Specification Readout Strip */}
            <dl className="grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
              <div className="bg-surface px-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
                  Modules
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">
                  {TOOL_COUNT_LABEL} Tools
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
                  Shortcut
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink">
                  Ctrl + K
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
                  className="group relative flex min-h-[172px] flex-col justify-between bg-surface p-5 transition-colors hover:bg-surface-subtle/60 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  {/* Hover top accent bar */}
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

        {/* Studio Catalog */}
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                  ByteSerix Studio Catalog
                </p>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[26px]">
                  Active &amp; Planned Projects
                </h2>
              </div>
              <Link
                href="/roadmap"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-ink-secondary transition-colors hover:text-accent"
              >
                <span>See release phases</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="overflow-hidden rounded-lg border border-border bg-surface">
              <div className="divide-y divide-border">
                {STUDIO_CATALOG.map((project) => (
                  <div
                    key={project.id}
                    className="grid grid-cols-1 items-start gap-4 px-5 py-4 transition-colors hover:bg-surface-subtle/40 md:grid-cols-12 md:items-center"
                  >
                    <div className="flex items-center gap-3 md:col-span-4">
                      <span className="inline-flex h-8 w-11 shrink-0 items-center justify-center rounded border border-border bg-bg font-mono text-[11px] font-medium tracking-[0.05em] text-ink-secondary">
                        {project.code}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-display text-[15px] font-semibold text-ink">
                            {project.name}
                          </span>
                          {project.status === "Private" ? (
                            <Lock
                              className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                              strokeWidth={1.75}
                            />
                          ) : null}
                        </div>
                        <p className="font-mono text-[11px] text-ink-muted">
                          {project.meta}
                        </p>
                      </div>
                    </div>

                    <p className="text-[13px] leading-5 text-ink-secondary md:col-span-5">
                      {project.description}
                    </p>

                    <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
                      <MonoBadge tone={project.tone}>{project.status}</MonoBadge>
                      {project.href ? (
                        project.href.startsWith("http") ? (
                          <a
                            href={project.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink transition-colors hover:border-border-strong hover:text-accent"
                          >
                            <span>{project.cta}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </a>
                        ) : (
                          <Link
                            href={project.href}
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink transition-colors hover:border-border-strong hover:text-accent"
                          >
                            <span>{project.cta}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Link>
                        )
                      ) : (
                        <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-muted">
                          {project.status === "Private" ? "Internal" : "Queued"}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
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

      {/* Footer */}
      <footer className="border-t border-border bg-surface-subtle/40">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 text-ink-secondary">
            <ByteSerixMark size={18} className="text-ink" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
              ByteSerix
            </span>
            <span className="text-border-strong">/</span>
            <span className="font-mono text-[11px] text-ink-muted">
              Precision local-first engineering tools
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
            <Link href="/tools" className="transition-colors hover:text-ink">
              Tools
            </Link>
            <Link href="/roadmap" className="transition-colors hover:text-ink">
              Roadmap
            </Link>
            <a
              href="https://github.com/byteserix/byteserix-hub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-ink"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
