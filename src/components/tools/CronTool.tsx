"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/registry";
import {
  CRON_PRESETS,
  describeCron,
  getNextRuns,
  parseCron,
  type CronFieldName,
  type ParsedCronField,
} from "@/lib/tools/cron";
import {
  ActionButton,
  CopyButton,
  MonoBadge,
  NoticeBanner,
  Pane,
  PaneHeader,
  SegmentedControl,
  StatPill,
  ToolShell,
} from "@/components/ui/Primitives";

type RunCountOption = "5" | "10" | "20";

const RUN_COUNT_OPTIONS: Array<{ value: RunCountOption; label: string }> = [
  { value: "5", label: "5 runs" },
  { value: "10", label: "10 runs" },
  { value: "20", label: "20 runs" },
];

const DEFAULT_EXPRESSION = "0 9 * * MON-FRI";

interface FieldMeta {
  name: CronFieldName;
  label: string;
  range: string;
  quickTokens: string[];
}

const FIELD_META: FieldMeta[] = [
  {
    name: "minute",
    label: "Minute",
    range: "0–59",
    quickTokens: ["*", "0", "*/5", "*/15", "30"],
  },
  {
    name: "hour",
    label: "Hour",
    range: "0–23",
    quickTokens: ["*", "0", "9", "9-17", "*/6"],
  },
  {
    name: "dom",
    label: "Day of Month",
    range: "1–31",
    quickTokens: ["*", "1", "15", "1,15"],
  },
  {
    name: "month",
    label: "Month",
    range: "1–12 · JAN–DEC",
    quickTokens: ["*", "1", "1-6", "*/3"],
  },
  {
    name: "dow",
    label: "Day of Week",
    range: "0–6 · SUN–SAT (7=SUN)",
    quickTokens: ["*", "MON-FRI", "1", "0,6"],
  },
];

