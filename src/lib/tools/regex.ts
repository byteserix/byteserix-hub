export interface RegexFlags {
  g: boolean;
  i: boolean;
  m: boolean;
  s: boolean;
  u: boolean;
}

export const DEFAULT_REGEX_FLAGS: RegexFlags = {
  g: true,
  i: false,
  m: false,
  s: false,
  u: false,
};

export interface RegexCaptureGroup {
  index: number;
  value: string | undefined;
  name?: string;
}

export interface RegexMatch {
  index: number;
  end: number;
  match: string;
  groups: RegexCaptureGroup[];
}

export interface RegexTestOptions {
  replaceWith?: string;
  maxMatches?: number;
}

export type RegexTestResult =
  | {
      ok: true;
      matches: RegexMatch[];
      count: number;
      truncated: boolean;
      replaced?: string;
      elapsedMs: number;
      flagsString: string;
    }
  | {
      ok: false;
      error: string;
      elapsedMs: number;
    };

export interface RegexCheatsheetEntry {
  token: string;
  label: string;
  example: string;
}

export interface RegexCheatsheetSection {
  id: string;
  title: string;
  items: RegexCheatsheetEntry[];
}

export interface RegexSample {
  id: string;
  label: string;
  description: string;
  pattern: string;
  flags: RegexFlags;
  text: string;
  replaceWith?: string;
}

export function flagsToString(flags: RegexFlags): string {
  let out = "";
  if (flags.g) out += "g";
  if (flags.i) out += "i";
  if (flags.m) out += "m";
  if (flags.s) out += "s";
  if (flags.u) out += "u";
  return out;
}

function advanceIndex(text: string, index: number, unicode: boolean): number {
  if (unicode && index < text.length) {
    const code = text.codePointAt(index);
    if (code !== undefined && code > 0xffff) {
      return index + 2;
    }
  }
  return index + 1;
}

function extractGroups(execResult: RegExpExecArray): RegexCaptureGroup[] {
  const groups: RegexCaptureGroup[] = [];
  const named = execResult.groups;
  const namedIndices = execResult.indices?.groups;
  const numericIndices = execResult.indices;

  for (let i = 1; i < execResult.length; i++) {
    const value = execResult[i];
    let groupName: string | undefined;

    if (namedIndices && numericIndices) {
      const span = numericIndices[i];
      if (span) {
        for (const [name, namedSpan] of Object.entries(namedIndices)) {
          if (namedSpan && namedSpan[0] === span[0] && namedSpan[1] === span[1]) {
            groupName = name;
            break;
          }
        }
      }
    } else if (value !== undefined && named) {
      for (const [name, val] of Object.entries(named)) {
        if (val === value) {
          groupName = name;
          break;
        }
      }
    }

    groups.push({ index: i, value, name: groupName });
  }

  return groups;
}

function getNowMs(): number {
  return typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

export function runRegexTest(
  pattern: string,
  flags: RegexFlags,
  text: string,
  options: RegexTestOptions = {}
): RegexTestResult {
  const start = getNowMs();
  const flagsString = flagsToString(flags);
  const maxMatches = Math.max(1, options.maxMatches ?? 500);

  if (!pattern) {
    return {
      ok: true,
      matches: [],
      count: 0,
      truncated: false,
      replaced: options.replaceWith !== undefined ? text : undefined,
      elapsedMs: getNowMs() - start,
      flagsString,
    };
  }

  let regex: RegExp;
  try {
    // Enable `d` (hasIndices) internally for exact named-group attribution.
    regex = new RegExp(pattern, `${flagsString}d`);
  } catch {
    try {
      regex = new RegExp(pattern, flagsString);
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Invalid regular expression.",
        elapsedMs: getNowMs() - start,
      };
    }
  }

  const matches: RegexMatch[] = [];
  let truncated = false;

  if (!flags.g) {
    const execResult = regex.exec(text);
    if (execResult) {
      const value = execResult[0];
      matches.push({
        index: execResult.index,
        end: execResult.index + value.length,
        match: value,
        groups: extractGroups(execResult),
      });
    }
  } else {
    let execResult: RegExpExecArray | null;
    while ((execResult = regex.exec(text)) !== null) {
      if (matches.length >= maxMatches) {
        truncated = true;
        break;
      }

      const value = execResult[0];
      matches.push({
        index: execResult.index,
        end: execResult.index + value.length,
        match: value,
        groups: extractGroups(execResult),
      });

      if (value.length === 0) {
        const nextIndex = advanceIndex(text, regex.lastIndex, flags.u);
        if (nextIndex > text.length) break;
        regex.lastIndex = nextIndex;
      }
    }
  }

  let replaced: string | undefined;
  if (options.replaceWith !== undefined) {
    try {
      const replaceRegex = new RegExp(pattern, flagsString);
      replaced = text.replace(replaceRegex, options.replaceWith);
    } catch {
      replaced = undefined;
    }
  }

  return {
    ok: true,
    matches,
    count: matches.length,
    truncated,
    replaced,
    elapsedMs: getNowMs() - start,
    flagsString,
  };
}

