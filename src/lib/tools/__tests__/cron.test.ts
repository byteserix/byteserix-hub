import { describe, expect, it } from "vitest";
import {
  CRON_PRESETS,
  describeCron,
  getNextRuns,
  parseCron,
} from "@/lib/tools/cron";

describe("cron", () => {
  it("parses wildcards, ranges, steps, lists, and named months/weekdays", () => {
    const parsed = parseCron("10-30/5 9 1,15 JAN-MAR MON-FRI");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.parsed.minute.values).toEqual([10, 15, 20, 25, 30]);
    expect(parsed.parsed.hour.values).toEqual([9]);
    expect(parsed.parsed.dom.values).toEqual([1, 15]);
    expect(parsed.parsed.month.values).toEqual([1, 2, 3]);
    expect(parsed.parsed.dow.values).toEqual([1, 2, 3, 4, 5]);

    const sundaySeven = parseCron("0 0 * * 7");
    expect(sundaySeven.ok).toBe(true);
    if (sundaySeven.ok) expect(sundaySeven.parsed.dow.values).toEqual([0]);

    const rangeSeven = parseCron("0 0 * * 5-7");
    expect(rangeSeven.ok).toBe(true);
    if (rangeSeven.ok) expect(rangeSeven.parsed.dow.values).toEqual([0, 5, 6]);
  });

  it("generates clear human-readable descriptions", () => {
    expect(describeCron("* * * * *")).toBe("Every minute");
    expect(describeCron("*/15 * * * *")).toBe("Every 15 minutes");
    expect(describeCron("0 9 * * MON-FRI")).toBe("At 09:00 AM, Monday through Friday");
    expect(describeCron("30 14 1 * *")).toBe("At 02:30 PM, on the 1st of the month");
    expect(describeCron("invalid")).toMatch(/Invalid cron/i);
  });

  it("calculates accurate next runs and bounds impossible dates", () => {
    const from = new Date(2026, 11, 21, 10, 2, 30); // Mon Dec 21 2026 10:02:30 local
    const runs = getNextRuns("*/15 * * * *", 3, from);
    expect(runs).toHaveLength(3);
    expect(runs.map((d) => [d.getHours(), d.getMinutes()])).toEqual([
      [10, 15],
      [10, 30],
      [10, 45],
    ]);

    // Impossible date: February 30 never occurs.
    const impossible = getNextRuns("0 0 30 2 *", 3, from);
    expect(impossible).toEqual([]);

    expect(getNextRuns("0 0 * * *", 0, from)).toEqual([]);
  });

  it("rejects malformed cron expressions with field context", () => {
    expect(parseCron("").ok).toBe(false);
    expect(parseCron("* * * *").ok).toBe(false);

    const badMin = parseCron("60 * * * *");
    expect(badMin.ok).toBe(false);
    if (!badMin.ok) expect(badMin.field).toBe("minute");

    const badStep = parseCron("*/0 * * * *");
    expect(badStep.ok).toBe(false);

    const badRange = parseCron("20-10 * * * *");
    expect(badRange.ok).toBe(false);

    const badMonth = parseCron("0 0 1 FOO *");
    expect(badMonth.ok).toBe(false);
    if (!badMonth.ok) expect(badMonth.field).toBe("month");
  });

  it("validates all shipped presets", () => {
    expect(CRON_PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of CRON_PRESETS) {
      expect(parseCron(preset.expression).ok).toBe(true);
      expect(describeCron(preset.expression).length).toBeGreaterThan(0);
    }
  });
});
