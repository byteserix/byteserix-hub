import { describe, expect, it } from "vitest";
import {
  DEFAULT_REGEX_FLAGS,
  REGEX_CHEATSHEET,
  REGEX_SAMPLES,
  flagsToString,
  runRegexTest,
} from "@/lib/tools/regex";

describe("regex", () => {
  it("converts flag objects to canonical flag strings", () => {
    expect(flagsToString(DEFAULT_REGEX_FLAGS)).toBe("g");
    expect(flagsToString({ g: true, i: true, m: true, s: false, u: true })).toBe("gimu");
    expect(flagsToString({ g: false, i: false, m: false, s: false, u: false })).toBe("");
  });

  it("extracts named capture groups accurately even when values collide", () => {
    const res = runRegexTest(
      "(?<first>foo)-(?<second>foo)",
      { g: true, i: false, m: false, s: false, u: false },
      "foo-foo"
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.count).toBe(1);
    expect(res.matches[0].groups).toEqual([
      { index: 1, value: "foo", name: "first" },
      { index: 2, value: "foo", name: "second" },
    ]);
  });

  it("handles zero-length matches without infinite loops and respects maxMatches", () => {
    const res = runRegexTest(
      "(?=a)",
      { g: true, i: false, m: false, s: false, u: false },
      "aaa",
      { maxMatches: 5 }
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.count).toBe(3);
    expect(res.truncated).toBe(false);

    const capped = runRegexTest(
      "a",
      { g: true, i: false, m: false, s: false, u: false },
      "a".repeat(20),
      { maxMatches: 5 }
    );
    expect(capped.ok).toBe(true);
    if (!capped.ok) return;
    expect(capped.count).toBe(5);
    expect(capped.truncated).toBe(true);
  });

  it("handles non-global matching, replace preview, and Unicode mode", () => {
    const nonGlobal = runRegexTest(
      "\\d+",
      { g: false, i: false, m: false, s: false, u: false },
      "id=10 count=20",
      { replaceWith: "#" }
    );
    expect(nonGlobal.ok).toBe(true);
    if (!nonGlobal.ok) return;
    expect(nonGlobal.count).toBe(1);
    expect(nonGlobal.replaced).toBe("id=# count=20");

    const unicode = runRegexTest(
      "\\p{L}+",
      { g: true, i: false, m: false, s: false, u: true },
      "merhaba dünya 東京"
    );
    expect(unicode.ok).toBe(true);
    if (unicode.ok) {
      expect(unicode.matches.map((m) => m.match)).toEqual(["merhaba", "dünya", "東京"]);
    }
  });

  it("handles empty and invalid patterns safely", () => {
    const empty = runRegexTest("", DEFAULT_REGEX_FLAGS, "abc", { replaceWith: "x" });
    expect(empty.ok).toBe(true);
    if (empty.ok) {
      expect(empty.count).toBe(0);
      expect(empty.replaced).toBe("abc");
    }

    const invalid = runRegexTest("[unclosed", DEFAULT_REGEX_FLAGS, "abc");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.error.length).toBeGreaterThan(0);
  });

  it("ships valid cheatsheet sections and executable samples", () => {
    expect(REGEX_CHEATSHEET.length).toBeGreaterThanOrEqual(5);
    for (const sample of REGEX_SAMPLES) {
      const res = runRegexTest(sample.pattern, sample.flags, sample.text, {
        replaceWith: sample.replaceWith,
      });
      expect(res.ok).toBe(true);
      if (res.ok) expect(res.count).toBeGreaterThan(0);
    }
  });
});
