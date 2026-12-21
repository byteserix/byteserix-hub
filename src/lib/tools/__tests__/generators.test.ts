import { describe, expect, it } from "vitest";
import {
  compareDigestsConstantTime,
  computeHash,
  computeHmacSha256,
  generateBatch,
  generatePassword,
  generateUlid,
  generateUuidV4,
  generateUuidV7,
} from "@/lib/tools/generators";

describe("generators", () => {
  it("generates valid UUID v4, UUID v7, and ULID values", () => {
    const v4 = generateUuidV4();
    expect(v4).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);

    const v7a = generateUuidV7(1_700_000_000_000);
    const v7b = generateUuidV7(1_700_000_001_000);
    expect(v7a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(v7b > v7a).toBe(true);

    const ulidA = generateUlid(1_700_000_000_000);
    const ulidB = generateUlid(1_700_000_001_000);
    expect(ulidA).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
    expect(ulidB > ulidA).toBe(true);
  });

  it("generates monotonic UUID v7 and ULID batches", () => {
    const v7Batch = generateBatch("uuid-v7", 25);
    expect(v7Batch).toHaveLength(25);
    expect(new Set(v7Batch).size).toBe(25);
    for (let i = 1; i < v7Batch.length; i++) {
      expect(v7Batch[i] > v7Batch[i - 1]).toBe(true);
    }

    const ulidBatch = generateBatch("ulid", 25);
    expect(ulidBatch).toHaveLength(25);
    expect(new Set(ulidBatch).size).toBe(25);
    for (let i = 1; i < ulidBatch.length; i++) {
      expect(ulidBatch[i] > ulidBatch[i - 1]).toBe(true);
    }

    expect(generateBatch("uuid-v4", 0)).toHaveLength(1);
  });

  it("computes known SHA and HMAC-SHA256 digests and compares in constant time", async () => {
    expect(await computeHash("abc", "SHA-256")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    expect(await computeHash("", "SHA-1")).toBe("da39a3ee5e6b4b0d3255bfef95601890afd80709");

    const hmac = await computeHmacSha256("payload", "secret");
    expect(hmac).toMatch(/^[0-9a-f]{64}$/);
    expect(compareDigestsConstantTime(hmac, hmac.toUpperCase())).toBe(true);
    expect(compareDigestsConstantTime(hmac, hmac.slice(0, -1) + "0")).toBe(false);
    expect(compareDigestsConstantTime("", "")).toBe(false);
  });

  it("generates CSPRNG passwords with requested sets and entropy", () => {
    const pw = generatePassword({
      length: 20,
      upper: true,
      lower: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: true,
    });
    expect(pw.value).toHaveLength(20);
    expect(pw.value).not.toMatch(/[0O1lI|`'"]/);
    expect(pw.value).toMatch(/[A-Z]/);
    expect(pw.value).toMatch(/[a-z]/);
    expect(pw.value).toMatch(/[0-9]/);
    expect(pw.entropyBits).toBeGreaterThan(90);
    expect(pw.strength).toBe("very-strong");

    expect(() =>
      generatePassword({
        length: 12,
        upper: false,
        lower: false,
        digits: false,
        symbols: false,
        excludeAmbiguous: false,
      })
    ).toThrow(/at least one character set/i);
  });
});