export const REGEX_CHEATSHEET: RegexCheatsheetSection[] = [
  {
    id: "anchors",
    title: "Anchors",
    items: [
      { token: "^", label: "Start of string / line (with m)", example: "^INFO" },
      { token: "$", label: "End of string / line (with m)", example: "done$" },
      { token: "\\b", label: "Word boundary", example: "\\bwarn\\b" },
      { token: "\\B", label: "Non-word boundary", example: "\\Bfoo" },
    ],
  },
  {
    id: "quantifiers",
    title: "Quantifiers",
    items: [
      { token: "*", label: "0 or more (greedy)", example: "a*" },
      { token: "+", label: "1 or more (greedy)", example: "\\d+" },
      { token: "?", label: "0 or 1 / optional", example: "https?" },
      { token: "{n,m}", label: "Between n and m times", example: "[0-9]{2,4}" },
      { token: "*? / +?", label: "Lazy (shortest match)", example: "\".*?\"" },
    ],
  },
  {
    id: "classes",
    title: "Character Classes",
    items: [
      { token: ".", label: "Any char except newline (or any with s)", example: "a.b" },
      { token: "\\d / \\D", label: "Digit / non-digit", example: "\\d{4}" },
      { token: "\\w / \\W", label: "Word char [A-Za-z0-9_] / non-word", example: "\\w+" },
      { token: "\\s / \\S", label: "Whitespace / non-whitespace", example: "\\s+" },
      { token: "[abc] / [^abc]", label: "Set / negated set", example: "[a-f0-9]" },
    ],
  },
  {
    id: "groups",
    title: "Groups & Lookarounds",
    items: [
      { token: "(...)", label: "Capturing group", example: "(\\d{4})-(\\d{2})" },
      { token: "(?:...)", label: "Non-capturing group", example: "(?:http|https)" },
      { token: "(?<name>...)", label: "Named capture group", example: "(?<port>\\d+)" },
      { token: "(?=...)", label: "Positive lookahead", example: "\\w+(?=:)" },
      { token: "(?!...)", label: "Negative lookahead", example: "foo(?!bar)" },
      { token: "(?<=...)", label: "Positive lookbehind", example: "(?<=\\$)\\d+" },
    ],
  },
  {
    id: "flags",
    title: "Flags",
    items: [
      { token: "g", label: "Global — find all matches", example: "/foo/g" },
      { token: "i", label: "Ignore case", example: "/error/i" },
      { token: "m", label: "Multiline ^ and $", example: "/^#/gm" },
      { token: "s", label: "DotAll — . matches newline", example: "/a.b/s" },
      { token: "u", label: "Unicode mode", example: "/\\p{L}+/gu" },
    ],
  },
];

export const REGEX_SAMPLES: RegexSample[] = [
  {
    id: "logs",
    label: "Server Logs",
    description: "Extract ISO timestamp, level, and message from structured log lines.",
    pattern: "^(?<ts>\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z)\\s+\\[(?<level>INFO|WARN|ERROR)\\]\\s+(?<msg>.+)$",
    flags: { g: true, i: false, m: true, s: false, u: false },
    text: [
      "2026-12-21T09:14:02Z [INFO] Server listening on 127.0.0.1:3000",
      "2026-12-21T09:14:19Z [WARN] Cache miss rate exceeded 15%",
      "2026-12-21T09:15:01Z [ERROR] Upstream timeout after 3000ms",
    ].join("\n"),
    replaceWith: "$<level> | $<msg>",
  },
  {
    id: "semver",
    label: "SemVer Versions",
    description: "Match semantic versions with optional prerelease tags.",
    pattern: "\\bv?(?<major>0|[1-9]\\d*)\\.(?<minor>0|[1-9]\\d*)\\.(?<patch>0|[1-9]\\d*)(?:-(?<pre>[0-9A-Za-z.-]+))?\\b",
    flags: { g: true, i: false, m: false, s: false, u: false },
    text: "Upgraded next from v15.1.0 to 15.3.0-canary.4, kept react 19.1.0 and vitest 3.1.0.",
    replaceWith: "$<major>.$<minor>.x",
  },
  {
    id: "urls",
    label: "Emails & URLs",
    description: "Locate HTTPS URLs with host and path capture groups.",
    pattern: "https?://(?<host>[a-zA-Z0-9.-]+)(?<path>/[^\\s]*)?",
    flags: { g: true, i: true, m: false, s: false, u: false },
    text: "Repo: https://github.com/byteserix/byteserix-hub\nDocs: https://byteserix.dev/tools/regex\nLocal: http://localhost:3000/tools",
  },
];
