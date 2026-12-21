export type IdKind = "uuid-v4" | "uuid-v7" | "ulid";

export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export type PasswordStrength = "weak" | "fair" | "strong" | "very-strong";

export interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export interface GeneratedPassword {
  value: string;
  entropyBits: number;
  strength: PasswordStrength;
}

const textEncoder = new TextEncoder();

const CROCKFORD_BASE32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const UPPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz";
const DIGIT_CHARS = "0123456789";
const SYMBOL_CHARS = "!@#$%^&*()-_=+[]{}|;:,.<>?/~";
const AMBIGUOUS_REGEX = /[0O1lI|`'"]/g;

function getRandomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(length);
  const bytes = new Uint8Array(buffer);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function formatUuidBytes(bytes: Uint8Array): string {
  const hex = bytesToHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/**
 * Generates an RFC 9562 UUID v4 using Web Crypto CSPRNG.
 */
export function generateUuidV4(): string {
  if (typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = getRandomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10
  return formatUuidBytes(bytes);
}

let lastV7Ms = -1;
let lastV7RandA = 0;

/**
 * Generates an RFC 9562 UUID v7 with a 48-bit Unix millisecond timestamp and
 * monotonic rand_a increment when called multiple times within the same ms.
 */
export function generateUuidV7(nowMs?: number): string {
  const useMonotonic = nowMs === undefined;
  const ts = Math.max(0, Math.floor(nowMs ?? Date.now()));
  const bytes = getRandomBytes(16);

  let randA = ((bytes[6] & 0x0f) << 8) | bytes[7];
  if (useMonotonic) {
    if (ts === lastV7Ms) {
      randA = (lastV7RandA + 1) & 0x0fff;
    }
    lastV7Ms = ts;
    lastV7RandA = randA;
  }

  // Write 48-bit big-endian Unix timestamp in ms.
  const tsBig = BigInt(ts);
  bytes[0] = Number((tsBig >> 40n) & 0xffn);
  bytes[1] = Number((tsBig >> 32n) & 0xffn);
  bytes[2] = Number((tsBig >> 24n) & 0xffn);
  bytes[3] = Number((tsBig >> 16n) & 0xffn);
  bytes[4] = Number((tsBig >> 8n) & 0xffn);
  bytes[5] = Number(tsBig & 0xffn);

  // Version 7 + 12-bit rand_a.
  bytes[6] = 0x70 | ((randA >> 8) & 0x0f);
  bytes[7] = randA & 0xff;

  // Variant 10.
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return formatUuidBytes(bytes);
}

let lastUlidMs = -1;
let lastUlidRandom: Uint8Array | null = null;

function encodeUlidTime(nowMs: number): string {
  let time = Math.max(0, Math.floor(nowMs));
  const chars = new Array<string>(10);
  for (let i = 9; i >= 0; i--) {
    const mod = time % 32;
    chars[i] = CROCKFORD_BASE32[mod];
    time = Math.floor(time / 32);
  }
  return chars.join("");
}

function encodeUlidRandom(randBytes: Uint8Array): string {
  // 10 random bytes = 80 bits -> 16 Crockford Base32 characters.
  let value = 0n;
  for (let i = 0; i < 10; i++) {
    value = (value << 8n) | BigInt(randBytes[i]);
  }
  const chars = new Array<string>(16);
  for (let i = 15; i >= 0; i--) {
    chars[i] = CROCKFORD_BASE32[Number(value & 31n)];
    value >>= 5n;
  }
  return chars.join("");
}

function incrementBytes(bytes: Uint8Array): void {
  for (let i = bytes.length - 1; i >= 0; i--) {
    if (bytes[i] < 255) {
      bytes[i] += 1;
      return;
    }
    bytes[i] = 0;
  }
}

/**
 * Generates a 26-character Crockford Base32 ULID (48-bit ms timestamp + 80-bit CSPRNG).
 */
export function generateUlid(nowMs?: number): string {
  const useMonotonic = nowMs === undefined;
  const ts = Math.max(0, Math.floor(nowMs ?? Date.now()));
  let randBytes: Uint8Array;

  if (useMonotonic && ts === lastUlidMs && lastUlidRandom) {
    randBytes = new Uint8Array(lastUlidRandom);
    incrementBytes(randBytes);
    lastUlidRandom = randBytes;
  } else {
    randBytes = getRandomBytes(10);
    if (useMonotonic) {
      lastUlidMs = ts;
      lastUlidRandom = new Uint8Array(randBytes);
    }
  }

  return `${encodeUlidTime(ts)}${encodeUlidRandom(randBytes)}`;
}

export function generateBatch(kind: IdKind, count: number): string[] {
  const safeCount = Math.max(1, Math.min(1000, Math.floor(count)));
  const out: string[] = [];
  for (let i = 0; i < safeCount; i++) {
    if (kind === "uuid-v4") out.push(generateUuidV4());
    else if (kind === "uuid-v7") out.push(generateUuidV7());
    else out.push(generateUlid());
  }
  return out;
}

export async function computeHash(
  input: string,
  algorithm: HashAlgorithm
): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest(
    algorithm,
    textEncoder.encode(input)
  );
  return bytesToHex(new Uint8Array(digest));
}

export async function computeHmacSha256(
  input: string,
  secret: string
): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(input)
  );
  return bytesToHex(new Uint8Array(sig));
}

/**
 * Constant-time digest comparison using UTF-8 byte XOR accumulation.
 */
export function compareDigestsConstantTime(a: string, b: string): boolean {
  const aBytes = textEncoder.encode(a.trim().toLowerCase());
  const bBytes = textEncoder.encode(b.trim().toLowerCase());
  const maxLen = Math.max(aBytes.length, bBytes.length);
  if (maxLen === 0) return false;

  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    const ba = i < aBytes.length ? aBytes[i] : 0;
    const bb = i < bBytes.length ? bBytes[i] : 0;
    diff |= ba ^ bb;
  }
  return diff === 0;
}

/**
 * Returns a uniformly distributed integer in [0, max) via rejection sampling
 * so generated passwords have zero modulo bias.
 */
function randomIntUnbiased(max: number): number {
  if (max <= 1) return 0;
  const range = 0x100000000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  while (true) {
    globalThis.crypto.getRandomValues(buf);
    if (buf[0] < limit) {
      return buf[0] % max;
    }
  }
}

function classifyStrength(entropyBits: number): PasswordStrength {
  if (entropyBits < 45) return "weak";
  if (entropyBits < 65) return "fair";
  if (entropyBits < 90) return "strong";
  return "very-strong";
}

export function generatePassword(options: PasswordOptions): GeneratedPassword {
  const length = Math.max(4, Math.min(256, Math.floor(options.length)));

  const pools: string[] = [];
  const filterPool = (chars: string): string =>
    options.excludeAmbiguous ? chars.replace(AMBIGUOUS_REGEX, "") : chars;

  if (options.upper) pools.push(filterPool(UPPER_CHARS));
  if (options.lower) pools.push(filterPool(LOWER_CHARS));
  if (options.digits) pools.push(filterPool(DIGIT_CHARS));
  if (options.symbols) pools.push(filterPool(SYMBOL_CHARS));

  const validPools = pools.filter((p) => p.length > 0);
  if (validPools.length === 0) {
    throw new Error("Enable at least one character set to generate a password.");
  }

  const combinedPool = validPools.join("");
  const chars: string[] = [];

  // Ensure each enabled character class appears at least once when length permits.
  if (length >= validPools.length) {
    for (const pool of validPools) {
      chars.push(pool[randomIntUnbiased(pool.length)]);
    }
  }

  while (chars.length < length) {
    chars.push(combinedPool[randomIntUnbiased(combinedPool.length)]);
  }

  // Fisher-Yates shuffle with unbiased CSPRNG.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIntUnbiased(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  const entropyBits = Math.round(length * Math.log2(combinedPool.length) * 10) / 10;
  return {
    value: chars.join(""),
    entropyBits,
    strength: classifyStrength(entropyBits),
  };
}
