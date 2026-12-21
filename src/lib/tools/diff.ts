import { diffLines, diffWordsWithSpace } from "diff";

export type DiffMode = "line" | "word";

export type DiffSegmentKind = "added" | "removed" | "equal";

export interface DiffSegment {
  kind: DiffSegmentKind;
  value: string;
  leftLine?: number;
  rightLine?: number;
}

export interface DiffStats {
  added: number;
  removed: number;
  unchanged: number;
}

export interface TextDiffResult {
  mode: DiffMode;
  segments: DiffSegment[];
  stats: DiffStats;
}

export type CanonicalizeResult =
  | { ok: true; formatted: string }
  | { ok: false; error: string };

export type JsonDiffResult =
  | {
      ok: true;
      leftCanonical: string;
      rightCanonical: string;
      semanticallyEqual: boolean;
      diff: TextDiffResult;
    }
  | {
      ok: false;
      side: "left" | "right" | "both";
      error: string;
      leftError?: string;
      rightError?: string;
    };

function splitLinesPreservingContent(value: string): string[] {
  const parts = value.split("\n");
  if (parts.length > 0 && parts[parts.length - 1] === "") {
    parts.pop();
  }
  return parts;
}

export function computeTextDiff(
  left: string,
  right: string,
  mode: DiffMode = "line"
): TextDiffResult {
  const segments: DiffSegment[] = [];
  const stats: DiffStats = { added: 0, removed: 0, unchanged: 0 };

  if (mode === "word") {
    const changes = diffWordsWithSpace(left, right);
    for (const change of changes) {
      const kind: DiffSegmentKind = change.added
        ? "added"
        : change.removed
          ? "removed"
          : "equal";
      segments.push({ kind, value: change.value });
      const wordCount = (change.value.match(/\S+/g) ?? []).length;
      if (kind === "added") stats.added += wordCount;
      else if (kind === "removed") stats.removed += wordCount;
      else stats.unchanged += wordCount;
    }
    return { mode, segments, stats };
  }

  const changes = diffLines(left, right);
  let leftLine = 1;
  let rightLine = 1;

  for (const change of changes) {
    const lines = splitLinesPreservingContent(change.value);
    if (change.added) {
      for (const line of lines) {
        segments.push({ kind: "added", value: line, rightLine });
        rightLine++;
        stats.added++;
      }
    } else if (change.removed) {
      for (const line of lines) {
        segments.push({ kind: "removed", value: line, leftLine });
        leftLine++;
        stats.removed++;
      }
    } else {
      for (const line of lines) {
        segments.push({ kind: "equal", value: line, leftLine, rightLine });
        leftLine++;
        rightLine++;
        stats.unchanged++;
      }
    }
  }

  return { mode, segments, stats };
}

function deepSortJson(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => deepSortJson(item));
  }
  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = deepSortJson(record[key]);
    }
    return sorted;
  }
  return value;
}

export function canonicalizeJson(input: string): CanonicalizeResult {
  if (!input.trim()) {
    return { ok: false, error: "JSON input is empty." };
  }
  try {
    const parsed: unknown = JSON.parse(input);
    const formatted = JSON.stringify(deepSortJson(parsed), null, 2);
    return { ok: true, formatted };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid JSON syntax.",
    };
  }
}

export function computeJsonDiff(left: string, right: string): JsonDiffResult {
  const leftRes = canonicalizeJson(left);
  const rightRes = canonicalizeJson(right);

  if (!leftRes.ok && !rightRes.ok) {
    return {
      ok: false,
      side: "both",
      error: `Left: ${leftRes.error} | Right: ${rightRes.error}`,
      leftError: leftRes.error,
      rightError: rightRes.error,
    };
  }
  if (!leftRes.ok) {
    return {
      ok: false,
      side: "left",
      error: `Left JSON error: ${leftRes.error}`,
      leftError: leftRes.error,
    };
  }
  if (!rightRes.ok) {
    return {
      ok: false,
      side: "right",
      error: `Right JSON error: ${rightRes.error}`,
      rightError: rightRes.error,
    };
  }

  const semanticallyEqual = leftRes.formatted === rightRes.formatted;
  const diff = computeTextDiff(leftRes.formatted, rightRes.formatted, "line");

  return {
    ok: true,
    leftCanonical: leftRes.formatted,
    rightCanonical: rightRes.formatted,
    semanticallyEqual,
    diff,
  };
}

export const DIFF_SAMPLE_LEFT = [
  "server:",
  "  host: 127.0.0.1",
  "  port: 3000",
  "  timeout_ms: 5000",
  "cache:",
  "  enabled: false",
  "  ttl: 60",
].join("\n");

export const DIFF_SAMPLE_RIGHT = [
  "server:",
  "  host: 0.0.0.0",
  "  port: 3000",
  "  timeout_ms: 8000",
  "  tls: true",
  "cache:",
  "  enabled: true",
  "  ttl: 300",
].join("\n");

export const DIFF_SAMPLE_JSON_LEFT = JSON.stringify(
  {
    version: "1.0.0",
    name: "byteserix-hub",
    flags: { darkTheme: true, telemetry: false },
    ports: [3000, 3001],
  },
  null,
  2
);

export const DIFF_SAMPLE_JSON_RIGHT = JSON.stringify(
  {
    name: "byteserix-hub",
    flags: { telemetry: false, darkTheme: true, shortcuts: true },
    version: "1.1.0",
    ports: [3000, 3001],
  },
  null,
  2
);
