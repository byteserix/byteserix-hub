"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, FileCode2, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/registry";
import {
  convertData,
  detectFormat,
  FORMAT_SAMPLE_JSON,
  type DataFormat,
} from "@/lib/tools/format-convert";
import {
  ActionButton,
  CodeArea,
  CopyButton,
  MonoBadge,
  NoticeBanner,
  Pane,
  PaneHeader,
  SegmentedControl,
  StatPill,
  ToolShell,
} from "@/components/ui/Primitives";

type SourceFormat = "auto" | DataFormat;
type IndentOption = "2" | "4";

const SOURCE_OPTIONS: Array<{ value: SourceFormat; label: string }> = [
  { value: "auto", label: "Auto" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "toml", label: "TOML" },
];

const TARGET_OPTIONS: Array<{ value: DataFormat; label: string }> = [
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "toml", label: "TOML" },
];

const INDENT_OPTIONS: Array<{ value: IndentOption; label: string }> = [
  { value: "2", label: "2 sp" },
  { value: "4", label: "4 sp" },
];

const textEncoder = new TextEncoder();

function measureText(text: string): { bytes: number; chars: number; lines: number } {
  if (!text) return { bytes: 0, chars: 0, lines: 0 };
  return {
    bytes: textEncoder.encode(text).length,
    chars: text.length,
    lines: text.split(/\r?\n/).length,
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

export function FormatConvertTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState<string>(FORMAT_SAMPLE_JSON);
  const [sourceFormat, setSourceFormat] = useState<SourceFormat>("auto");
  const [targetFormat, setTargetFormat] = useState<DataFormat>("yaml");
  const [indent, setIndent] = useState<IndentOption>("2");
  const [minify, setMinify] = useState<boolean>(false);
  const [sortKeys, setSortKeys] = useState<boolean>(false);

  const detectedFormat = useMemo<DataFormat>(() => detectFormat(input), [input]);
  const effectiveSource: DataFormat =
    sourceFormat === "auto" ? detectedFormat : sourceFormat;

  const result = useMemo(() => {
    if (!input.trim()) return null;
    return convertData(input, effectiveSource, targetFormat, {
      indent: indent === "4" ? 4 : 2,
      minify: targetFormat === "json" ? minify : false,
      sortKeys,
    });
  }, [input, effectiveSource, targetFormat, indent, minify, sortKeys]);

  const output = result?.ok ? result.output : "";
  const inputStats = useMemo(() => measureText(input), [input]);
  const outputStats = useMemo(() => measureText(output), [output]);

  const byteDelta =
    result?.ok && inputStats.bytes > 0
      ? outputStats.bytes - inputStats.bytes
      : null;

  const handleLoadSample = () => {
    setInput(FORMAT_SAMPLE_JSON);
    setSourceFormat("auto");
  };

  const handleClear = () => {
    setInput("");
  };

  const handleSwap = () => {
    const prevSource = effectiveSource;
    const prevTarget = targetFormat;
    if (result?.ok) {
      setInput(result.output);
    }
    setSourceFormat(prevTarget);
    setTargetFormat(prevSource);
  };

  const actions = (
    <>
      <ActionButton onClick={handleLoadSample}>
        <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Load Sample</span>
      </ActionButton>
      <ActionButton onClick={handleClear} disabled={!input}>
        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Clear</span>
      </ActionButton>
    </>
  );

  const toolbar = (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
            From
          </span>
          <SegmentedControl
            options={SOURCE_OPTIONS}
            value={sourceFormat}
            onChange={setSourceFormat}
            ariaLabel="Source format"
          />
        </div>

        <ActionButton
          onClick={handleSwap}
          title="Swap source and target formats"
          aria-label="Swap source and target formats"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Swap</span>
        </ActionButton>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
            To
          </span>
          <SegmentedControl
            options={TARGET_OPTIONS}
            value={targetFormat}
            onChange={setTargetFormat}
            ariaLabel="Target format"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          options={INDENT_OPTIONS}
          value={indent}
          onChange={setIndent}
          ariaLabel="Indentation width"
        />

        <button
          type="button"
          onClick={() => setMinify((prev) => !prev)}
          aria-pressed={minify && targetFormat === "json"}
          disabled={targetFormat !== "json"}
          title={
            targetFormat === "json"
              ? "Toggle compact single-line JSON output"
              : "Minify is available for JSON target output"
          }
          className={`inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40 ${
            minify && targetFormat === "json"
              ? "border-accent/40 bg-accent-soft text-accent"
              : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
          }`}
        >
          Minify
        </button>

        <button
          type="button"
          onClick={() => setSortKeys((prev) => !prev)}
          aria-pressed={sortKeys}
          title="Recursively sort object keys alphabetically"
          className={`inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
            sortKeys
              ? "border-accent/40 bg-accent-soft text-accent"
              : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
          }`}
        >
          Sort Keys
        </button>
      </div>
    </>
  );

  return (
    <ToolShell tool={tool} actions={actions} toolbar={toolbar}>
      {/* Fixed-footprint status / diagnostic banner to avoid layout jump */}
      <div className="min-h-[40px]">
        {!result ? (
          <NoticeBanner tone="info">
            Paste JSON, YAML, or TOML into the input pane to convert locally in real time.
          </NoticeBanner>
        ) : result.ok ? (
          <NoticeBanner
            tone="ok"
            action={
              <div className="flex items-center gap-1.5">
                {sourceFormat === "auto" ? (
                  <MonoBadge tone="info">Detected: {detectedFormat}</MonoBadge>
                ) : (
                  <MonoBadge tone="neutral">Source: {effectiveSource}</MonoBadge>
                )}
                <MonoBadge tone="ok">{targetFormat}</MonoBadge>
              </div>
            }
          >
            Converted cleanly from{" "}
            <span className="font-mono font-medium text-ink">
              {effectiveSource.toUpperCase()}
            </span>{" "}
            to{" "}
            <span className="font-mono font-medium text-ink">
              {targetFormat.toUpperCase()}
            </span>
            {sortKeys ? " with sorted keys" : ""}
            {targetFormat === "json" && minify ? " (minified)" : ""}.
          </NoticeBanner>
        ) : (
          <NoticeBanner
            tone="err"
            title={result.stage === "parse" ? "Parse Error" : "Serialization Error"}
            action={
              result.error.line !== undefined ? (
                <MonoBadge tone="err">
                  Ln {result.error.line}
                  {result.error.column !== undefined
                    ? `, Col ${result.error.column}`
                    : ""}
                </MonoBadge>
              ) : undefined
            }
          >
            <span className="font-mono text-xs">{result.error.message}</span>
          </NoticeBanner>
        )}
      </div>

      {/* Split-pane workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Pane>
          <PaneHeader
            title="Input"
            meta={
              sourceFormat === "auto"
                ? `auto -> ${detectedFormat}`
                : effectiveSource
            }
            actions={
              <>
                <MonoBadge tone={sourceFormat === "auto" ? "info" : "neutral"}>
                  {sourceFormat === "auto" ? `AUTO · ${detectedFormat}` : effectiveSource}
                </MonoBadge>
                <CopyButton text={input} label="Copy" />
              </>
            }
          />
          <CodeArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste JSON, YAML, or TOML here..."
            invalid={Boolean(result && !result.ok && result.stage === "parse")}
            aria-label="Source data input"
            className="min-h-[420px] flex-1"
          />
          <div className="flex flex-wrap items-center gap-2 border-t border-border bg-surface-subtle/40 px-3 py-2">
            <StatPill label="Bytes" value={formatBytes(inputStats.bytes)} />
            <StatPill label="Chars" value={inputStats.chars.toLocaleString()} />
            <StatPill label="Lines" value={inputStats.lines.toLocaleString()} />
          </div>
        </Pane>

        <Pane>
          <PaneHeader
            title="Output"
            meta={targetFormat === "json" && minify ? "minified" : `${indent} spaces`}
            actions={
              <>
                <MonoBadge tone={result?.ok ? "accent" : "neutral"}>
                  {targetFormat}
                </MonoBadge>
                <CopyButton text={output} label="Copy Output" variant="primary" />
              </>
            }
          />
          <CodeArea
            value={output}
            readOnly
            placeholder="Converted output will appear here..."
            invalid={Boolean(result && !result.ok && result.stage === "stringify")}
            aria-label="Converted output"
            className="min-h-[420px] flex-1 bg-surface-subtle/20"
          />
          <div className="flex flex-wrap items-center gap-2 border-t border-border bg-surface-subtle/40 px-3 py-2">
            <StatPill label="Bytes" value={formatBytes(outputStats.bytes)} />
            <StatPill label="Chars" value={outputStats.chars.toLocaleString()} />
            <StatPill label="Lines" value={outputStats.lines.toLocaleString()} />
            {byteDelta !== null ? (
              <StatPill
                label="Delta"
                value={`${byteDelta > 0 ? "+" : ""}${byteDelta} B`}
                tone={byteDelta < 0 ? "ok" : byteDelta > 0 ? "warn" : "neutral"}
              />
            ) : null}
          </div>
        </Pane>
      </div>
    </ToolShell>
  );
}
