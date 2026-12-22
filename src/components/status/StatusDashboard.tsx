"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Github,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { MonoBadge } from "@/components/ui/Primitives";
import type { ProjectKnownIssue } from "@/lib/projects/registry";
import type { ServiceState, StatusReport } from "@/lib/projects/status";

export interface KnownIssueWithProject extends ProjectKnownIssue {
  projectSlug: string;
  projectName: string;
  projectCode: string;
}

const STATE_BADGE: Record<
  ServiceState,
  { label: string; tone: "ok" | "warn" | "err" }
> = {
  operational: { label: "Operational", tone: "ok" },
  degraded: { label: "Degraded", tone: "warn" },
  down: { label: "Down", tone: "err" },
};

const SEVERITY_TONE: Record<
  ProjectKnownIssue["severity"],
  "neutral" | "warn" | "err"
> = {
  low: "neutral",
  medium: "warn",
  high: "err",
};

function formatCheckedTime(iso: string | null): string {
  if (!iso) return "Not checked yet";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "short",
  });
}

export function StatusDashboard({
  knownIssues,
}: {
  knownIssues: KnownIssueWithProject[];
}) {
  const [report, setReport] = useState<StatusReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const runCheck = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/status", {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Status endpoint returned HTTP ${response.status}`);
      }
      const data = (await response.json()) as StatusReport;
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reach /api/status",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runCheck();
  }, [runCheck]);

  const activeIssueCount = knownIssues.filter(
    (issue) => issue.status !== "resolved",
  ).length;

  const overallState = report?.overallState ?? "operational";
  const BannerIcon =
    overallState === "down"
      ? XCircle
      : overallState === "degraded"
        ? AlertTriangle
        : CheckCircle2;

  return (
    <div className="space-y-8">
      {/* Live Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-col justify-between gap-4 rounded-lg border px-5 py-4 sm:flex-row sm:items-center ${
          error
            ? "border-err/40 bg-surface"
            : loading && !report
              ? "border-border bg-surface"
              : overallState === "operational"
                ? "border-ok/40 bg-surface"
                : overallState === "degraded"
                  ? "border-warn/40 bg-surface"
                  : "border-err/40 bg-surface"
        }`}
      >
        <div className="flex items-start gap-3">
          {loading && !report ? (
            <Activity className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
          ) : error || overallState === "down" ? (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-err" strokeWidth={1.75} />
          ) : (
            <BannerIcon
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                overallState === "degraded" ? "text-warn" : "text-ok"
              }`}
              strokeWidth={1.75}
            />
          )}
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-ink">
              {error
                ? "Status check failed"
                : loading && !report
                  ? "Probing all 8 ByteSerix deployments..."
                  : overallState === "operational"
                    ? `All ${report?.summary.total ?? 8} ByteSerix services are operational`
                    : overallState === "degraded"
                      ? "Some services are experiencing elevated latency"
                      : "One or more services are unreachable"}
            </h2>
            <p className="font-mono text-xs text-ink-muted">
              {error
                ? error
                : report
                  ? `Last checked: ${formatCheckedTime(report.checkedAt)}`
                  : "Live HTTP HEAD/GET probe running via /api/status"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            void runCheck();
          }}
          disabled={loading}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-bg px-3.5 font-mono text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin text-accent" : "text-ink-muted"}`}
            strokeWidth={1.75}
          />
          <span>{loading ? "Checking..." : "Run Live Check"}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
        <div className="bg-surface px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
            Reachable Demos
          </dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
            {report ? `${report.summary.operational}/${report.summary.total}` : "--"}
          </dd>
        </div>
        <div className="bg-surface px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
            Average Latency
          </dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
            {report?.summary.avgLatencyMs !== null &&
            report?.summary.avgLatencyMs !== undefined
              ? `${report.summary.avgLatencyMs} ms`
              : "--"}
          </dd>
        </div>
        <div className="bg-surface px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
            Last Check
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">
            {report ? formatCheckedTime(report.checkedAt) : "Checking..."}
          </dd>
        </div>
        <div className="bg-surface px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-muted">
            Known Issues
          </dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
            {activeIssueCount} active
          </dd>
        </div>
      </dl>

      {/* Services Reachability Matrix */}
      <section aria-labelledby="services-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="services-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Live Demo Reachability
          </h2>
          <span className="font-mono text-[11px] text-ink-muted">
            Direct HTTP probes · No cached responses
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-surface-subtle/60">
                <th className="px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Project
                </th>
                <th className="px-3 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Demo URL
                </th>
                <th className="px-3 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Status
                </th>
                <th className="px-3 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted text-right">
                  HTTP
                </th>
                <th className="px-3 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted text-right">
                  Latency
                </th>
                <th className="px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted text-right">
                  Links
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {report
                ? report.services.map((service) => {
                    const badge = STATE_BADGE[service.state];
                    return (
                      <tr
                        key={service.slug}
                        className="transition-colors hover:bg-surface-subtle/40"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-7 w-10 shrink-0 items-center justify-center rounded border border-border bg-bg font-mono text-[10px] font-medium text-ink-secondary">
                              {service.code}
                            </span>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <Link
                                  href={`/projects/${service.slug}`}
                                  className="text-sm font-medium text-ink hover:text-accent"
                                >
                                  {service.name}
                                </Link>
                                <span className="font-mono text-[10px] text-ink-muted">
                                  v{service.version}
                                </span>
                              </div>
                              <p className="font-mono text-[10px] text-ink-muted">
                                {service.categoryLabel}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono text-xs text-ink-secondary">
                          <a
                            href={service.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-accent"
                          >
                            <span>{service.liveUrl.replace("https://", "")}</span>
                            <ArrowUpRight className="h-3 w-3 text-ink-muted" />
                          </a>
                        </td>
                        <td className="px-3 py-3">
                          <MonoBadge tone={badge.tone}>{badge.label}</MonoBadge>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-ink">
                          {service.httpStatus ?? "ERR"}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-ink-secondary">
                          {service.latencyMs !== null ? `${service.latencyMs} ms` : "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <a
                              href={service.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${service.name} GitHub repository`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded border border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                            >
                              <Github className="h-3.5 w-3.5" />
                            </a>
                            <Link
                              href={`/projects/${service.slug}`}
                              className="inline-flex h-7 items-center gap-1 rounded border border-border bg-bg px-2 font-mono text-[10px] text-ink-secondary hover:border-border-strong hover:text-ink"
                            >
                              <span>Info</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                : Array.from({ length: 8 }).map((_, idx) => (
                    <tr key={idx}>
                      <td colSpan={6} className="px-4 py-3 font-mono text-xs text-ink-muted">
                        Probing service {idx + 1}/8...
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Known Issues */}
      <section aria-labelledby="known-issues-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="known-issues-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Known Issues &amp; Service Notices
          </h2>
          <span className="font-mono text-[11px] text-ink-muted">
            {knownIssues.length} documented notes
          </span>
        </div>

        {knownIssues.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface px-5 py-6 text-sm text-ink-secondary">
            No active known issues documented across ByteSerix projects.
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {knownIssues.map((issue) => (
              <article
                key={issue.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/projects/${issue.projectSlug}`}
                      className="rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary hover:border-border-strong hover:text-accent"
                    >
                      {issue.projectCode} · {issue.projectName}
                    </Link>
                    <MonoBadge tone={SEVERITY_TONE[issue.severity]}>
                      {issue.severity}
                    </MonoBadge>
                    <MonoBadge
                      tone={issue.status === "resolved" ? "ok" : "info"}
                    >
                      {issue.status}
                    </MonoBadge>
                  </div>
                  <h3 className="text-sm font-medium text-ink">{issue.title}</h3>
                  <p className="text-xs leading-5 text-ink-secondary">
                    {issue.detail}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{issue.updatedAt}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Automation Note */}
      <div className="rounded-lg border border-border bg-surface-subtle/50 px-5 py-4 text-xs leading-5 text-ink-secondary">
        <span className="font-mono font-semibold uppercase tracking-[0.06em] text-ink">
          Automated Monitoring:
        </span>{" "}
        GitHub Actions runs{" "}
        <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
          scripts/check-links.mjs
        </code>{" "}
        every 6 hours via{" "}
        <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
          health-check.yml
        </code>{" "}
        to verify all 8 live demo URLs and GitHub repositories automatically.
      </div>
    </div>
  );
}
