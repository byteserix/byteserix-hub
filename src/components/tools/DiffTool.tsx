"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Braces, RotateCcw, Sparkles } from "lucide-react";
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
  canonicalizeJson,
  computeJsonDiff,
  computeTextDiff,
  DIFF_SAMPLE_JSON_LEFT,
  DIFF_SAMPLE_JSON_RIGHT,
  DIFF_SAMPLE_LEFT,
  DIFF_SAMPLE_RIGHT,
  type DiffSegment,
} from "@/lib/tools/diff";
import { getToolBySlug } from "@/lib/tools/registry";

type CompareMode = "line" | "word" | "json";

const MODE_OPTIONS: { value: CompareMode; label: string }[] = [
  { value: "line", label: "Text (Line)" },
  { value: "word", label: "Text (Word)" },
  { value: "json", label: "JSON (Semantic)" },
];

function countLines(value: string): number {
  if (!value) return 0;
  return value.split("\n").length;
}

function buildUnifiedPatch(segments: DiffSegment[]): string {
  return segments
    .map((seg) => {
      const prefix = seg.kind === "added" ? "+" : seg.kind === "removed" ? "-" : " ";
      return `${prefix} ${seg.value}`;
    })
    .join("\n");
}

export function DiffTool() {
  const tool = getToolBySlug("diff")!;
  const [mode, setMode] = useState<CompareMode>("line");
  const [left, setLeft] = useState<string>(DIFF_SAMPLE_LEFT);
  const [right, setRight] = useState<string>(DIFF_SAMPLE_RIGHT);
  const [hideUnchanged, setHideUnchanged] = useState<boolean>(false);

  const textDiff = useMemo(() => {
    if (mode === "json") return null;
    return computeTextDiff(left, right, mode);
  }, [left, right, mode]);

  const jsonDiff = useMemo(() => {
    if (mode !== "json") return null;
    return computeJsonDiff(left, right);
  }, [left, right, mode]);

  const activeDiff = mode === "json" ? (jsonDiff?.ok ? jsonDiff.diff : null) : textDiff;
  const stats = activeDiff?.stats ?? { added: 0, removed: 0, unchanged: 0 };
  const unitLabel = mode === "word" ? "words" : "lines";

  const visibleLineSegments = useMemo(() => {
    if (!activeDiff || mode === "word") return [];
    if (!hideUnchanged) return activeDiff.segments;
    return activeDiff.segments.filter((seg) => seg.kind !== "equal");
  }, [activeDiff, hideUnchanged, mode]);

  const patchText = useMemo(() => {
    if (!activeDiff || mode === "word") return "";
    return buildUnifiedPatch(activeDiff.segments);
  }, [activeDiff, mode]);

  const leftInvalid = mode === "json" && jsonDiff !== null && !jsonDiff.ok && (jsonDiff.side === "left" || jsonDiff.side === "both");
  const rightInvalid = mode === "json" && jsonDiff !== null && !jsonDiff.ok && (jsonDiff.side === "right" || jsonDiff.side === "both");

  const handleModeChange = (nextMode: CompareMode) => {
    setMode(nextMode);
    if (nextMode === "json" && left === DIFF_SAMPLE_LEFT && right === DIFF_SAMPLE_RIGHT) {
      setLeft(DIFF_SAMPLE_JSON_LEFT);
      setRight(DIFF_SAMPLE_JSON_RIGHT);
    } else if (nextMode !== "json" && left === DIFF_SAMPLE_JSON_LEFT && right === DIFF_SAMPLE_JSON_RIGHT) {
      setLeft(DIFF_SAMPLE_LEFT);
      setRight(DIFF_SAMPLE_RIGHT);
    }
  };

  const handleSwap = () => {
    setLeft(right);
    setRight(left);
  };

  const handleLoadSample = () => {
    if (mode === "json") {
      setLeft(DIFF_SAMPLE_JSON_LEFT);
      setRight(DIFF_SAMPLE_JSON_RIGHT);
    } else {
      setLeft(DIFF_SAMPLE_LEFT);
      setRight(DIFF_SAMPLE_RIGHT);
    }
  };

  const handleClear = () => {
    setLeft("");
    setRight("");
  };

  const handleFormatJsonInputs = () => {
    const lRes = canonicalizeJson(left);
    const rRes = canonicalizeJson(right);
    if (lRes.ok) setLeft(lRes.formatted);
    if (rRes.ok) setRight(rRes.formatted);
  };

  const rawTextDiffers = left !== right;

  return (
    <ToolShell
      tool={tool}
      actions={
        <>
          {mode === "json" ? (
            <ActionButton onClick={handleFormatJsonInputs} disabled={!left.trim() && !right.trim()}>
              <Braces className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Canonicalize</span>
            </ActionButton>
          ) : null}
          <ActionButton onClick={handleSwap} disabled={!left && !right}>
            <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Swap</span>
          </ActionButton>
          <ActionButton onClick={handleLoadSample}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Load Sample</span>
          </ActionButton>
          <ActionButton variant="ghost" onClick={handleClear} disabled={!left && !right}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Clear</span>
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              ariaLabel="Diff comparison mode"
              options={MODE_OPTIONS}
              value={mode}
              onChange={handleModeChange}
            />
            {mode !== "word" ? (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-secondary select-none">
                <input
                  type="checkbox"
                  checked={hideUnchanged}
                  onChange={(e) => setHideUnchanged(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-border accent-accent"
                />
                <span>Changes only</span>
              </label>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatPill label="Added" value={`+${stats.added} ${unitLabel}`} tone={stats.added > 0 ? "ok" : "neutral"} />
            <StatPill label="Removed" value={`-${stats.removed} ${unitLabel}`} tone={stats.removed > 0 ? "err" : "neutral"} />
            <StatPill label="Unchanged" value={`${stats.unchanged} ${unitLabel}`} />
            {mode === "json" && jsonDiff?.ok ? (
              jsonDiff.semanticallyEqual ? (
                <MonoBadge tone="ok">Semantically Equal</MonoBadge>
              ) : (
                <MonoBadge tone="warn">Different</MonoBadge>
              )
            ) : null}
          </div>
        </>
      }
    >
      {mode === "json" && jsonDiff && !jsonDiff.ok ? (
        <NoticeBanner tone="err" title="Invalid JSON Input">
          <div className="space-y-0.5">
            {jsonDiff.leftError ? <p>Original: {jsonDiff.leftError}</p> : null}
            {jsonDiff.rightError ? <p>Modified: {jsonDiff.rightError}</p> : null}
          </div>
        </NoticeBanner>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Pane>
          <PaneHeader
            title="Original"
            meta={`${countLines(left)} lines · ${left.length} chars`}
            actions={<CopyButton text={left} label="Copy" />}
          />
          <CodeArea
            id="diff-original"
            aria-label="Original text"
            value={left}
            invalid={leftInvalid}
            onChange={(e) => setLeft(e.target.value)}
            rows={10}
            placeholder={mode === "json" ? "Paste original JSON document..." : "Paste original text..."}
            className="min-h-[220px] flex-1"
          />
        </Pane>

        <Pane>
          <PaneHeader
            title="Modified"
            meta={`${countLines(right)} lines · ${right.length} chars`}
            actions={<CopyButton text={right} label="Copy" />}
          />
          <CodeArea
            id="diff-modified"
            aria-label="Modified text"
            value={right}
            invalid={rightInvalid}
            onChange={(e) => setRight(e.target.value)}
            rows={10}
            placeholder={mode === "json" ? "Paste modified JSON document..." : "Paste modified text..."}
            className="min-h-[220px] flex-1"
          />
        </Pane>
      </div>

      <Pane>
        <PaneHeader
          title={
            mode === "json"
              ? "Canonical JSON Diff Output"
              : mode === "word"
                ? "Inline Word Diff Output"
                : "Unified Line Diff Output"
          }
          meta={
            activeDiff
              ? `${stats.added + stats.removed} changed ${unitLabel}`
              : mode === "json"
                ? "Waiting for valid JSON"
                : "—"
          }
          actions={
            mode !== "word" ? (
              <CopyButton text={patchText} label="Copy Patch" disabled={!patchText} />
            ) : null
          }
        />

        {mode === "json" && jsonDiff?.ok && jsonDiff.semanticallyEqual ? (
          <div className="p-3.5">
            <NoticeBanner tone="ok" title="Semantically Equal">
              {rawTextDiffers
                ? "Both JSON documents match identically after deep key sorting and canonical formatting (whitespace or key order differed)."
                : "Both JSON documents are identical."}
            </NoticeBanner>
          </div>
        ) : null}

        {!activeDiff ? (
          <div className="px-4 py-8 text-center text-xs text-ink-muted">
            Fix the JSON syntax error above to compute the canonical diff.
          </div>
        ) : mode === "word" ? (
          <div className="overflow-x-auto p-4">
            <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.7] text-ink">
              {activeDiff.segments.length === 0 ? (
                <span className="text-ink-muted">Both inputs are empty.</span>
              ) : (
                activeDiff.segments.map((seg, idx) => {
                  if (seg.kind === "added") {
                    return (
                      <span
                        key={idx}
                        className="rounded-sm bg-ok/15 px-0.5 text-ok"
                      >
                        {seg.value}
                      </span>
                    );
                  }
                  if (seg.kind === "removed") {
                    return (
                      <span
                        key={idx}
                        className="rounded-sm bg-err/15 px-0.5 text-err line-through decoration-err/70"
                      >
                        {seg.value}
                      </span>
                    );
                  }
                  return <span key={idx}>{seg.value}</span>;
                })
              )}
            </pre>
          </div>
        ) : visibleLineSegments.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-ink-muted">
            {hideUnchanged && (stats.added === 0 && stats.removed === 0)
              ? "No line differences detected."
              : "Both inputs are empty."}
          </div>
        ) : (
          <div className="overflow-x-auto font-mono text-[13px] leading-[1.6]">
            <table className="w-full min-w-[560px] border-collapse">
              <tbody>
                {visibleLineSegments.map((seg, idx) => {
                  const isAdd = seg.kind === "added";
                  const isRem = seg.kind === "removed";
                  return (
                    <tr
                      key={idx}
                      className={
                        isAdd
                          ? "bg-ok/[0.08] text-ink"
                          : isRem
                            ? "bg-err/[0.08] text-ink"
                            : "bg-surface text-ink-secondary"
                      }
                    >
                      <td className="w-11 select-none border-r border-border/70 px-2 py-0.5 text-right text-[11px] text-ink-muted tabular-nums">
                        {seg.leftLine ?? ""}
                      </td>
                      <td className="w-11 select-none border-r border-border/70 px-2 py-0.5 text-right text-[11px] text-ink-muted tabular-nums">
                        {seg.rightLine ?? ""}
                      </td>
                      <td
                        className={`w-7 select-none px-2 py-0.5 text-center font-semibold ${
                          isAdd ? "text-ok" : isRem ? "text-err" : "text-ink-muted/60"
                        }`}
                      >
                        {isAdd ? "+" : isRem ? "-" : " "}
                      </td>
                      <td className="whitespace-pre px-2 py-0.5">{seg.value}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Pane>
    </ToolShell>
  );
}
