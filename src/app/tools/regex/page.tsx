import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolBySlug } from "@/lib/tools/registry";
import { RegexTool } from "@/components/tools/RegexTool";

const tool = getToolBySlug("regex");

export const metadata: Metadata = {
  title: tool?.name ?? "Regex Tester & Reference",
  description: tool?.summary,
};

export default function RegexPage() {
  if (!tool) notFound();
  return <RegexTool tool={tool} />;
}
