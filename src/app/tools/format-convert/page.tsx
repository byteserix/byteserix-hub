import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolBySlug } from "@/lib/tools/registry";
import { FormatConvertTool } from "@/components/tools/FormatConvertTool";

const tool = getToolBySlug("format-convert");

export const metadata: Metadata = {
  title: tool?.name ?? "JSON / YAML / TOML Converter",
  description: tool?.summary,
};

export default function FormatConvertPage() {
  if (!tool) notFound();
  return <FormatConvertTool tool={tool} />;
}
