import type { ProjectRecord } from "./registry";

export type ServiceState = "operational" | "degraded" | "down";

export interface ServiceCheckResult {
  slug: string;
  name: string;
  code: string;
  version: string;
  categoryLabel: string;
  liveUrl: string;
  githubUrl: string;
  state: ServiceState;
  httpStatus: number | null;
  latencyMs: number | null;
  checkedAt: string;
  error?: string;
}

export interface StatusSummary {
  total: number;
  operational: number;
  degraded: number;
  down: number;
  avgLatencyMs: number | null;
}

export interface StatusReport {
  checkedAt: string;
  overallState: ServiceState;
  summary: StatusSummary;
  services: ServiceCheckResult[];
}

export const DEGRADED_LATENCY_MS = 2500;

export function classifyHttpCheck(
  httpStatus: number | null,
  latencyMs: number | null,
  error?: string,
): ServiceState {
  if (error || httpStatus === null) {
    return "down";
  }
  if (httpStatus >= 200 && httpStatus < 400) {
    if (latencyMs !== null && latencyMs > DEGRADED_LATENCY_MS) {
      return "degraded";
    }
    return "operational";
  }
  return "down";
}

export function aggregateStatusReport(
  services: ServiceCheckResult[],
  checkedAt: string,
): StatusReport {
  let operational = 0;
  let degraded = 0;
  let down = 0;
  let latencySum = 0;
  let latencyCount = 0;

  for (const service of services) {
    if (service.state === "operational") operational += 1;
    else if (service.state === "degraded") degraded += 1;
    else down += 1;

    if (service.latencyMs !== null && Number.isFinite(service.latencyMs)) {
      latencySum += service.latencyMs;
      latencyCount += 1;
    }
  }

  const overallState: ServiceState =
    down > 0 ? "down" : degraded > 0 ? "degraded" : "operational";

  return {
    checkedAt,
    overallState,
    summary: {
      total: services.length,
      operational,
      degraded,
      down,
      avgLatencyMs: latencyCount > 0 ? Math.round(latencySum / latencyCount) : null,
    },
    services,
  };
}

export async function probeServiceUrl(
  project: ProjectRecord,
  timeoutMs = 8000,
): Promise<ServiceCheckResult> {
  const checkedAt = new Date().toISOString();
  const base = {
    slug: project.slug,
    name: project.name,
    code: project.code,
    version: project.version,
    categoryLabel: project.categoryLabel,
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    checkedAt,
  };

  const runFetch = async (method: "HEAD" | "GET") => {
    const start = Date.now();
    const res = await fetch(project.liveUrl, {
      method,
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        "user-agent": "ByteSerix-Status/2.0",
      },
    });
    const latencyMs = Math.max(1, Date.now() - start);
    return { status: res.status, latencyMs };
  };

  try {
    let result = await runFetch("HEAD");
    if (result.status === 405 || result.status === 501) {
      result = await runFetch("GET");
    }
    return {
      ...base,
      state: classifyHttpCheck(result.status, result.latencyMs),
      httpStatus: result.status,
      latencyMs: result.latencyMs,
    };
  } catch {
    try {
      const fallback = await runFetch("GET");
      return {
        ...base,
        state: classifyHttpCheck(fallback.status, fallback.latencyMs),
        httpStatus: fallback.status,
        latencyMs: fallback.latencyMs,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Request failed";
      return {
        ...base,
        state: "down",
        httpStatus: null,
        latencyMs: null,
        error: message,
      };
    }
  }
}
