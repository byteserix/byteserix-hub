import type { Metadata } from "next";
import { ProjectsShowcase } from "@/components/hub/ProjectsShowcase";
import { MonoBadge } from "@/components/ui/Primitives";
import { PROJECT_COUNT_LABEL, PROJECT_CATEGORIES } from "@/lib/projects/registry";

export const metadata: Metadata = {
  title: "Projects Directory",
  description:
    "Browse all 8 open-source, local-first projects shipped under ByteSerix by category, version, and technology stack.",
  openGraph: {
    title: "Projects Directory · ByteSerix",
    description:
      "Featured projects, categories, versions, live demos, and GitHub repositories for all ByteSerix apps.",
    url: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="space-y-3 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
          <MonoBadge tone="accent">{PROJECT_COUNT_LABEL} Live</MonoBadge>
          <span>·</span>
          <span>{PROJECT_CATEGORIES.length} Categories</span>
          <span>·</span>
          <span>MIT Open Source</span>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          ByteSerix Projects
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-ink-secondary sm:text-[15px]">
          Every application, CLI, and browser studio I build under ByteSerix.
          Filter by category or technology, jump to architecture notes, or open
          the live demo and source repository directly.
        </p>
      </header>

      <ProjectsShowcase showFeatured />
    </main>
  );
}
