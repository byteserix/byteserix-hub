import yaml from "js-yaml";
import { parse as parseToml, stringify as stringifyToml, TomlError } from "smol-toml";

export type DataFormat = "json" | "yaml" | "toml";

export interface ConvertOptions {
  indent?: 2 | 4;
  minify?: boolean;
  sortKeys?: boolean;
}

export interface FormatError {
  message: string;
  line?: number;
  column?: number;
}

export type ParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: FormatError };

export type StringifyResult =
  | { ok: true; output: string }
  | { ok: false; error: { message: string } };

export type ConvertResult =
  | { ok: true; output: string; parsed: unknown }
  | { ok: false; stage: "parse" | "stringify"; error: FormatError };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  if (Array.isArray(value) || value instanceof Date || value instanceof RegExp) {
    return false;
  }
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

/**
 * Recursively sorts plain-object keys alphabetically while preserving
 * arrays, Dates, and primitive values.
 */
export function sortObjectKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sortObjectKeys(item)) as T;
  }
  if (isPlainObject(value)) {
    const sorted: Record<string, unknown> = {};
    const keys = Object.keys(value).sort((a, b) => a.localeCompare(b));
    for (const key of keys) {
      sorted[key] = sortObjectKeys(value[key]);
    }
    return sorted as T;
  }
  return value;
}

/**
 * Heuristic format detector for raw JSON, TOML, or YAML input.
 */
