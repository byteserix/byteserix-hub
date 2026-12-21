"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import {
  ActionButton,
  CopyButton,
  MonoBadge,
  NoticeBanner,
  Pane,
  PaneHeader,
  StatPill,
  ToolShell,
  type BadgeTone,
} from "@/components/ui/Primitives";
import {
  DEFAULT_TIMEZONES,
  formatTimestampOutputs,
  parseTimestampInput,
  type TimestampUnit,
} from "@/lib/tools/timestamp";
import { getToolBySlug } from "@/lib/tools/registry";

const SAMPLE_TIMESTAMP = "1735689600";

const UNIT_BADGE: Record<TimestampUnit, { label: string; tone: BadgeTone }> = {
  seconds: { label: "Seconds (s)", tone: "accent" },
  milliseconds: { label: "Milliseconds (ms)", tone: "info" },
  microseconds: { label: "Microseconds (µs)", tone: "info" },
  iso: { label: "ISO 8601", tone: "ok" },
  rfc: { label: "RFC 2822", tone: "warn" },
};

const QUICK_PRESETS: { label: string; value: string }[] = [
  { label: "Epoch s", value: "1735689600" },
  { label: "Epoch ms", value: "1735689600000" },
  { label: "Epoch µs", value: "1735689600000000" },
  { label: "ISO 8601", value: "2025-01-01T00:00:00.000Z" },
  { label: "RFC 2822", value: "Wed, 01 Jan 2025 00:00:00 +0000" },
];

