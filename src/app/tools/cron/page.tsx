import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolBySlug } from "@/lib/tools/registry";
import { CronTool } from "@/components/tools/CronTool";

const tool = getToolBySlug("cron");

export const metadata: Metadata = {
  title: tool?.name ?? "Cron Builder & Reader",
  description: tool?.summary,
};

export default function CronPage() {
  if (!tool) notFound();
  return <CronTool tool={tool} />;
}
