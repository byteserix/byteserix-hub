import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiffTool } from "@/components/tools/DiffTool";
import { getToolBySlug } from "@/lib/tools/registry";

const tool = getToolBySlug("diff");

export const metadata: Metadata = {
  title: tool ? `${tool.name} | ByteSerix` : "Diff Comparator | ByteSerix",
  description:
    tool?.summary ??
    "Compare raw text by line or word, or run canonical key-sorted semantic JSON diffs with change counts.",
};

export default function DiffPage() {
  if (!tool) notFound();
  return <DiffTool />;
}
