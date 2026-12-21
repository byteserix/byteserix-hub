import { describe, expect, it } from "vitest";
import {
  base64UrlDecode,
  base64UrlEncode,
  createSampleJwt,
  decodeJwt,
  verifyJwtHmac,
} from "@/lib/tools/jwt";

describe("jwt", () => {
  it("encodes and decodes UTF-8 Base64URL without padding", () => {
    const input = "ByteSerix çğıöşü 🚀 +/=";
    const encoded = base64UrlEncode(input);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(base64UrlDecode(encoded)).toBe(input);
  });

  it("creates, decodes, and verifies a sample HS256 JWT", async () => {
    const token = await createSampleJwt("my-secret");
    const decoded = decodeJwt(token);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.algorithm).toBe("HS256");
    expect(decoded.header.typ).toBe("JWT");
    expect(decoded.payload.iss).toBe("https://byteserix.dev");
    expect(decoded.claims.find((c) => c.key === "exp")?.status).toBe("valid");
    expect(decoded.claims.find((c) => c.key === "nbf")?.status).toBe("valid");
    expect(decoded.claims.find((c) => c.key === "aud")?.formatted).toBe("byteserix-hub, devtoolbox");

    const okVerify = await verifyJwtHmac(token, "my-secret");
    expect(okVerify.ok).toBe(true);
    expect(okVerify.algorithm).toBe("HS256");

    const badVerify = await verifyJwtHmac(token, "wrong-secret");
    expect(badVerify.ok).toBe(false);
  });

  it("strips Bearer prefix and classifies expired/not-yet-valid claims deterministically", async () => {
    const token = await createSampleJwt("secret");
    const decoded = decodeJwt(`Bearer ${token}`);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    const exp = decoded.payload.exp as number;
    const nbf = decoded.payload.nbf as number;

    const afterExp = decodeJwt(token, (exp + 120) * 1000);
    expect(afterExp.ok).toBe(true);
    if (afterExp.ok) {
      expect(afterExp.claims.find((c) => c.key === "exp")?.status).toBe("expired");
    }

    const beforeNbf = decodeJwt(token, (nbf - 120) * 1000);
    expect(beforeNbf.ok).toBe(true);
    if (beforeNbf.ok) {
      expect(beforeNbf.claims.find((c) => c.key === "nbf")?.status).toBe("not-yet-valid");
    }
  });

  it("supports HS384 and HS512 verification", async () => {
    for (const [alg, hash] of [
      ["HS384", "SHA-384"],
      ["HS512", "SHA-512"],
    ] as const) {
      const header = base64UrlEncode(JSON.stringify({ alg, typ: "JWT" }));
      const payload = base64UrlEncode(JSON.stringify({ sub: "user-1", note: "ıiğş" }));
      const signingInput = `${header}.${payload}`;
      const key = await globalThis.crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode("test-key"),
        { name: "HMAC", hash: { name: hash } },
        false,
        ["sign"]
      );
      const sig = await globalThis.crypto.subtle.sign(
        "HMAC",
        key,
        new TextEncoder().encode(signingInput)
      );
      const token = `${signingInput}.${base64UrlEncode(new Uint8Array(sig))}`;
      const res = await verifyJwtHmac(token, "test-key");
      expect(res.ok).toBe(true);
      expect(res.algorithm).toBe(alg);
    }
  });

  it("rejects malformed tokens and unsupported algorithms cleanly", async () => {
    expect(decodeJwt("").ok).toBe(false);
    expect(decodeJwt("a.b").ok).toBe(false);
    expect(decodeJwt("!!!.bbb.ccc").ok).toBe(false);
    expect(decodeJwt(`${base64UrlEncode("not-json")}.${base64UrlEncode("{}")}.sig`).ok).toBe(false);
    expect(decodeJwt(`${base64UrlEncode("[]")}.${base64UrlEncode("{}")}.sig`).ok).toBe(false);

    const rsToken = `${base64UrlEncode('{"alg":"RS256"}')}.${base64UrlEncode('{"sub":"1"}')}.abc`;
    const verify = await verifyJwtHmac(rsToken, "secret");
    expect(verify.ok).toBe(false);
    expect(verify.message).toMatch(/unsupported algorithm/i);
  });
});