export function detectFormat(input: string): DataFormat {
  const trimmed = input.trim();
  if (!trimmed) return "json";

  // Strong JSON signal: starts with { or [ and parses cleanly as JSON.
  if (
    trimmed.startsWith("{") ||
    trimmed.startsWith("[") ||
    trimmed.startsWith('"') ||
    trimmed === "true" ||
    trimmed === "false" ||
    trimmed === "null" ||
    /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(trimmed)
  ) {
    try {
      JSON.parse(trimmed);
      return "json";
    } catch {
      // Fall through to inspect TOML/YAML cues.
    }
  }

  // TOML signals: section headers like [server] or [[routes]] or key = value assignments.
  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  const hasTomlTable = lines.some((line) => /^\[\[?[A-Za-z0-9_."'\s-]+\]?\]$/.test(line));
  const hasTomlAssign = lines.some((line) =>
    /^[A-Za-z0-9_."'-]+\s*=\s*.+$/.test(line)
  );
  const hasYamlColon = lines.some((line) =>
    /^(-+\s+)?[A-Za-z0-9_."'-]+\s*:(\s|$)/.test(line)
  );

  if (hasTomlTable || (hasTomlAssign && !hasYamlColon)) {
    try {
      parseToml(trimmed);
      return "toml";
    } catch {
      // Keep falling through to YAML.
    }
  }

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return "json";
  }

  if (hasYamlColon || trimmed.startsWith("---")) {
    return "yaml";
  }

  return hasTomlAssign ? "toml" : "yaml";
}

function extractJsonErrorLocation(input: string, message: string): { line?: number; column?: number } {
  const posMatch = /at position (\d+)/i.exec(message);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    if (Number.isFinite(pos) && pos >= 0) {
      const slice = input.slice(0, Math.min(pos, input.length));
      const parts = slice.split(/\r?\n/);
      return {
        line: parts.length,
        column: parts[parts.length - 1].length + 1,
      };
    }
  }
  const lineColMatch = /line (\d+) column (\d+)/i.exec(message);
  if (lineColMatch) {
    return {
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }
  return {};
}

export function parseData(input: string, format: DataFormat): ParseResult {
  if (!input.trim()) {
    return { ok: false, error: { message: "Input is empty." } };
  }

  if (format === "json") {
    try {
      const value: unknown = JSON.parse(input);
      return { ok: true, value };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid JSON syntax.";
      const loc = extractJsonErrorLocation(input, message);
      return { ok: false, error: { message, ...loc } };
    }
  }

  if (format === "yaml") {
    try {
      const value: unknown = yaml.load(input, { schema: yaml.DEFAULT_SCHEMA });
      if (value === undefined) {
        return { ok: false, error: { message: "YAML document resolved to empty/undefined." } };
      }
      return { ok: true, value };
    } catch (err) {
      if (err instanceof yaml.YAMLException) {
        const line = err.mark ? err.mark.line + 1 : undefined;
        const column = err.mark ? err.mark.column + 1 : undefined;
        const message = err.reason || err.message;
        return { ok: false, error: { message, line, column } };
      }
      return {
        ok: false,
        error: { message: err instanceof Error ? err.message : "Invalid YAML syntax." },
      };
    }
  }

  try {
    const value: unknown = parseToml(input);
    return { ok: true, value };
  } catch (err) {
    if (err instanceof TomlError) {
      return {
        ok: false,
        error: {
          message: err.message,
          line: err.line,
          column: err.column,
        },
      };
    }
    return {
      ok: false,
      error: { message: err instanceof Error ? err.message : "Invalid TOML syntax." },
    };
  }
}

export function stringifyData(
  value: unknown,
  format: DataFormat,
  options: ConvertOptions = {}
): StringifyResult {
  const indent = options.indent ?? 2;
  const processed = options.sortKeys ? sortObjectKeys(value) : value;

  if (format === "json") {
    try {
      const output = options.minify
        ? JSON.stringify(processed)
        : JSON.stringify(processed, null, indent);
      if (output === undefined) {
        return { ok: false, error: { message: "Value cannot be serialized to JSON." } };
      }
      return { ok: true, output };
    } catch (err) {
      return {
        ok: false,
        error: { message: err instanceof Error ? err.message : "Failed to serialize JSON." },
      };
    }
  }

  if (format === "yaml") {
    try {
      const output = yaml.dump(processed, {
        indent,
        lineWidth: -1,
        noRefs: true,
        sortKeys: Boolean(options.sortKeys),
      });
      return { ok: true, output: output.trimEnd() };
    } catch (err) {
      return {
        ok: false,
        error: { message: err instanceof Error ? err.message : "Failed to serialize YAML." },
      };
    }
  }

  if (!isPlainObject(processed)) {
    const actual = Array.isArray(processed)
      ? "array"
      : processed === null
        ? "null"
        : typeof processed;
    return {
      ok: false,
      error: {
        message: `TOML requires a top-level table (object), but received ${actual}. Wrap the value under a root key first.`,
      },
    };
  }

  try {
    const output = stringifyToml(processed);
    return { ok: true, output: output.trimEnd() };
  } catch (err) {
    return {
      ok: false,
      error: {
        message:
          err instanceof Error
            ? err.message
            : "Failed to serialize TOML. Note that TOML does not support null values.",
      },
    };
  }
}

export function convertData(
  input: string,
  from: DataFormat,
  to: DataFormat,
  options: ConvertOptions = {}
): ConvertResult {
  const parsedResult = parseData(input, from);
  if (!parsedResult.ok) {
    return { ok: false, stage: "parse", error: parsedResult.error };
  }

  const stringified = stringifyData(parsedResult.value, to, options);
  if (!stringified.ok) {
    return { ok: false, stage: "stringify", error: stringified.error };
  }

  return {
    ok: true,
    output: stringified.output,
    parsed: parsedResult.value,
  };
}

export const FORMAT_SAMPLE_JSON = JSON.stringify(
  {
    service: "byteserix-hub",
    version: "1.0.0",
    environment: "production",
    server: {
      host: "127.0.0.1",
      port: 3000,
      tls: true,
      allowedOrigins: ["https://byteserix.dev", "http://localhost:3000"],
    },
    telemetry: {
      enabled: false,
      mode: "local-only",
      retentionDays: 0,
    },
    features: {
      commandPalette: true,
      favorites: true,
      shortcuts: ["ctrl+k", "esc"],
    },
  },
  null,
  2
);
