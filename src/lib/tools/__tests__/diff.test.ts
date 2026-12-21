import { describe, expect, it } from "vitest";
import {
  DIFF_SAMPLE_JSON_LEFT,
  DIFF_SAMPLE_JSON_RIGHT,
  DIFF_SAMPLE_LEFT,
  DIFF_SAMPLE_RIGHT,
  canonicalizeJson,
  computeJsonDiff,
  computeTextDiff,
} from "@/lib/tools/diff";

describe("diff", () => {
  it("computes line diffs with line numbers and accurate stats", () => {
    const res = computeTextDiff(DIFF_SAMPLE_LEFT, DIFF_SAMPLE_RIGHT, "line");
    expect(res.mode).toBe("line");
    expect(res.stats.added).toBeGreaterThan(0);
    expect(res.stats.removed).toBeGreaterThan(0);
    expect(res.stats.unchanged).toBeGreaterThan(0);

    for (const seg of res.segments) {
      if (seg.kind === "added") {
        expect(seg.rightLine).toBeGreaterThanOrEqual(1);
        expect(seg.leftLine).toBeUndefined();
      } else if (seg.kind === "removed") {
        expect(seg.leftLine).toBeGreaterThanOrEqual(1);
        expect(seg.rightLine).toBeUndefined();
      } else {
        expect(seg.leftLine).toBeGreaterThanOrEqual(1);
        expect(seg.rightLine).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("computes word diffs", () => {
    const res = computeTextDiff("hello old world", "hello new world", "word");
    expect(res.mode).toBe("word");
    expect(res.stats.removed).toBe(1);
    expect(res.stats.added).toBe(1);
    expect(res.stats.unchanged).toBe(2);
  });

  it("canonicalizes and semantically compares JSON regardless of key order", () => {
    const equal = computeJsonDiff('{"b":1,"a":{"d":4,"c":3}}', '{"a":{"c":3,"d":4},"b":1}');
    expect(equal.ok).toBe(true);
    if (equal.ok) {
      expect(equal.semanticallyEqual).toBe(true);
      expect(equal.diff.stats.added).toBe(0);
      expect(equal.diff.stats.removed).toBe(0);
    }

    const changed = computeJsonDiff(DIFF_SAMPLE_JSON_LEFT, DIFF_SAMPLE_JSON_RIGHT);
    expect(changed.ok).toBe(true);
    if (changed.ok) {
      expect(changed.semanticallyEqual).toBe(false);
      expect(changed.diff.stats.added).toBeGreaterThan(0);
      expect(changed.diff.stats.removed).toBeGreaterThan(0);
    }
  });

  it("reports invalid JSON sides cleanly", () => {
    expect(canonicalizeJson("").ok).toBe(false);

    const leftBad = computeJsonDiff("{bad", '{"a":1}');
    expect(leftBad.ok).toBe(false);
    if (!leftBad.ok) expect(leftBad.side).toBe("left");

    const rightBad = computeJsonDiff('{"a":1}', "{bad");
    expect(rightBad.ok).toBe(false);
    if (!rightBad.ok) expect(rightBad.side).toBe("right");

    const bothBad = computeJsonDiff("{bad", "{worse");
    expect(bothBad.ok).toBe(false);
    if (!bothBad.ok) expect(bothBad.side).toBe("both");
  });
});
