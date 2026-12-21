"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Plus, RotateCcw, Sparkles, Trash2 } from "lucide-react";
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
import {
  buildQueryString,
  decodeBase64,
  decodeBase64Url,
  decodeHtmlEntities,
  decodeUrl,
  ENCODE_SAMPLES,
  encodeBase64,
  encodeBase64Url,
  encodeHtmlEntities,
  encodeUrl,
  parseQueryString,
  type EncodeResult,
  type QueryPair,
} from "@/lib/tools/encode";
import { getToolBySlug } from "@/lib/tools/registry";

type EncodeFormat = "base64" | "base64url" | "url" | "html";
type EncodeDirection = "encode" | "decode";

interface EditableQueryRow extends QueryPair {
  id: number;
}

const FORMAT_OPTIONS: { value: EncodeFormat; label: string }[] = [
  { value: "base64", label: "Base64" },
  { value: "base64url", label: "Base64URL" },
  { value: "url", label: "URL" },
  { value: "html", label: "HTML Entities" },
];

const DIRECTION_OPTIONS: { value: EncodeDirection; label: string }[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

const textEncoder = new TextEncoder();

function utf8ByteLength(value: string): number {
  return textEncoder.encode(value).length;
}

function formatByteDelta(inputBytes: number, outputBytes: number): string {
  if (inputBytes === 0 && outputBytes === 0) return "0 B";
  const diff = outputBytes - inputBytes;
  const sign = diff > 0 ? "+" : "";
  if (inputBytes === 0) return `${sign}${diff} B`;
  const pct = Math.round((diff / inputBytes) * 100);
  const pctSign = pct > 0 ? "+" : "";
  return `${sign}${diff} B (${pctSign}${pct}%)`;
}

function transformInput(
  input: string,
  format: EncodeFormat,
  direction: EncodeDirection,
): EncodeResult {
  if (input.length === 0) {
    return { ok: true, output: "" };
  }

  if (format === "base64") {
    return direction === "encode"
      ? { ok: true, output: encodeBase64(input) }
      : decodeBase64(input);
  }
  if (format === "base64url") {
    return direction === "encode"
      ? { ok: true, output: encodeBase64Url(input) }
      : decodeBase64Url(input);
  }
  if (format === "url") {
    return direction === "encode"
      ? { ok: true, output: encodeUrl(input) }
      : decodeUrl(input);
  }
  return direction === "encode"
    ? { ok: true, output: encodeHtmlEntities(input) }
    : { ok: true, output: decodeHtmlEntities(input) };
}

function pairsToRows(pairs: QueryPair[], startId: number): { rows: EditableQueryRow[]; nextId: number } {
  let cursor = startId;
  const rows = pairs.map((pair) => ({
    id: cursor++,
    key: pair.key,
    value: pair.value,
  }));
  return { rows, nextId: cursor };
}

export function EncodeTool() {
  const tool = getToolBySlug("encode")!;
  const [format, setFormat] = useState<EncodeFormat>("base64");
  const [direction, setDirection] = useState<EncodeDirection>("encode");
  const [input, setInput] = useState<string>(ENCODE_SAMPLES.base64);
  const [queryRows, setQueryRows] = useState<EditableQueryRow[]>(() => {
    return parseQueryString(ENCODE_SAMPLES.query).map((pair, idx) => ({
      id: idx + 1,
      ...pair,
    }));
  });
  const [nextRowId, setNextRowId] = useState<number>(100);

  const result = useMemo(
    () => transformInput(input, format, direction),
    [input, format, direction],
  );

  const output = result.ok ? result.output : "";
  const inputBytes = useMemo(() => utf8ByteLength(input), [input]);
  const outputBytes = useMemo(() => utf8ByteLength(output), [output]);
  const rebuiltQuery = useMemo(
    () => buildQueryString(queryRows.map(({ key, value }) => ({ key, value }))),
    [queryRows],
  );

  const syncQueryFromText = (raw: string) => {
    const parsed = parseQueryString(raw);
    const { rows, nextId } = pairsToRows(parsed, nextRowId);
    setQueryRows(rows);
    setNextRowId(nextId);
  };

  const handleFormatChange = (nextFormat: EncodeFormat) => {
    setFormat(nextFormat);
    if (nextFormat === "url") {
      syncQueryFromText(input);
    }
  };

  const handleInputChange = (nextInput: string) => {
    setInput(nextInput);
    if (format === "url") {
      syncQueryFromText(nextInput);
    }
  };

  const handleSwap = () => {
    if (!result.ok || !result.output) return;
    const nextDir: EncodeDirection = direction === "encode" ? "decode" : "encode";
    setDirection(nextDir);
    setInput(result.output);
    if (format === "url") {
      syncQueryFromText(result.output);
    }
  };

  const handleLoadSample = () => {
    setDirection("encode");
    if (format === "url") {
      setInput(ENCODE_SAMPLES.query);
      syncQueryFromText(ENCODE_SAMPLES.query);
    } else if (format === "html") {
      setInput(ENCODE_SAMPLES.html);
    } else {
      setInput(ENCODE_SAMPLES.base64);
    }
  };

  const handleClear = () => {
    setInput("");
    if (format === "url") {
      setQueryRows([]);
    }
  };

  const handleAddQueryRow = () => {
    setQueryRows((prev) => [...prev, { id: nextRowId, key: "", value: "" }]);
    setNextRowId((prev) => prev + 1);
  };

  const handleUpdateQueryRow = (id: number, field: "key" | "value", value: string) => {
    setQueryRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleRemoveQueryRow = (id: number) => {
    setQueryRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleApplyQueryToInput = () => {
    if (!rebuiltQuery) {
      setInput("");
      return;
    }
    const base = input.includes("?") ? input.slice(0, input.indexOf("?")) : "";
    const hash = input.includes("#") ? input.slice(input.indexOf("#")) : "";
    setInput(base ? `${base}?${rebuiltQuery}${hash}` : `?${rebuiltQuery}${hash}`);
  };

  const handleLoadQuerySample = () => {
    setInput(ENCODE_SAMPLES.query);
    syncQueryFromText(ENCODE_SAMPLES.query);
  };

  const modeLabel =
    format === "base64"
      ? "Base64"
      : format === "base64url"
        ? "Base64URL"
        : format === "url"
          ? "URL Component"
          : "HTML Entities";

  return (
    <ToolShell
      tool={tool}
      actions={
        <>
          <ActionButton onClick={handleSwap} disabled={!result.ok || output.length === 0}>
            <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Swap</span>
          </ActionButton>
          <ActionButton onClick={handleLoadSample}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Load Sample</span>
          </ActionButton>
          <ActionButton variant="ghost" onClick={handleClear} disabled={input.length === 0 && queryRows.length === 0}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Clear</span>
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              ariaLabel="Encoding format"
              options={FORMAT_OPTIONS}
              value={format}
              onChange={handleFormatChange}
            />
            <SegmentedControl
              ariaLabel="Transform direction"
              options={DIRECTION_OPTIONS}
              value={direction}
              onChange={setDirection}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatPill label="Input" value={`${inputBytes} B · ${input.length} ch`} />
            <StatPill
              label="Output"
              value={`${outputBytes} B · ${output.length} ch`}
              tone={result.ok ? "neutral" : "err"}
            />
            <StatPill
              label="Delta"
              value={result.ok ? formatByteDelta(inputBytes, outputBytes) : "—"}
              tone={result.ok ? (outputBytes === inputBytes ? "neutral" : "info") : "err"}
            />
          </div>
        </>
      }
    >
      {!result.ok ? (
        <NoticeBanner tone="err" title={`${modeLabel} Decode Error`}>
          {result.error}
        </NoticeBanner>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Pane>
          <PaneHeader
            title={direction === "encode" ? "Plain Input" : `${modeLabel} Input`}
            meta={`${inputBytes} B · ${input.length} chars`}
            actions={<CopyButton text={input} label="Copy" />}
          />
          <CodeArea
            id="encode-input"
            aria-label="Encoder input"
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            invalid={!result.ok}
            rows={11}
            placeholder={
              direction === "encode"
                ? `Enter text to encode as ${modeLabel}...`
                : `Paste ${modeLabel} payload to decode...`
            }
            className="min-h-[260px] flex-1"
          />
        </Pane>

        <Pane>
          <PaneHeader
            title={direction === "encode" ? `${modeLabel} Output` : "Decoded Output"}
            meta={`${outputBytes} B · ${output.length} chars`}
            actions={
              <CopyButton
                text={output}
                label="Copy Output"
                disabled={!result.ok || output.length === 0}
              />
            }
          />
          <CodeArea
            id="encode-output"
            aria-label="Encoder output"
            value={output}
            readOnly
            rows={11}
            placeholder="Converted output will appear here..."
            className="min-h-[260px] flex-1 bg-surface-subtle/25"
          />
        </Pane>
      </div>

      {format === "url" ? (
        <Pane>
          <PaneHeader
            title="Query Parameter Inspector"
            meta={`${queryRows.length} ${queryRows.length === 1 ? "pair" : "pairs"}`}
            actions={
              <>
                <ActionButton onClick={handleLoadQuerySample}>
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Query Sample</span>
                </ActionButton>
                <ActionButton onClick={handleAddQueryRow}>
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Add Pair</span>
                </ActionButton>
                <ActionButton
                  onClick={handleApplyQueryToInput}
                  disabled={queryRows.length === 0 && !rebuiltQuery}
                >
                  <span>Apply to Input</span>
                </ActionButton>
                <CopyButton
                  text={rebuiltQuery}
                  label="Copy Query"
                  disabled={rebuiltQuery.length === 0}
                />
              </>
            }
          />

          <div className="overflow-x-auto">
            {queryRows.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-ink-muted">
                No query parameters detected. Paste a URL or query string above, load the query sample, or add a pair manually.
              </div>
            ) : (
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/40 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                    <th className="w-12 px-3 py-2 font-medium">#</th>
                    <th className="w-[34%] px-3 py-2 font-medium">Key</th>
                    <th className="px-3 py-2 font-medium">Value</th>
                    <th className="w-16 px-3 py-2 text-right font-medium">Drop</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {queryRows.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-surface-subtle/30">
                      <td className="px-3 py-2 font-mono text-xs text-ink-muted tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          type="text"
                          value={row.key}
                          aria-label={`Query parameter key ${idx + 1}`}
                          onChange={(e) => handleUpdateQueryRow(row.id, "key", e.target.value)}
                          placeholder="key"
                          className="h-7 w-full rounded border border-border bg-surface px-2 font-mono text-xs text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/35"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          type="text"
                          value={row.value}
                          aria-label={`Query parameter value ${idx + 1}`}
                          onChange={(e) => handleUpdateQueryRow(row.id, "value", e.target.value)}
                          placeholder="value"
                          className="h-7 w-full rounded border border-border bg-surface px-2 font-mono text-xs text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/35"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveQueryRow(row.id)}
                          aria-label={`Remove parameter ${row.key || idx + 1}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-transparent text-ink-muted transition-colors hover:border-err/30 hover:bg-err/10 hover:text-err"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-subtle/40 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <MonoBadge tone="neutral">Rebuilt</MonoBadge>
              <code className="truncate font-mono text-xs text-ink-secondary">
                {rebuiltQuery ? `?${rebuiltQuery}` : "(empty query string)"}
              </code>
            </div>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              {utf8ByteLength(rebuiltQuery)} B
            </span>
          </div>
        </Pane>
      ) : null}
    </ToolShell>
  );
}
