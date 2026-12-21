export type ClaimStatus = "valid" | "expired" | "not-yet-valid" | "info";

export interface ClaimInfo {
  key: string;
  label: string;
  value: unknown;
  formatted: string;
  status: ClaimStatus;
  detail?: string;
}

export type JwtDecodeResult =
  | {
      ok: true;
      rawParts: [string, string, string];
      header: Record<string, unknown>;
      payload: Record<string, unknown>;
      signature: string;
      algorithm: string;
      claims: ClaimInfo[];
    }
  | { ok: false; error: string };

export interface JwtVerifyResult {
  ok: boolean;
  algorithm?: string;
  message: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

const HMAC_ALGORITHMS: Record<string, "SHA-256" | "SHA-384" | "SHA-512"> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

function bytesToBinaryString(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let result = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    result += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return result;
}

function normalizeBase64Url(input: string): string {
  const stripped = input.replace(/\s+/g, "");
  if (!/^[A-Za-z0-9_-]*={0,2}$/.test(stripped)) {
    throw new Error("Input contains invalid Base64URL characters.");
  }
  const base64 = stripped.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = base64.length % 4;
  if (remainder === 1) {
    throw new Error("Invalid Base64URL string length.");
  }
  return remainder === 0 ? base64 : base64 + "=".repeat(4 - remainder);
}

/**
 * Encodes a UTF-8 string or raw bytes into unpadded Base64URL (RFC 4648 §5).
 */
export function base64UrlEncode(input: string | Uint8Array): string {
  const bytes = typeof input === "string" ? textEncoder.encode(input) : input;
  return btoa(bytesToBinaryString(bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Decodes a Base64URL string into raw bytes.
 */
export function base64UrlDecodeBytes(input: string): Uint8Array<ArrayBuffer> {
  const padded = normalizeBase64Url(input);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * UTF-8 safe Base64URL decoder returning a string.
 */
export function base64UrlDecode(input: string): string {
  const bytes = base64UrlDecodeBytes(input);
  return textDecoder.decode(bytes);
}

function formatDelta(seconds: number): string {
  const abs = Math.abs(Math.round(seconds));
  if (abs < 60) return `${abs}s`;
  if (abs < 3600) {
    const mins = Math.floor(abs / 60);
    const secs = abs % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  if (abs < 86400) {
    const hours = Math.floor(abs / 3600);
    const mins = Math.floor((abs % 3600) / 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  const days = Math.floor(abs / 86400);
  const hours = Math.floor((abs % 86400) / 3600);
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}

function isJsonRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function analyzeClaims(payload: Record<string, unknown>, nowSec: number): ClaimInfo[] {
  const claims: ClaimInfo[] = [];

  if (typeof payload.iss === "string") {
    claims.push({
      key: "iss",
      label: "Issuer",
      value: payload.iss,
      formatted: payload.iss,
      status: "info",
    });
  }

  if (typeof payload.sub === "string") {
    claims.push({
      key: "sub",
      label: "Subject",
      value: payload.sub,
      formatted: payload.sub,
      status: "info",
    });
  }

  if (payload.aud !== undefined) {
    const audStr = Array.isArray(payload.aud)
      ? payload.aud.map(String).join(", ")
      : String(payload.aud);
    claims.push({
      key: "aud",
      label: "Audience",
      value: payload.aud,
      formatted: audStr,
      status: "info",
    });
  }

  if (typeof payload.jti === "string") {
    claims.push({
      key: "jti",
      label: "JWT ID",
      value: payload.jti,
      formatted: payload.jti,
      status: "info",
    });
  }

  if (typeof payload.iat === "number" && Number.isFinite(payload.iat)) {
    const date = new Date(payload.iat * 1000);
    const diff = nowSec - payload.iat;
    claims.push({
      key: "iat",
      label: "Issued At",
      value: payload.iat,
      formatted: date.toISOString(),
      status: diff < -60 ? "not-yet-valid" : "info",
      detail: diff >= 0 ? `Issued ${formatDelta(diff)} ago` : `Issued in ${formatDelta(diff)}`,
    });
  }

  if (typeof payload.nbf === "number" && Number.isFinite(payload.nbf)) {
    const date = new Date(payload.nbf * 1000);
    const valid = nowSec >= payload.nbf;
    claims.push({
      key: "nbf",
      label: "Not Before",
      value: payload.nbf,
      formatted: date.toISOString(),
      status: valid ? "valid" : "not-yet-valid",
      detail: valid
        ? `Active since ${formatDelta(nowSec - payload.nbf)} ago`
        : `Valid in ${formatDelta(payload.nbf - nowSec)}`,
    });
  }

  if (typeof payload.exp === "number" && Number.isFinite(payload.exp)) {
    const date = new Date(payload.exp * 1000);
    const expired = nowSec >= payload.exp;
    claims.push({
      key: "exp",
      label: "Expires At",
      value: payload.exp,
      formatted: date.toISOString(),
      status: expired ? "expired" : "valid",
      detail: expired
        ? `Expired ${formatDelta(nowSec - payload.exp)} ago`
        : `Expires in ${formatDelta(payload.exp - nowSec)}`,
    });
  }

  return claims;
}

export function decodeJwt(token: string, nowMs: number = Date.now()): JwtDecodeResult {
  const cleaned = token.trim().replace(/^Bearer\s+/i, "");
  if (!cleaned) {
    return { ok: false, error: "JWT input is empty." };
  }

  const parts = cleaned.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `Expected 3 dot-separated segments (header.payload.signature), received ${parts.length}.`,
    };
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart) {
    return { ok: false, error: "JWT header and payload segments must not be empty." };
  }

  let headerRaw: string;
  let payloadRaw: string;
  try {
    headerRaw = base64UrlDecode(headerPart);
  } catch (err) {
    return {
      ok: false,
      error: `Invalid Base64URL header: ${err instanceof Error ? err.message : "decode failed"}`,
    };
  }

  try {
    payloadRaw = base64UrlDecode(payloadPart);
  } catch (err) {
    return {
      ok: false,
      error: `Invalid Base64URL payload: ${err instanceof Error ? err.message : "decode failed"}`,
    };
  }

  let headerParsed: unknown;
  let payloadParsed: unknown;
  try {
    headerParsed = JSON.parse(headerRaw);
  } catch {
    return { ok: false, error: "JWT header is not valid JSON." };
  }

  try {
    payloadParsed = JSON.parse(payloadRaw);
  } catch {
    return { ok: false, error: "JWT payload is not valid JSON." };
  }

  if (!isJsonRecord(headerParsed)) {
    return { ok: false, error: "JWT header must be a JSON object." };
  }

  if (!isJsonRecord(payloadParsed)) {
    return { ok: false, error: "JWT payload must be a JSON object." };
  }

  const algorithm = typeof headerParsed.alg === "string" ? headerParsed.alg : "unknown";
  const claims = analyzeClaims(payloadParsed, Math.floor(nowMs / 1000));

  return {
    ok: true,
    rawParts: [headerPart, payloadPart, signaturePart],
    header: headerParsed,
    payload: payloadParsed,
    signature: signaturePart,
    algorithm,
    claims,
  };
}

/**
 * Verifies HS256, HS384, or HS512 JWT signatures using Web Crypto API.
 */
export async function verifyJwtHmac(token: string, secret: string): Promise<JwtVerifyResult> {
  const decoded = decodeJwt(token);
  if (!decoded.ok) {
    return { ok: false, message: decoded.error };
  }

  const hash = HMAC_ALGORITHMS[decoded.algorithm];
  if (!hash) {
    return {
      ok: false,
      algorithm: decoded.algorithm,
      message: `Unsupported algorithm "${decoded.algorithm}". Only HS256, HS384, and HS512 can be verified with a shared secret.`,
    };
  }

  if (!decoded.signature) {
    return {
      ok: false,
      algorithm: decoded.algorithm,
      message: "Token signature segment is empty.",
    };
  }

  if (!secret) {
    return {
      ok: false,
      algorithm: decoded.algorithm,
      message: "Enter a secret key to verify the HMAC signature.",
    };
  }

  let signatureBytes: Uint8Array<ArrayBuffer>;
  try {
    signatureBytes = base64UrlDecodeBytes(decoded.signature);
  } catch (err) {
    return {
      ok: false,
      algorithm: decoded.algorithm,
      message: `Signature is not valid Base64URL: ${err instanceof Error ? err.message : "decode failed"}`,
    };
  }

  try {
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      textEncoder.encode(secret),
      { name: "HMAC", hash: { name: hash } },
      false,
      ["verify"]
    );
    const signingInput = textEncoder.encode(`${decoded.rawParts[0]}.${decoded.rawParts[1]}`);
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      signingInput
    );

    return {
      ok: valid,
      algorithm: decoded.algorithm,
      message: valid
        ? `Signature verified (${decoded.algorithm}).`
        : `Signature mismatch for ${decoded.algorithm}.`,
    };
  } catch (err) {
    return {
      ok: false,
      algorithm: decoded.algorithm,
      message: `Verification error: ${err instanceof Error ? err.message : "unknown error"}`,
    };
  }
}

/**
 * Generates a real HS256-signed sample JWT for ByteSerix Hub testing.
 */
export async function createSampleJwt(
  secret: string = "byteserix-local-dev-secret"
): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    iss: "https://byteserix.dev",
    sub: "usr_byteserix_01",
    aud: ["byteserix-hub", "devtoolbox"],
    jti: "bxs-sample-0001",
    name: "ByteSerix Engineer",
    role: "maintainer",
    iat: nowSec,
    nbf: nowSec - 60,
    exp: nowSec + 3600 * 24,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"]
  );
  const sigBuffer = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(signingInput)
  );
  const encodedSig = base64UrlEncode(new Uint8Array(sigBuffer));
  return `${signingInput}.${encodedSig}`;
}
