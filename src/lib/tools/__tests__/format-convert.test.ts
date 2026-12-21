import { describe, expect, it } from "vitest";
import {
  FORMAT_SAMPLE_JSON,
  convertData,
  detectFormat,
  parseData,
  sortObjectKeys,
  stringifyData,
} from "@/lib/tools/format-convert";

describe("format-convert", () => {
  it("detects JSON, YAML, and TOML accurately", () => {
    expect(detectFormat('{"a": 1, "b": true}')).toBe("json");
    expect(detectFormat("[1, 2, 3]")).toBe("json");
    expect(detectFormat("name: byteserix\nversion: 1\n")).toBe("yaml");
    expect(detectFormat("---\nkey: value\nlist:\n  - one\n")).toBe("yaml");
    expect(detectFormat('[server]\nhost = "127.0.0.1"\nport = 3000\n')).toBe("toml");
    expect(detectFormat('title = "hub"\nactive = true\n')).toBe("toml");
    expect(detectFormat("   ")).toBe("json");
  });

  it("recursively sorts object keys while preserving arrays and dates", () => {
    const now = new Date("2026-12-21T00:00:00.000Z");
    const input = {
      z: 1,
      a: { d: 4, b: [{ y: 2, x: 1 }], c: now },
    };
    const sorted = sortObjectKeys(input);
    expect(Object.keys(sorted)).toEqual(["a", "z"]);
    expect(Object.keys(sorted.a)).toEqual(["b", "c", "d"]);
    expect(Object.keys(sorted.a.b[0])).toEqual(["x", "y"]);
    expect(sorted.a.c).toBe(now);
  });

  it("round-trips the sample JSON through YAML and TOML", () => {
    const toYaml = convertData(FORMAT_SAMPLE_JSON, "json", "yaml", { sortKeys: true });
    expect(toYaml.ok).toBe(true);
    if (!toYaml.ok) return;

    const backFromYaml = convertData(toYaml.output, "yaml", "json", { sortKeys: true });
    expect(backFromYaml.ok).toBe(true);
    if (!backFromYaml.ok) return;
    expect(JSON.parse(backFromYaml.output)).toEqual(JSON.parse(FORMAT_SAMPLE_JSON));

    const toToml = convertData(FORMAT_SAMPLE_JSON, "json", "toml");
    expect(toToml.ok).toBe(true);
    if (!toToml.ok) return;

    const backFromToml = convertData(toToml.output, "toml", "json");
    expect(backFromToml.ok).toBe(true);
    if (!backFromToml.ok) return;
    expect(JSON.parse(backFromToml.output)).toEqual(JSON.parse(FORMAT_SAMPLE_JSON));
  });

  it("supports minify and indent options for JSON", () => {
    const mini = convertData('{"a": 1, "b": 2}', "json", "json", { minify: true });
    expect(mini.ok).toBe(true);
    if (mini.ok) expect(mini.output).toBe('{"a":1,"b":2}');

    const indented = convertData('{"b":1,"a":2}', "json", "json", { indent: 4, sortKeys: true });
    expect(indented.ok).toBe(true);
    if (indented.ok) expect(indented.output).toContain('    "a": 2');
  });

  it("preserves Unicode strings across formats", () => {
    const src = JSON.stringify({ greeting: "Merhaba dünya", emoji: "🚀", jp: "東京" });
    const yamlRes = convertData(src, "json", "yaml");
    expect(yamlRes.ok).toBe(true);
    if (!yamlRes.ok) return;
    const jsonRes = convertData(yamlRes.output, "yaml", "json");
    expect(jsonRes.ok).toBe(true);
    if (jsonRes.ok) expect(JSON.parse(jsonRes.output)).toEqual(JSON.parse(src));
  });

  it("returns helpful errors for malformed syntax and non-object TOML roots", () => {
    expect(parseData("", "json").ok).toBe(false);
    const badJson = parseData('{\n  "a": 1,\n  bad\n}', "json");
    expect(badJson.ok).toBe(false);

    const badYaml = parseData("a: [1, 2\n  b: 3", "yaml");
    expect(badYaml.ok).toBe(false);
    if (!badYaml.ok) expect(badYaml.error.line).toBeGreaterThanOrEqual(1);

    const badToml = parseData("key = [unclosed\n", "toml");
    expect(badToml.ok).toBe(false);
    if (!badToml.ok) {
      expect(badToml.error.line).toBe(1);
      expect(badToml.error.column).toBeGreaterThanOrEqual(1);
    }

    const arrayToToml = stringifyData([1, 2, 3], "toml");
    expect(arrayToToml.ok).toBe(false);
    if (!arrayToToml.ok) expect(arrayToToml.error.message).toMatch(/top-level table/i);

    const nullToToml = stringifyData(null, "toml");
    expect(nullToToml.ok).toBe(false);
  });
});
