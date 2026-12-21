import { describe, expect, it } from "vitest";
import {
  ENCODE_SAMPLES,
  buildQueryString,
  decodeBase64,
  decodeBase64Url,
  decodeHtmlEntities,
  decodeUrl,
  encodeBase64,
  encodeBase64Url,
  encodeHtmlEntities,
  encodeUrl,
  parseQueryString,
} from "@/lib/tools/encode";

describe("encode", () => {
  it("round-trips UTF-8 Base64 and Base64URL", () => {
    const sample = ENCODE_SAMPLES.base64;
    const b64 = encodeBase64(sample);
    const decoded = decodeBase64(b64);
    expect(decoded).toEqual({ ok: true, output: sample });

    const b64u = encodeBase64Url(sample);
    expect(b64u).not.toMatch(/[+/=]/);
    expect(decodeBase64Url(b64u)).toEqual({ ok: true, output: sample });

    expect(decodeBase64("")).toEqual({ ok: true, output: "" });
    expect(decodeBase64("not!valid").ok).toBe(false);
    expect(decodeBase64Url("abc+def").ok).toBe(false);
    expect(decodeBase64Url("a").ok).toBe(false);
  });

  it("encodes and decodes URL components with error handling", () => {
    const raw = "hello world?a=1&b=çğıöşü";
    const encoded = encodeUrl(raw);
    expect(encoded).toContain("%20");
    expect(decodeUrl(encoded)).toEqual({ ok: true, output: raw });

    const bad = decodeUrl("%E0%A4%A");
    expect(bad.ok).toBe(false);
  });

  it("parses full URLs, bare query strings, and builds query strings", () => {
    const pairs = parseQueryString(ENCODE_SAMPLES.query);
    expect(pairs).toEqual([
      { key: "category", value: "security" },
      { key: "sort", value: "asc" },
      { key: "tag", value: "local first" },
      { key: "lang", value: "tr" },
    ]);

    expect(parseQueryString("?a=1&b=2#section")).toEqual([
      { key: "a", value: "1" },
      { key: "b", value: "2" },
    ]);
    expect(parseQueryString("flag&x=hello+world")).toEqual([
      { key: "flag", value: "" },
      { key: "x", value: "hello world" },
    ]);
    expect(parseQueryString("https://byteserix.dev")).toEqual([]);

    expect(buildQueryString([{ key: "q", value: "a b" }, { key: "", value: "skip" }, { key: "k", value: "v" }])).toBe(
      "q=a%20b&k=v"
    );
  });

  it("encodes and decodes HTML named, decimal, and hex entities", () => {
    const raw = `<div class="x" data-k='y'>a & b</div>`;
    const encoded = encodeHtmlEntities(raw);
    expect(encoded).toBe("&lt;div class=&quot;x&quot; data-k=&#39;y&#39;&gt;a &amp; b&lt;/div&gt;");
    expect(decodeHtmlEntities(encoded)).toBe(raw);
    expect(decodeHtmlEntities("&copy; 2026 &mdash; &#x1F680; &#65; &unknown;")).toBe(
      "© 2026 — 🚀 A &unknown;"
    );
    expect(decodeHtmlEntities("&#999999999;")).toBe("&#999999999;");
  });
});
