import type { Metadata } from "next";
import {
  StatusDashboard,
  type KnownIssueWithProject,
} from "@/components/status/StatusDashboard";
import { MonoBadge } from "@/components/ui/Primitives";
import { PROJECTS, PROJECT_COUNT_LABEL } from "@/lib/projects/registry";

export const metadata: Metadata = {
  title: "ByteSerix Status",
  description:
    "Live reachability status, response latency, last check timestamp, and known issues for all 8 public ByteSerix deployments.",
  openGraph: {
    title: "ByteSerix Status",
    description:
      "Monitor live uptime, HTTP responses, latency, and known issues across every ByteSerix app.",
    url: "/status",
  },
};

export default function StatusPage() {
  const knownIssues: KnownIssueWithProject[] = PROJECTS.flatMap((project) =>
    project.knownIssues.map((issue) => ({
      ...issue,
      projectSlug: project.slug,
      projectName: project.name,
      projectCode: project.code,
    })),
  );

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="space-y-3 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
          <MonoBadge tone="ok">Live Telemetry</MonoBadge>
          <span>·</span>
          <span>{PROJECT_COUNT_LABEL} Public Services</span>
          <span>·</span>
          <span>No-Cache Probes</span>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          ByteSerix Status
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-ink-secondary sm:text-[15px]">
          Real-time reachability checks for every ByteSerix demo deployment,
          including HTTP status, response latency, last checked timestamp, and
          documented known issues.
        </p>
      </header>

      <StatusDashboard knownIssues={knownIssues} />
    </main>
  );
}
