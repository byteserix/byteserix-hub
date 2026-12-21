import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GeneratorsTool } from "@/components/tools/GeneratorsTool";
import { getToolBySlug } from "@/lib/tools/registry";

const tool = getToolBySlug("generators");

export const metadata: Metadata = {
  title: tool?.name ?? "ID, Hash & Password Generator",
  description:
    tool?.summary ??
    "Generate UUID v4, UUID v7, and ULID batches, compute SHA/HMAC digests, and build CSPRNG passwords with entropy bits.",
};

export default function GeneratorsPage() {
  if (!tool) notFound();
  return <GeneratorsTool />;
}
