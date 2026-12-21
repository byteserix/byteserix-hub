export type ToolCategory = "data" | "security" | "text" | "time";

export interface ToolDefinition {
  id: string;
  index: string;
  code: string;
  slug: string;
  name: string;
  shortName: string;
  category: ToolCategory;
  categoryLabel: string;
  summary: string;
  keywords: string[];
  path: string;
}

export const TOOL_CATEGORIES: { id: ToolCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "data", label: "Data" },
  { id: "security", label: "Security" },
  { id: "text", label: "Text" },
  { id: "time", label: "Time" },
];

export const TOOLS: ToolDefinition[] = [
  {
    id: "format-convert",
    index: "01",
    code: "JSON",
    slug: "format-convert",
    name: "JSON / YAML / TOML Converter",
    shortName: "Format Converter",
    category: "data",
    categoryLabel: "Data",
    summary:
      "Convert, format, minify, and sort keys between JSON, YAML, and TOML with line-aware syntax diagnostics.",
    keywords: ["json", "yaml", "yml", "toml", "format", "pretty", "minify", "convert", "sort"],
    path: "/tools/format-convert",
  },
  {
    id: "jwt",
    index: "02",
    code: "JWT",
    slug: "jwt",
    name: "JWT Decoder & Inspector",
    shortName: "JWT Inspector",
    category: "security",
    categoryLabel: "Security",
    summary:
      "Decode Base64URL headers and payloads, inspect iat/exp/nbf claims, and verify HS256/384/512 signatures locally.",
    keywords: ["jwt", "token", "decode", "hmac", "hs256", "exp", "claims", "auth", "verify"],
    path: "/tools/jwt",
  },
  {
    id: "regex",
    index: "03",
    code: "RGX",
    slug: "regex",
    name: "Regex Tester & Reference",
    shortName: "Regex Tester",
    category: "text",
    categoryLabel: "Text",
    summary:
      "Test JavaScript regular expressions live with highlighted matches, named capture groups, replace preview, and guards.",
    keywords: ["regex", "regexp", "match", "capture", "groups", "replace", "pattern", "cheatsheet"],
    path: "/tools/regex",
  },
  {
    id: "cron",
    index: "04",
    code: "CRN",
    slug: "cron",
    name: "Cron Builder & Reader",
    shortName: "Cron Builder",
    category: "time",
    categoryLabel: "Time",
    summary:
      "Parse 5-field cron schedules into plain English, validate ranges, edit visually, and preview upcoming run times.",
    keywords: ["cron", "schedule", "crontab", "interval", "jobs", "timer", "next runs"],
    path: "/tools/cron",
  },
  {
    id: "encode",
    index: "05",
    code: "ENC",
    slug: "encode",
    name: "Base64 / URL / HTML Encoder",
    shortName: "Encoder",
    category: "data",
    categoryLabel: "Data",
    summary:
      "Encode and decode UTF-8 Base64, Base64URL, URL components, query parameter tables, and HTML entities.",
    keywords: ["base64", "base64url", "url", "query", "html", "entities", "encode", "decode", "utf8"],
    path: "/tools/encode",
  },
  {
    id: "generators",
    index: "06",
    code: "GEN",
    slug: "generators",
    name: "ID, Hash & Password Generator",
    shortName: "Generators",
    category: "security",
    categoryLabel: "Security",
    summary:
      "Generate UUID v4, UUID v7, and ULID batches, compute SHA/HMAC digests, and build CSPRNG passwords with entropy bits.",
    keywords: ["uuid", "uuidv4", "uuidv7", "ulid", "sha256", "hmac", "hash", "password", "csprng"],
    path: "/tools/generators",
  },
  {
    id: "diff",
    index: "07",
    code: "DIF",
    slug: "diff",
    name: "Text & JSON Diff Comparator",
    shortName: "Diff Comparator",
    category: "text",
    categoryLabel: "Text",
    summary:
      "Compare raw text by line or word, or run canonical key-sorted semantic JSON diffs with change counts.",
    keywords: ["diff", "compare", "patch", "json diff", "semantic", "line", "word", "merge"],
    path: "/tools/diff",
  },
  {
    id: "timestamp",
    index: "08",
    code: "TIM",
    slug: "timestamp",
    name: "Unix Timestamp & Timezone Matrix",
    shortName: "Timestamp Matrix",
    category: "time",
    categoryLabel: "Time",
    summary:
      "Auto-detect seconds, milliseconds, microseconds, or ISO strings and inspect synced world timezone outputs.",
    keywords: ["unix", "epoch", "timestamp", "iso", "rfc2822", "utc", "timezone", "date", "time"],
    path: "/tools/timestamp",
  },
];

export const TOOL_COUNT_LABEL = String(TOOLS.length).padStart(2, "0");

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolNeighbors(slug: string): {
  prev: ToolDefinition | undefined;
  next: ToolDefinition | undefined;
} {
  const idx = TOOLS.findIndex((t) => t.slug === slug);
  if (idx === -1) return { prev: undefined, next: undefined };
  return {
    prev: idx > 0 ? TOOLS[idx - 1] : undefined,
    next: idx < TOOLS.length - 1 ? TOOLS[idx + 1] : undefined,
  };
}
