export type CronFieldName = "minute" | "hour" | "dom" | "month" | "dow";

export interface ParsedCronField {
  name: CronFieldName;
  raw: string;
  values: number[];
  isWildcard: boolean;
}

export interface ParsedCron {
  expression: string;
  minute: ParsedCronField;
  hour: ParsedCronField;
  dom: ParsedCronField;
  month: ParsedCronField;
  dow: ParsedCronField;
}

export type CronParseResult =
  | { ok: true; parsed: ParsedCron }
  | { ok: false; error: string; field?: CronFieldName };

export interface CronPreset {
  id: string;
  label: string;
  expression: string;
  description: string;
}

interface FieldSpec {
  name: CronFieldName;
  label: string;
  min: number;
  max: number;
  names?: Record<string, number>;
  allowSevenAsSunday?: boolean;
}

const MONTH_NAMES: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

const DOW_NAMES: Record<string, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

const MONTH_LABELS = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DOW_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const FIELD_SPECS: FieldSpec[] = [
  { name: "minute", label: "Minute", min: 0, max: 59 },
  { name: "hour", label: "Hour", min: 0, max: 23 },
  { name: "dom", label: "Day of month", min: 1, max: 31 },
  { name: "month", label: "Month", min: 1, max: 12, names: MONTH_NAMES },
  {
    name: "dow",
    label: "Day of week",
    min: 0,
    max: 6,
    names: DOW_NAMES,
    allowSevenAsSunday: true,
  },
];

function parseAtom(raw: string, spec: FieldSpec): number | null {
  const upper = raw.toUpperCase();
  if (spec.names && upper in spec.names) {
    return spec.names[upper];
  }
  if (!/^\d+$/.test(upper)) return null;
  const num = Number(upper);
  if (spec.allowSevenAsSunday && num === 7) return 0;
  if (num < spec.min || num > spec.max) return null;
  return num;
}

function parseField(raw: string, spec: FieldSpec): { ok: true; field: ParsedCronField } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: `${spec.label} field is empty.` };
  }

  const valueSet = new Set<number>();
  const parts = trimmed.split(",");

  for (const part of parts) {
    if (!part) {
      return { ok: false, error: `Invalid empty list entry in ${spec.label} field ("${trimmed}").` };
    }

    const slashParts = part.split("/");
    if (slashParts.length > 2) {
      return { ok: false, error: `Invalid step syntax "${part}" in ${spec.label} field.` };
    }

    const rangeToken = slashParts[0];
    let step = 1;
    if (slashParts.length === 2) {
      if (!/^\d+$/.test(slashParts[1])) {
        return { ok: false, error: `Invalid step value "${slashParts[1]}" in ${spec.label} field.` };
      }
      step = Number(slashParts[1]);
      if (step <= 0) {
        return { ok: false, error: `Step value must be >= 1 in ${spec.label} field.` };
      }
    }

    if (rangeToken === "*") {
      for (let v = spec.min; v <= spec.max; v += step) {
        valueSet.add(v);
      }
      continue;
    }

    const dashParts = rangeToken.split("-");
    if (dashParts.length === 2) {
      const startRaw = dashParts[0].toUpperCase();
      const endRaw = dashParts[1].toUpperCase();
      const start = parseAtom(startRaw, spec);
      // Preserve 7 as upper bound in ranges like 5-7 before normalizing 7 -> 0.
      const end =
        spec.allowSevenAsSunday && endRaw === "7"
          ? 7
          : parseAtom(endRaw, spec);

      if (start === null || end === null) {
        return { ok: false, error: `Invalid range "${rangeToken}" in ${spec.label} field.` };
      }
      if (start > end) {
        return {
          ok: false,
          error: `Range start (${start}) exceeds end (${end}) in ${spec.label} field.`,
        };
      }
      for (let v = start; v <= end; v += step) {
        valueSet.add(spec.allowSevenAsSunday && v === 7 ? 0 : v);
      }
      continue;
    }

    if (dashParts.length === 1) {
      const start = parseAtom(rangeToken, spec);
      if (start === null) {
        return {
          ok: false,
          error: `Invalid value "${rangeToken}" in ${spec.label} field (expected ${spec.min}-${spec.max}).`,
        };
      }
      if (slashParts.length === 2) {
        for (let v = start; v <= spec.max; v += step) {
          valueSet.add(v);
        }
      } else {
        valueSet.add(start);
      }
      continue;
    }

    return { ok: false, error: `Invalid range syntax "${rangeToken}" in ${spec.label} field.` };
  }

  const values = Array.from(valueSet).sort((a, b) => a - b);
  return {
    ok: true,
    field: {
      name: spec.name,
      raw: trimmed,
      values,
      isWildcard: trimmed === "*",
    },
  };
}

