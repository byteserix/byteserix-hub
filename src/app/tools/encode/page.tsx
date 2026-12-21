import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EncodeTool } from "@/components/tools/EncodeTool";
import { getToolBySlug } from "@/lib/tools/registry";

const tool = getToolBySlug("encode");

export const metadata: Metadata = {
  title: tool ? `${tool.name} | ByteSerix` : "Encoder | ByteSerix",
  description:
    tool?.summary ??
    "Encode and decode UTF-8 Base64, Base64URL, URL components, query parameter tables, and HTML entities.",
};

export default function EncodePage() {
  if (!tool) notFound();
  return <EncodeTool />;
}