function formatRelative(targetMs: number, fromMs: number): string {
  const diffSec = Math.max(0, Math.round((targetMs - fromMs) / 1000));
  if (diffSec < 60) return `in ${diffSec}s`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `in ${mins}m`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours < 24) return remMins > 0 ? `in ${hours}h ${remMins}m` : `in ${hours}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `in ${days}d ${remHours}h` : `in ${days}d`;
}

function summarizeField(field: ParsedCronField | undefined): string {
  if (!field) return "—";
  if (field.isWildcard) return "Any value";
  if (field.values.length <= 6) {
    return `${field.values.length} val${field.values.length === 1 ? "" : "s"}: ${field.values.join(", ")}`;
  }
  return `${field.values.length} values (${field.values[0]}..${field.values[field.values.length - 1]})`;
}

function formatUtcIso(date: Date): string {
  return date.toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

function formatLocal(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function CronTool({ tool }: { tool: ToolDefinition }) {
  const [expression, setExpression] = useState<string>(DEFAULT_EXPRESSION);
  const [runCount, setRunCount] = useState<RunCountOption>("10");
  const [baseDate, setBaseDate] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setBaseDate(new Date());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const parsedResult = useMemo(() => parseCron(expression), [expression]);
  const description = useMemo(
    () => (expression.trim() ? describeCron(expression) : ""),
    [expression]
  );

  const normalizedExpr = expression.trim().replace(/\s+/g, " ");
  const rawTokens = useMemo(() => {
    const parts = normalizedExpr ? normalizedExpr.split(" ") : [];
    return [
      parts[0] ?? "",
      parts[1] ?? "",
      parts[2] ?? "",
      parts[3] ?? "",
      parts[4] ?? "",
    ];
  }, [normalizedExpr]);

  const nextRuns = useMemo(() => {
    if (!baseDate || !parsedResult.ok) return [];
    return getNextRuns(expression, Number(runCount), baseDate);
  }, [baseDate, parsedResult.ok, expression, runCount]);

  const bothDaysRestricted = Boolean(
    parsedResult.ok && !parsedResult.parsed.dom.isWildcard && !parsedResult.parsed.dow.isWildcard
  );

  const updateFieldToken = (index: number, nextValue: string) => {
    const cleaned = nextValue.replace(/\s+/g, "");
    const next = [...rawTokens];
    for (let i = 0; i < 5; i++) {
      if (!next[i]) next[i] = "*";
    }
    next[index] = cleaned || "*";
    setExpression(next.join(" "));
  };

  const handleLoadSample = () => {
    setExpression(DEFAULT_EXPRESSION);
    setBaseDate(new Date());
  };

  const handleClear = () => {
    setExpression("");
  };

  const actions = (
    <>
      <ActionButton onClick={handleLoadSample}>
        <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Load Sample</span>
      </ActionButton>
      <ActionButton onClick={handleClear} disabled={!expression}>
        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Clear</span>
      </ActionButton>
    </>
  );

  const toolbar = (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-[260px] flex-1 items-center gap-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted whitespace-nowrap">
          Expression
        </span>
        <input
          type="text"
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          placeholder="* * * * *"
          aria-label="5-field cron expression"
          spellCheck={false}
          autoComplete="off"
          className={`h-9 w-full max-w-md rounded-md border bg-surface px-3 font-mono text-sm font-medium tracking-[0.06em] text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-1 ${
            !expression.trim() || parsedResult.ok
              ? "border-border focus:border-accent focus:ring-accent/40"
              : "border-err/60 bg-err/[0.03] focus:border-err focus:ring-err/40"
          }`}
        />
        <CopyButton text={normalizedExpr} label="Copy" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatPill
          label="Fields"
          value={normalizedExpr ? `${normalizedExpr.split(" ").length}/5` : "0/5"}
          tone={parsedResult.ok ? "ok" : expression.trim() ? "err" : "neutral"}
        />
        <MonoBadge tone={parsedResult.ok ? "ok" : expression.trim() ? "err" : "neutral"}>
          {parsedResult.ok ? "Valid" : expression.trim() ? "Invalid" : "Empty"}
        </MonoBadge>
      </div>
    </div>
  );

  return (
    <ToolShell tool={tool} actions={actions} toolbar={toolbar}>
      {/* Human-readable description banner */}
      <div className="min-h-[44px]">
        {!expression.trim() ? (
          <NoticeBanner tone="info">
            Enter a 5-field cron schedule (minute hour day-of-month month day-of-week) or select a preset below.
          </NoticeBanner>
        ) : parsedResult.ok ? (
          <NoticeBanner tone="ok" title="Schedule Summary">
            <span className="text-sm font-medium text-ink">{description}</span>
          </NoticeBanner>
        ) : (
          <NoticeBanner
            tone="err"
            title={
              parsedResult.field
                ? `Invalid Field: ${parsedResult.field}`
                : "Invalid Expression"
            }
          >
            <span className="font-mono text-xs">{parsedResult.error}</span>
          </NoticeBanner>
        )}
      </div>

      {/* Preset chips */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2">
        <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Presets
        </span>
        {CRON_PRESETS.map((preset) => {
          const active = normalizedExpr === preset.expression;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setExpression(preset.expression)}
              title={`${preset.description} (${preset.expression})`}
              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                active
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
              }`}
            >
              <span className="font-medium">{preset.label}</span>
              <code className="hidden font-mono text-[11px] opacity-80 sm:inline">
                {preset.expression}
              </code>
            </button>
          );
        })}
      </div>

      {/* Main split pane */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Visual Field Editor */}
        <Pane>
          <PaneHeader
            title="Visual Field Editor"
            meta="5 fields"
            actions={
              <ActionButton onClick={() => setExpression("* * * * *")}>
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Reset *</span>
              </ActionButton>
            }
          />
          <div className="divide-y divide-border">
            {FIELD_META.map((meta, index) => {
              const parsedField = parsedResult.ok
                ? parsedResult.parsed[meta.name]
                : undefined;
              const hasFieldError =
                !parsedResult.ok && parsedResult.field === meta.name;

              return (
                <div key={meta.name} className="space-y-2 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-ink">
                        {meta.label}
                      </span>
                      <span className="font-mono text-[10px] text-ink-muted">
                        {meta.range}
                      </span>
                    </div>
                    {hasFieldError ? (
                      <MonoBadge tone="err">Error</MonoBadge>
                    ) : parsedField ? (
                      <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
                        {summarizeField(parsedField)}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={rawTokens[index]}
                      onChange={(e) => updateFieldToken(index, e.target.value)}
                      aria-label={`${meta.label} cron field`}
                      placeholder="*"
                      spellCheck={false}
                      autoComplete="off"
                      className={`h-8 w-36 rounded-md border bg-surface px-2.5 font-mono text-xs font-medium text-ink focus:outline-none focus:ring-1 ${
                        hasFieldError
                          ? "border-err/60 bg-err/[0.03] focus:border-err focus:ring-err/40"
                          : "border-border focus:border-accent focus:ring-accent/40"
                      }`}
                    />

                    <div className="flex flex-wrap items-center gap-1">
                      {meta.quickTokens.map((tok) => {
                        const isSelected = rawTokens[index] === tok;
                        return (
                          <button
                            key={tok}
                            type="button"
                            onClick={() => updateFieldToken(index, tok)}
                            className={`inline-flex h-6 cursor-pointer items-center rounded border px-1.5 font-mono text-[11px] transition-colors ${
                              isSelected
                                ? "border-accent/40 bg-accent-soft text-accent"
                                : "border-border bg-surface-subtle/50 text-ink-secondary hover:border-border-strong hover:text-ink"
                            }`}
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {hasFieldError ? (
                    <p className="font-mono text-[11px] text-err">
                      {parsedResult.error}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Pane>

        {/* Right: Next Scheduled Runs */}
        <Pane>
          <PaneHeader
            title="Next Scheduled Runs"
            meta={baseDate ? `from ${formatUtcIso(baseDate)}` : "initializing"}
            actions={
              <>
                <SegmentedControl
                  options={RUN_COUNT_OPTIONS}
                  value={runCount}
                  onChange={setRunCount}
                  ariaLabel="Number of upcoming runs"
                />
                <ActionButton
                  onClick={() => setBaseDate(new Date())}
                  title="Recalculate from current time"
                  aria-label="Recalculate from current time"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                </ActionButton>
              </>
            }
          />

          {bothDaysRestricted ? (
            <div className="border-b border-border bg-warn/[0.06] px-3.5 py-2 text-[11px] text-ink-secondary">
              Vixie cron note: both Day of Month and Day of Week are restricted, so a date matches if <strong className="font-semibold text-ink">either</strong> condition holds.
            </div>
          ) : null}

          <div className="flex-1 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/40 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  <th className="w-10 px-3.5 py-2">#</th>
                  <th className="px-3.5 py-2">Local Time</th>
                  <th className="px-3.5 py-2">ISO / UTC</th>
                  <th className="px-3.5 py-2 text-right">Relative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {parsedResult.ok && baseDate && nextRuns.length > 0 ? (
                  nextRuns.map((run, idx) => (
                    <tr
                      key={run.getTime()}
                      className="transition-colors hover:bg-surface-subtle/30"
                    >
                      <td className="px-3.5 py-2.5 font-mono text-ink-muted tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-ink tabular-nums">
                        {formatLocal(run)}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-ink-secondary tabular-nums">
                        {formatUtcIso(run)}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono text-accent tabular-nums">
                        {formatRelative(run.getTime(), baseDate.getTime())}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3.5 py-8 text-center text-xs text-ink-muted"
                    >
                      {!parsedResult.ok
                        ? "Enter a valid 5-field cron expression to preview upcoming runs."
                        : !baseDate
                          ? "Calculating next execution times..."
                          : "No matching run found within the next 8 years (check impossible dates like Feb 30)."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Pane>
      </div>
    </ToolShell>
  );
}
