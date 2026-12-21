export type TimestampUnit = "seconds" | "milliseconds" | "microseconds" | "iso" | "rfc";

export type TimestampParseResult =
  | { ok: true; date: Date; detectedUnit: TimestampUnit }
  | { ok: false; error: string };

export interface TimezoneOption {
  label: string;
  timeZone: string;
}

export interface TimezoneEntry {
  label: string;
  timeZone: string;
  formatted: string;
  datePart: string;
  timePart: string;
  offset: string;
}

export interface TimestampOutputs {
  unixSeconds: number;
  unixMilliseconds: number;
  unixMicroseconds: number;
  iso8601: string;
  utc: string;
  rfc2822: string;
  local: string;
  relative: string;
  timezoneMatrix: TimezoneEntry[];
}

export const DEFAULT_TIMEZONES: TimezoneOption[] = [
  { label: "UTC", timeZone: "UTC" },
  { label: "Istanbul", timeZone: "Europe/Istanbul" },
  { label: "London", timeZone: "Europe/London" },
  { label: "Berlin", timeZone: "Europe/Berlin" },
  { label: "New York", timeZone: "America/New_York" },
  { label: "Los Angeles", timeZone: "America/Los_Angeles" },
  { label: "Tokyo", timeZone: "Asia/Tokyo" },
];

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}([T\s]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/i;

export function parseTimestampInput(raw: string): TimestampParseResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Timestamp input is empty." };
  }

  // Numeric Unix epoch (seconds, milliseconds, or microseconds; supports negative & fractional).
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { ok: false, error: "Numeric timestamp is out of range." };
    }

    const abs = Math.abs(num);
    let detectedUnit: "seconds" | "milliseconds" | "microseconds";
    let ms: number;

    if (abs >= 1e14) {
      detectedUnit = "microseconds";
      ms = num / 1000;
    } else if (abs >= 1e11) {
      detectedUnit = "milliseconds";
      ms = num;
    } else {
      detectedUnit = "seconds";
      ms = num * 1000;
    }

    const date = new Date(ms);
    if (!Number.isFinite(date.getTime())) {
      return { ok: false, error: "Timestamp resolves outside the valid JavaScript Date range." };
    }

    return { ok: true, date, detectedUnit };
  }

  // ISO 8601 or RFC 2822 / general date string.
  const isIso = ISO_PATTERN.test(trimmed);
  const parsedMs = Date.parse(trimmed);
  if (!Number.isFinite(parsedMs)) {
    return {
      ok: false,
      error: "Unrecognized format. Enter a Unix epoch (s/ms/µs), ISO 8601, or RFC 2822 date.",
    };
  }

  return {
    ok: true,
    date: new Date(parsedMs),
    detectedUnit: isIso ? "iso" : "rfc",
  };
}

export function formatRelativeTime(date: Date, now: Date = new Date()): string {
  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diffSeconds);

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (abs < 60) {
    return rtf.format(diffSeconds, "second");
  }
  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) {
    return rtf.format(diffMinutes, "minute");
  }
  const diffHours = Math.round(diffSeconds / 3600);
  if (Math.abs(diffHours) < 24) {
    return rtf.format(diffHours, "hour");
  }
  const diffDays = Math.round(diffSeconds / 86400);
  if (Math.abs(diffDays) < 30) {
    return rtf.format(diffDays, "day");
  }
  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) {
    return rtf.format(diffMonths, "month");
  }
  const diffYears = Math.round(diffDays / 365);
  return rtf.format(diffYears, "year");
}

function getTimezoneEntry(date: Date, option: TimezoneOption): TimezoneEntry {
  const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: option.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const timeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: option.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const offsetFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: option.timeZone,
    timeZoneName: "shortOffset",
  });

  const datePart = dateFormatter.format(date);
  const timePart = timeFormatter.format(date);
  const offsetPart =
    offsetFormatter.formatToParts(date).find((p) => p.type === "timeZoneName")?.value ??
    option.timeZone;

  return {
    label: option.label,
    timeZone: option.timeZone,
    datePart,
    timePart,
    offset: offsetPart,
    formatted: `${datePart} ${timePart} ${offsetPart}`,
  };
}

const RFC_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const RFC_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatRfc2822Utc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${RFC_DAYS[date.getUTCDay()]}, ${pad(date.getUTCDate())} ${RFC_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())} +0000`;
}

export function formatTimestampOutputs(
  date: Date,
  now: Date = new Date()
): TimestampOutputs {
  const ms = date.getTime();
  const localFormatter = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "shortOffset",
  });

  return {
    unixSeconds: Math.floor(ms / 1000),
    unixMilliseconds: ms,
    unixMicroseconds: ms * 1000,
    iso8601: date.toISOString(),
    utc: date.toUTCString(),
    rfc2822: formatRfc2822Utc(date),
    local: localFormatter.format(date),
    relative: formatRelativeTime(date, now),
    timezoneMatrix: DEFAULT_TIMEZONES.map((tz) => getTimezoneEntry(date, tz)),
  };
}
