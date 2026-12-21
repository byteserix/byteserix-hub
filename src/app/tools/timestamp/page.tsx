import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TimestampTool } from "@/components/tools/TimestampTool";
import { getToolBySlug } from "@/lib/tools/registry";

const tool = getToolBySlug("timestamp");

export const metadata: Metadata = {
  title: tool ? `${tool.name} | ByteSerix` : "Timestamp Matrix | ByteSerix",
  description:
    tool?.summary ??
    "Auto-detect seconds, milliseconds, microseconds, or ISO strings and inspect synced world timezone outputs.",
};

export default function TimestampPage() {
  if (!tool) notFound();
  return <TimestampTool />;
}