export function TimestampTool() {
  const tool = getToolBySlug("timestamp")!;
  const [input, setInput] = useState<string>(SAMPLE_TIMESTAMP);
  const [live, setLive] = useState<boolean>(false);
  const [referenceNow, setReferenceNow] = useState<Date | null>(null);

  // Set client clock after mount so SSR and initial hydration always agree.
  useEffect(() => {
    setReferenceNow(new Date());
  }, []);

  // Optional live ticking clock updating every second with full cleanup.
  useEffect(() => {
    if (!live) return;
    const tick = () => {
      const now = new Date();
      setReferenceNow(now);
      setInput(String(Math.floor(now.getTime() / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [live]);

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    return parseTimestampInput(input);
  }, [input]);

  const outputs = useMemo(() => {
    if (!parsed || !parsed.ok || !referenceNow) return null;
    return formatTimestampOutputs(parsed.date, referenceNow);
  }, [parsed, referenceNow]);

  const handleSetNow = () => {
    const now = new Date();
    setLive(false);
    setReferenceNow(now);
    setInput(String(Math.floor(now.getTime() / 1000)));
  };

  const handleToggleLive = () => {
    setLive((prev) => !prev);
  };

  const handleInputChange = (value: string) => {
    if (live) setLive(false);
    setInput(value);
  };

  const handleLoadSample = () => {
    setLive(false);
    setInput(SAMPLE_TIMESTAMP);
  };

  const handleClear = () => {
    setLive(false);
    setInput("");
  };

  const unitMeta = parsed && parsed.ok ? UNIT_BADGE[parsed.detectedUnit] : null;

  const formatCards = outputs
    ? [
        { label: "UNIX (s)", value: String(outputs.unixSeconds) },
        { label: "UNIX (ms)", value: String(outputs.unixMilliseconds) },
        { label: "UNIX (µs)", value: String(outputs.unixMicroseconds) },
        { label: "ISO 8601", value: outputs.iso8601 },
        { label: "UTC", value: outputs.utc },
        { label: "RFC 2822", value: outputs.rfc2822 },
        { label: "LOCAL", value: outputs.local },
        { label: "RELATIVE", value: outputs.relative },
      ]
    : [];

  return (
    <ToolShell
      tool={tool}
      actions={
        <>
          <ActionButton variant="primary" onClick={handleSetNow}>
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Now</span>
          </ActionButton>
          <ActionButton
            variant={live ? "danger" : "secondary"}
            onClick={handleToggleLive}
            aria-pressed={live}
          >
            {live ? (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>{live ? "Pause Live" : "Live Clock"}</span>
          </ActionButton>
          <ActionButton onClick={handleLoadSample}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Load Sample</span>
          </ActionButton>
          <ActionButton variant="ghost" onClick={handleClear} disabled={!input && !live}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Clear</span>
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              Presets
            </span>
            {QUICK_PRESETS.map((preset) => (
              <ActionButton
                key={preset.label}
                size="sm"
                variant="secondary"
                onClick={() => handleInputChange(preset.value)}
              >
                {preset.label}
              </ActionButton>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              Detected
            </span>
            {unitMeta ? (
              <MonoBadge tone={unitMeta.tone} className="normal-case">
                {unitMeta.label}
              </MonoBadge>
            ) : parsed && !parsed.ok ? (
              <MonoBadge tone="err">Invalid</MonoBadge>
            ) : (
              <MonoBadge tone="neutral">Empty</MonoBadge>
            )}
            <StatPill label="Zones" value={DEFAULT_TIMEZONES.length} />
          </div>
        </>
      }
    >
      <Pane>
        <PaneHeader
          title="Timestamp Input"
          meta="Accepts Unix s / ms / µs, ISO 8601, or RFC 2822"
          actions={
            <>
              {live ? <MonoBadge tone="ok">Live 1s</MonoBadge> : null}
              <CopyButton text={input} label="Copy" />
            </>
          }
        />
        <div className="p-3.5">
          <input
            id="timestamp-input"
            type="text"
            value={input}
            aria-label="Timestamp input"
            aria-invalid={Boolean(parsed && !parsed.ok) || undefined}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="e.g. 1735689600, 1735689600000, 2025-01-01T00:00:00Z..."
            className={`h-10 w-full rounded-md border bg-surface px-3.5 font-mono text-sm text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-2 focus:ring-accent/35 tabular-nums ${
              parsed && !parsed.ok
                ? "border-err/60 bg-err/[0.03]"
                : "border-border focus:border-accent"
            }`}
          />
        </div>
      </Pane>

      {parsed && !parsed.ok ? (
        <NoticeBanner tone="err" title="Parse Error">
          {parsed.error}
        </NoticeBanner>
      ) : null}

      {outputs ? (
        <>
          <section aria-label="Formatted timestamp outputs" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {formatCards.map((item) => (
              <div
                key={item.label}
                className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-surface p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-ink-muted">
                    {item.label}
                  </span>
                  <CopyButton text={item.value} label="Copy" variant="ghost" />
                </div>
                <code className="select-all break-all font-mono text-[13px] font-medium leading-5 text-ink tabular-nums">
                  {item.value}
                </code>
              </div>
            ))}
          </section>

          <Pane>
            <PaneHeader
              title="World Timezone Matrix"
              meta={`${outputs.timezoneMatrix.length} synced zones`}
              actions={<MonoBadge tone="neutral">{outputs.iso8601}</MonoBadge>}
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/40 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                    <th className="px-3.5 py-2 font-medium">Zone</th>
                    <th className="px-3.5 py-2 font-medium">IANA ID</th>
                    <th className="px-3.5 py-2 font-medium">Date</th>
                    <th className="px-3.5 py-2 font-medium">Time</th>
                    <th className="px-3.5 py-2 font-medium">Offset</th>
                    <th className="px-3.5 py-2 text-right font-medium">Copy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {outputs.timezoneMatrix.map((entry) => (
                    <tr key={entry.timeZone} className="hover:bg-surface-subtle/30">
                      <td className="px-3.5 py-2 text-sm font-medium text-ink">
                        {entry.label}
                      </td>
                      <td className="px-3.5 py-2 font-mono text-xs text-ink-secondary">
                        {entry.timeZone}
                      </td>
                      <td className="px-3.5 py-2 font-mono text-xs text-ink tabular-nums">
                        {entry.datePart}
                      </td>
                      <td className="px-3.5 py-2 font-mono text-xs font-medium text-ink tabular-nums">
                        {entry.timePart}
                      </td>
                      <td className="px-3.5 py-2">
                        <MonoBadge tone={entry.timeZone === "UTC" ? "accent" : "neutral"}>
                          {entry.offset}
                        </MonoBadge>
                      </td>
                      <td className="px-3.5 py-1.5 text-right">
                        <CopyButton text={entry.formatted} label="Copy" variant="ghost" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Pane>
        </>
      ) : !input.trim() ? (
        <Pane>
          <div className="px-4 py-10 text-center text-xs text-ink-muted">
            Enter a Unix timestamp, ISO 8601 string, or RFC 2822 date above, or click Now to inspect the current epoch.
          </div>
        </Pane>
      ) : (
        <Pane>
          <div className="px-4 py-8 text-center text-xs text-ink-muted">
            Initializing local clock outputs...
          </div>
        </Pane>
      )}
    </ToolShell>
  );
}
