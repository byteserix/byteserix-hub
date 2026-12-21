import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolBySlug } from "@/lib/tools/registry";
import { JwtTool } from "@/components/tools/JwtTool";

const tool = getToolBySlug("jwt");

export const metadata: Metadata = {
  title: tool?.name ?? "JWT Decoder & Inspector",
  description: tool?.summary,
};

export default function JwtPage() {
  if (!tool) notFound();
  return <JwtTool tool={tool} />;
}
