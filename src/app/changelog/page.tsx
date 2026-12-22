import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ChangelogExplorer } from "@/components/hub/ChangelogExplorer";
import { MonoBadge } from "@/components/ui/Primitives";
import { PROJECT_COUNT_LABEL } from "@/lib/projects/registry";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Chronological release changelog aggregated across all 8 ByteSerix projects.",
  openGraph: {
    title: "Changelog · ByteSerix",
    description:
      "Track version updates, features, and improvements across every ByteSerix app and CLI.",
    url: "/changelog",
  },
};

export default function ChangelogPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
            <MonoBadge tone="accent">Release Feed</MonoBadge>
            <span>·</span>
            <span>{PROJECT_COUNT_LABEL} Projects</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Ecosystem Changelog
          </h1>
          <p className="text-sm leading-6 text-ink-secondary sm:text-[15px]">
            Unified version history pulled from every ByteSerix project. Filter
            by project code to inspect specific v1.0 and v2.0 increments.
          </p>
        </div>

        <Link
          href="/roadmap"
          className="inline-flex h-9 w-fit items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
        >
          <span>View Roadmap</span>
          <ArrowRight className="h-3.5 w-3.5 text-accent" />
        </Link>
      </header>

      <ChangelogExplorer />
    </main>
  );
}
