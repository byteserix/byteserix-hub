import { NextResponse } from "next/server";
import { PROJECTS } from "@/lib/projects/registry";
import { aggregateStatusReport, probeServiceUrl } from "@/lib/projects/status";

export const dynamic = "force-dynamic";

export async function GET() {
  const results = await Promise.all(
    PROJECTS.map((project) => probeServiceUrl(project)),
  );
  const report = aggregateStatusReport(results, new Date().toISOString());

  return NextResponse.json(report, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
