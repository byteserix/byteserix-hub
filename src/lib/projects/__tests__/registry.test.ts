import { describe, expect, it } from "vitest";
import {
  PROJECTS,
  getAggregatedChangelog,
  getFeaturedProjects,
  getProjectBySlug,
  getProjectNeighbors,
  getProjectsByCategory,
  searchProjects,
  validateProjectRegistry,
} from "../registry";
import {
  aggregateStatusReport,
  classifyHttpCheck,
  type ServiceCheckResult,
} from "../status";

describe("project registry", () => {
  it("passes strict validation for all 8 public ByteSerix projects", () => {
    expect(PROJECTS).toHaveLength(8);
    expect(validateProjectRegistry(PROJECTS)).toEqual({ ok: true, errors: [] });
  });

  it("exposes featured projects, category filters, slug lookup, and neighbors", () => {
    const featured = getFeaturedProjects();
    expect(featured.length).toBeGreaterThanOrEqual(4);
    expect(featured.every((p) => p.featured)).toBe(true);

    const visual = getProjectsByCategory("visual-studios");
    expect(visual.map((p) => p.slug)).toEqual(["schemata", "slatework"]);

    const cli = getProjectsByCategory("cli-infra");
    expect(cli.map((p) => p.slug)).toEqual(["byteserix-env", "roadpress"]);

    expect(getProjectBySlug("schemata")?.name).toBe("Schemata");
    expect(getProjectBySlug("missing-app")).toBeUndefined();

    const neighbors = getProjectNeighbors("schemata");
    expect(neighbors?.prev.slug).toBe("byteserix-hub");
    expect(neighbors?.next.slug).toBe("slatework");
  });

  it("searches across name, tech stack, category, and version", () => {
    expect(searchProjects("PostgreSQL").map((p) => p.slug)).toContain("schemata");
    expect(searchProjects("Yjs").map((p) => p.slug)).toContain("slatework");
    expect(searchProjects("Go 1.27").map((p) => p.slug)).toEqual(
      expect.arrayContaining(["byteserix-api", "byteserix-env"]),
    );
    expect(searchProjects("v2.0.0")).toHaveLength(8);
    expect(searchProjects("nonexistent-xyz")).toHaveLength(0);
  });

  it("aggregates changelog entries sorted newest first", () => {
    const log = getAggregatedChangelog();
    expect(log.length).toBeGreaterThanOrEqual(16);
    expect(log[0].date >= log[log.length - 1].date).toBe(true);
    expect(log.some((entry) => entry.version === "2.0.0")).toBe(true);
  });
});

describe("status classification and aggregation", () => {
  const sampleService = (overrides: Partial<ServiceCheckResult>): ServiceCheckResult => ({
    slug: "schemata",
    name: "Schemata",
    code: "SCH",
    version: "2.0.0",
    categoryLabel: "Visual Studios",
    liveUrl: "https://schemata-olive.vercel.app",
    githubUrl: "https://github.com/byteserix/schemata",
    state: "operational",
    httpStatus: 200,
    latencyMs: 120,
    checkedAt: "2026-12-22T12:00:00.000Z",
    ...overrides,
  });

  it("classifies operational, degraded, and down HTTP probe results", () => {
    expect(classifyHttpCheck(200, 180)).toBe("operational");
    expect(classifyHttpCheck(304, 400)).toBe("operational");
    expect(classifyHttpCheck(200, 3200)).toBe("degraded");
    expect(classifyHttpCheck(500, 120)).toBe("down");
    expect(classifyHttpCheck(null, null, "timeout")).toBe("down");
  });

  it("aggregates overall state and average latency accurately", () => {
    const okReport = aggregateStatusReport(
      [sampleService({ latencyMs: 100 }), sampleService({ slug: "slatework", latencyMs: 200 })],
      "2026-12-22T12:00:00.000Z",
    );
    expect(okReport.overallState).toBe("operational");
    expect(okReport.summary).toEqual({
      total: 2,
      operational: 2,
      degraded: 0,
      down: 0,
      avgLatencyMs: 150,
    });

    const degradedReport = aggregateStatusReport(
      [
        sampleService({ state: "operational", latencyMs: 100 }),
        sampleService({ slug: "slow", state: "degraded", latencyMs: 2900 }),
      ],
      "2026-12-22T12:00:00.000Z",
    );
    expect(degradedReport.overallState).toBe("degraded");

    const downReport = aggregateStatusReport(
      [
        sampleService({ state: "degraded", latencyMs: 2800 }),
        sampleService({ slug: "broken", state: "down", httpStatus: 503, latencyMs: null }),
      ],
      "2026-12-22T12:00:00.000Z",
    );
    expect(downReport.overallState).toBe("down");
    expect(downReport.summary.down).toBe(1);
    expect(downReport.summary.avgLatencyMs).toBe(2800);
  });
});
