import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMEZONES,
  formatRelativeTime,
  formatTimestampOutputs,
  parseTimestampInput,
} from "@/lib/tools/timestamp";

describe("timestamp", () => {
  it("auto-detects seconds, milliseconds, microseconds, ISO, and RFC inputs", () => {
    const sec = parseTimestampInput("1700000000");
    expect(sec.ok).toBe(true);
    if (sec.ok) {
      expect(sec.detectedUnit).toBe("seconds");
      expect(sec.date.getTime()).toBe(1_700_000_000_000);
    }

    const ms = parseTimestampInput("1700000000123");
    expect(ms.ok).toBe(true);
    if (ms.ok) {
      expect(ms.detectedUnit).toBe("milliseconds");
      expect(ms.date.getTime()).toBe(1_700_000_000_123);
    }

    const us = parseTimestampInput("1700000000123000");
    expect(us.ok).toBe(true);
    if (us.ok) {
      expect(us.detectedUnit).toBe("microseconds");
      expect(us.date.getTime()).toBe(1_700_000_000_123);
    }

    const iso = parseTimestampInput("2026-12-21T12:30:00Z");
    expect(iso.ok).toBe(true);
    if (iso.ok) {
      expect(iso.detectedUnit).toBe("iso");
      expect(iso.date.toISOString()).toBe("2026-12-21T12:30:00.000Z");
    }

    const rfc = parseTimestampInput("Mon, 21 Dec 2026 12:30:00 GMT");
    expect(rfc.ok).toBe(true);
    if (rfc.ok) {
      expect(rfc.detectedUnit).toBe("rfc");
      expect(rfc.date.toISOString()).toBe("2026-12-21T12:30:00.000Z");
    }

    const negative = parseTimestampInput("-86400");
    expect(negative.ok).toBe(true);
    if (negative.ok) {
      expect(negative.detectedUnit).toBe("seconds");
      expect(negative.date.toISOString()).toBe("1969-12-31T00:00:00.000Z");
    }
  });

  it("rejects empty, invalid, and out-of-range inputs", () => {
    expect(parseTimestampInput("").ok).toBe(false);
    expect(parseTimestampInput("not-a-date").ok).toBe(false);
    expect(parseTimestampInput("999999999999999999999").ok).toBe(false);
  });

  it("formats relative times cleanly", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    expect(formatRelativeTime(new Date("2026-12-21T11:55:00Z"), now)).toBe("5 minutes ago");
    expect(formatRelativeTime(new Date("2026-12-21T14:00:00Z"), now)).toBe("in 2 hours");
    expect(formatRelativeTime(new Date("2026-12-20T12:00:00Z"), now)).toBe("yesterday");
  });

  it("builds full timestamp outputs and timezone matrix", () => {
    const date = new Date("2026-12-21T12:30:00.000Z");
    const now = new Date("2026-12-21T12:00:00.000Z");
    const out = formatTimestampOutputs(date, now);

    expect(out.unixSeconds).toBe(Math.floor(date.getTime() / 1000));
    expect(out.unixMilliseconds).toBe(date.getTime());
    expect(out.unixMicroseconds).toBe(date.getTime() * 1000);
    expect(out.iso8601).toBe("2026-12-21T12:30:00.000Z");
    expect(out.utc).toBe("Mon, 21 Dec 2026 12:30:00 GMT");
    expect(out.rfc2822).toBe("Mon, 21 Dec 2026 12:30:00 +0000");
    expect(out.relative).toBe("in 30 minutes");
    expect(out.timezoneMatrix).toHaveLength(DEFAULT_TIMEZONES.length);
    expect(out.timezoneMatrix.find((z) => z.timeZone === "Europe/Istanbul")?.timePart).toBe("15:30:00");
    expect(out.timezoneMatrix.find((z) => z.timeZone === "Asia/Tokyo")?.timePart).toBe("21:30:00");
  });
});
