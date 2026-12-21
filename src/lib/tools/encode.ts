export type EncodeResult =
  | { ok: true; output: string }
  | { ok: false; error: string };

export interface QueryPair {
  key: string;
  value: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

function bytesToBinaryString(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let result = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    result += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return result;
}

export function encodeBase64(input: string): string {
  return btoa(bytesToBinaryString(textEncoder.encode(input)));
}

export function decodeBase64(input: string): EncodeResult {
  const stripped = input.replace(/\s+/g, "");
  if (!stripped) return { ok: true, output: "" };

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(stripped) || stripped.length % 4 !== 0) {
    return {
      ok: false,
      error: "Invalid Base64 string. Expected valid characters and 4-character padding.",
    };
  }

  try {
    const binary = atob(stripped);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { ok: true, output: textDecoder.decode(bytes) };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Failed to decode Base64 UTF-8 payload: ${err.message}`
          : "Failed to decode Base64 input.",
    };
  }
}

export function encodeBase64Url(input: string): string {
  return encodeBase64(input)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeBase64Url(input: string): EncodeResult {
  const stripped = input.replace(/\s+/g, "");
  if (!stripped) return { ok: true, output: "" };

  if (!/^[A-Za-z0-9_-]*={0,2}$/.test(stripped)) {
    return {
      ok: false,
      error: "Invalid Base64URL string. Allowed characters are A-Z, a-z, 0-9, '-', and '_'.",
    };
  }

  const normalized = stripped.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = normalized.length % 4;
  if (remainder === 1) {
    return { ok: false, error: "Invalid Base64URL string length." };
  }

  const padded = remainder === 0 ? normalized : normalized + "=".repeat(4 - remainder);
  return decodeBase64(padded);
}

export function encodeUrl(input: string): string {
  return encodeURIComponent(input);
}

export function decodeUrl(input: string): EncodeResult {
  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch {
    return { ok: false, error: "Malformed percent-encoding sequence in URL input." };
  }
}

function decodeFormComponent(segment: string): string {
  const plusAsSpace = segment.replace(/\+/g, " ");
  try {
    return decodeURIComponent(plusAsSpace);
  } catch {
    return plusAsSpace;
  }
}

/**
 * Parses a full URL, bare "?a=1&b=2", or raw "a=1&b=2" query string into pairs.
 */
export function parseQueryString(input: string): QueryPair[] {
  const trimmed = input.trim();
  if (!trimmed) return [];

  let query = trimmed;
  const qIndex = trimmed.indexOf("?");
  if (qIndex !== -1) {
    query = trimmed.slice(qIndex + 1);
  } else if (/^https?:\/\//i.test(trimmed)) {
    return [];
  }

  const hashIndex = query.indexOf("#");
  if (hashIndex !== -1) {
    query = query.slice(0, hashIndex);
  }

  if (!query) return [];

  const pairs: QueryPair[] = [];
  for (const part of query.split("&")) {
    if (!part) continue;
    const eqIndex = part.indexOf("=");
    if (eqIndex === -1) {
      pairs.push({ key: decodeFormComponent(part), value: "" });
    } else {
      pairs.push({
        key: decodeFormComponent(part.slice(0, eqIndex)),
        value: decodeFormComponent(part.slice(eqIndex + 1)),
      });
    }
  }
  return pairs;
}

export function buildQueryString(pairs: QueryPair[]): string {
  return pairs
    .filter((pair) => pair.key.length > 0)
    .map((pair) => `${encodeURIComponent(pair.key)}=${encodeURIComponent(pair.value)}`)
    .join("&");
}

const HTML_ENCODE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const HTML_NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  laquo: "«",
  raquo: "»",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
  euro: "€",
  pound: "£",
  yen: "¥",
  cent: "¢",
  times: "×",
  divide: "÷",
  plusmn: "±",
};

export function encodeHtmlEntities(input: string): string {
  return input.replace(/[&<>"']/g, (ch) => HTML_ENCODE_MAP[ch] ?? ch);
}

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const codePoint = Number.parseInt(entity.slice(2), 16);
      if (Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff) {
        return String.fromCodePoint(codePoint);
      }
      return full;
    }

    if (entity.startsWith("#")) {
      const codePoint = Number.parseInt(entity.slice(1), 10);
      if (Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff) {
        return String.fromCodePoint(codePoint);
      }
      return full;
    }

    const mapped = HTML_NAMED_ENTITIES[entity.toLowerCase()];
    return mapped !== undefined ? mapped : full;
  });
}

export const ENCODE_SAMPLES = {
  base64: "ByteSerix DevToolbox — sıfır telemetri, %100 lokal 🚀",
  url: "https://byteserix.dev/tools?q=json yaml&tag=local-first#preview",
  query: "https://api.byteserix.dev/v1/tools?category=security&sort=asc&tag=local+first&lang=tr",
  html: '<button data-role="copy" title="Copy &amp; paste">Run \'ls -la\' &gt; /dev/null</button>',
} as const;