export function parseCron(expr: string): CronParseResult {
  const normalized = expr.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return { ok: false, error: "Cron expression is empty." };
  }

  const tokens = normalized.split(" ");
  if (tokens.length !== 5) {
    return {
      ok: false,
      error: `Expected 5 fields (minute hour day month weekday), received ${tokens.length}.`,
    };
  }

  const fields: Partial<Record<CronFieldName, ParsedCronField>> = {};
  for (let i = 0; i < FIELD_SPECS.length; i++) {
    const spec = FIELD_SPECS[i];
    const parsed = parseField(tokens[i], spec);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error, field: spec.name };
    }
    fields[spec.name] = parsed.field;
  }

  return {
    ok: true,
    parsed: {
      expression: normalized,
      minute: fields.minute!,
      hour: fields.hour!,
      dom: fields.dom!,
      month: fields.month!,
      dow: fields.dow!,
    },
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatTime12(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${pad2(h12)}:${pad2(minute)} ${period}`;
}

function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function isContiguous(values: number[]): boolean {
  if (values.length < 2) return false;
  for (let i = 1; i < values.length; i++) {
    if (values[i] !== values[i - 1] + 1) return false;
  }
  return true;
}

function describeDow(field: ParsedCronField): string {
  if (field.isWildcard) return "";
  const vals = field.values;
  if (vals.length === 5 && vals.every((v, i) => v === i + 1)) {
    return "Monday through Friday";
  }
  if (vals.length === 2 && vals[0] === 0 && vals[1] === 6) {
    return "on Saturday and Sunday";
  }
  if (vals.length === 1) {
    return `on ${DOW_LABELS[vals[0]]}`;
  }
  if (vals.length >= 3 && isContiguous(vals)) {
    return `${DOW_LABELS[vals[0]]} through ${DOW_LABELS[vals[vals.length - 1]]}`;
  }
  return `on ${vals.map((v) => DOW_LABELS[v]).join(", ")}`;
}

function describeMonth(field: ParsedCronField): string {
  if (field.isWildcard) return "";
  const vals = field.values;
  if (vals.length === 1) return `in ${MONTH_LABELS[vals[0]]}`;
  if (vals.length >= 3 && isContiguous(vals)) {
    return `from ${MONTH_LABELS[vals[0]]} through ${MONTH_LABELS[vals[vals.length - 1]]}`;
  }
  return `in ${vals.map((v) => MONTH_LABELS[v]).join(", ")}`;
}

function describeDom(field: ParsedCronField): string {
  if (field.isWildcard) return "";
  const vals = field.values;
  if (vals.length === 1) return `on the ${formatOrdinal(vals[0])} of the month`;
  return `on day ${vals.join(", ")} of the month`;
}

export function describeCron(expr: string): string {
  const result = parseCron(expr);
  if (!result.ok) return `Invalid cron: ${result.error}`;

  const { minute, hour, dom, month, dow } = result.parsed;
  const parts: string[] = [];

  if (minute.isWildcard && hour.isWildcard) {
    parts.push("Every minute");
  } else if (/^\*\/(\d+)$/.test(minute.raw) && hour.isWildcard) {
    const step = minute.raw.split("/")[1];
    parts.push(step === "1" ? "Every minute" : `Every ${step} minutes`);
  } else if (minute.values.length === 1 && /^\*\/(\d+)$/.test(hour.raw)) {
    const step = hour.raw.split("/")[1];
    const min = minute.values[0];
    parts.push(
      min === 0
        ? `Every ${step} hours`
        : `At minute ${pad2(min)}, every ${step} hours`
    );
  } else if (minute.values.length === 1 && hour.isWildcard) {
    const min = minute.values[0];
    parts.push(min === 0 ? "Every hour" : `At minute ${pad2(min)} past every hour`);
  } else if (minute.values.length === 1 && hour.values.length === 1) {
    parts.push(`At ${formatTime12(hour.values[0], minute.values[0])}`);
  } else if (minute.values.length === 1 && hour.values.length > 1) {
    const times = hour.values.map((h) => formatTime12(h, minute.values[0]));
    parts.push(
      times.length <= 4
        ? `At ${times.join(", ")}`
        : `At minute ${pad2(minute.values[0])} past hours ${hour.raw}`
    );
  } else if (/^\*\/(\d+)$/.test(minute.raw) && hour.values.length > 0) {
    const step = minute.raw.split("/")[1];
    parts.push(`Every ${step} minutes during hour ${hour.raw}`);
  } else {
    parts.push(`At minute ${minute.raw}, hour ${hour.raw}`);
  }

  const domText = describeDom(dom);
  const dowText = describeDow(dow);
  const monthText = describeMonth(month);

  if (domText && dowText) {
    parts.push(`${domText} and ${dowText}`);
  } else if (domText) {
    parts.push(domText);
  } else if (dowText) {
    parts.push(dowText);
  }

  if (monthText) {
    parts.push(monthText);
  }

  return parts.join(", ");
}

/**
 * Calculates the next `count` execution times after `fromDate` using standard
 * Vixie cron semantics (when both dom and dow are restricted, either matches).
 * Bounded to prevent infinite loops on impossible dates like Feb 30.
 */
export function getNextRuns(
  expr: string,
  count: number = 5,
  fromDate: Date = new Date()
): Date[] {
  if (count <= 0) return [];
  const parsedResult = parseCron(expr);
  if (!parsedResult.ok) return [];

  const { minute, hour, dom, month, dow } = parsedResult.parsed;
  const minuteSet = new Set(minute.values);
  const hourSet = new Set(hour.values);
  const domSet = new Set(dom.values);
  const monthSet = new Set(month.values);
  const dowSet = new Set(dow.values);

  const runs: Date[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const maxYear = cursor.getFullYear() + 8;
  let iterations = 0;
  const maxIterations = 250_000;

  while (runs.length < count && cursor.getFullYear() <= maxYear && iterations < maxIterations) {
    iterations++;

    const currentMonth = cursor.getMonth() + 1;
    if (!monthSet.has(currentMonth)) {
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    const domMatch = domSet.has(cursor.getDate());
    const dowMatch = dowSet.has(cursor.getDay());
    const dayMatches =
      dom.isWildcard && dow.isWildcard
        ? true
        : dom.isWildcard
          ? dowMatch
          : dow.isWildcard
            ? domMatch
            : domMatch || dowMatch;

    if (!dayMatches) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    if (!hourSet.has(cursor.getHours())) {
      cursor.setHours(cursor.getHours() + 1, 0, 0, 0);
      continue;
    }

    if (!minuteSet.has(cursor.getMinutes())) {
      cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
      continue;
    }

    runs.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
  }

  return runs;
}

export const CRON_PRESETS: CronPreset[] = [
  {
    id: "every-minute",
    label: "Every minute",
    expression: "* * * * *",
    description: "Health checks or local dev polling",
  },
  {
    id: "every-15m",
    label: "Every 15 min",
    expression: "*/15 * * * *",
    description: "Sync queues or scrape metrics",
  },
  {
    id: "hourly",
    label: "Hourly",
    expression: "0 * * * *",
    description: "Top of every hour cache refresh",
  },
  {
    id: "weekday-morning",
    label: "Weekdays 09:00",
    expression: "0 9 * * MON-FRI",
    description: "Daily standup digest or build report",
  },
  {
    id: "nightly-backup",
    label: "Nightly 02:30",
    expression: "30 2 * * *",
    description: "Off-peak database snapshot",
  },
  {
    id: "weekly-monday",
    label: "Mondays 08:00",
    expression: "0 8 * * 1",
    description: "Weekly analytics summary",
  },
  {
    id: "monthly-first",
    label: "Monthly 1st",
    expression: "0 0 1 * *",
    description: "Billing rollup & log rotation",
  },
  {
    id: "business-hours",
    label: "Business hrs /30m",
    expression: "*/30 9-17 * * 1-5",
    description: "Every 30m during weekday work hours",
  },
];
