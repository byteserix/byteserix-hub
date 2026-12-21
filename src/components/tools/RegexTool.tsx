"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/registry";
import {
  DEFAULT_REGEX_FLAGS,
  flagsToString,
  REGEX_CHEATSHEET,
  REGEX_SAMPLES,
  runRegexTest,
  type RegexFlags,
  type RegexMatch,
} from "@/lib/tools/regex";
import {
  ActionButton,
  CodeArea,
  CopyButton,
  MonoBadge,
  NoticeBanner,
  Pane,
  PaneHeader,
  StatPill,
  ToolShell,
} from "@/components/ui/Primitives";

const FLAG_META: Array<{ key: keyof RegexFlags; label: string; title: string }> = [
  { key: "g", label: "g", title: "Global — match all occurrences" },
  { key: "i", label: "i", title: "Ignore case" },
  { key: "m", label: "m", title: "Multiline ^ and $ anchors" },
  { key: "s", label: "s", title: "DotAll — dot matches newlines" },
  { key: "u", label: "u", title: "Unicode mode" },
];

const INITIAL_SAMPLE = REGEX_SAMPLES[0];

function renderHighlightedText(text: string, matches: RegexMatch[]): ReactNode {
  if (!text) {
    return (
      <span className="text-xs text-ink-muted">
        Matched segments will be highlighted here.
      </span>
    );
  }
  if (matches.length === 0) {
    return text;
  }

  const parts: ReactNode[] = [];
  let cursor = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    if (m.index < cursor) {
      continue;
    }
    if (m.index > cursor) {
      parts.push(
        <span key={`t-${cursor}`}>{text.slice(cursor, m.index)}</span>
      );
    }

    if (m.index === m.end) {
      parts.push(
        <span
          key={`z-${i}-${m.index}`}
          title={`Match #${i + 1} (zero-length at ${m.index})`}
          className="inline-block h-[1.15em] w-[2px] rounded-full bg-accent align-middle"
        />
      );
      cursor = m.end;
      continue;
    }

    const highlightClass =
      i % 2 === 0
        ? "rounded-[2px] bg-accent-soft text-ink ring-1 ring-inset ring-accent/45"
        : "rounded-[2px] bg-info/15 text-ink ring-1 ring-inset ring-info/45";

    parts.push(
      <mark
        key={`m-${i}-${m.index}`}
        title={`Match #${i + 1} [${m.index}..${m.end}]`}
        className={highlightClass}
      >
        {text.slice(m.index, m.end)}
      </mark>
    );
    cursor = m.end;
  }

  if (cursor < text.length) {
    parts.push(<span key={`t-end-${cursor}`}>{text.slice(cursor)}</span>);
  }

  return parts;
}

export function RegexTool({ tool }: { tool: ToolDefinition }) {
  const [pattern, setPattern] = useState<string>(INITIAL_SAMPLE.pattern);
  const [flags, setFlags] = useState<RegexFlags>(INITIAL_SAMPLE.flags);
  const [text, setText] = useState<string>(INITIAL_SAMPLE.text);
  const [replaceWith, setReplaceWith] = useState<string>(
    INITIAL_SAMPLE.replaceWith ?? ""
  );
  const [activeSampleId, setActiveSampleId] = useState<string>(INITIAL_SAMPLE.id);
  const [showCheatsheet, setShowCheatsheet] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const patternInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const flagsString = useMemo(() => flagsToString(flags), [flags]);

  const result = useMemo(
    () => runRegexTest(pattern, flags, text, { replaceWith }),
    [pattern, flags, text, replaceWith]
  );

  const regexLiteral = `/${pattern}/${flagsString}`;

  const toggleFlag = (key: keyof RegexFlags) => {
    setActiveSampleId("");
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applySample = (sampleId: string) => {
    const sample = REGEX_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    setActiveSampleId(sample.id);
    setPattern(sample.pattern);
    setFlags({ ...sample.flags });
    setText(sample.text);
    setReplaceWith(sample.replaceWith ?? "");
  };

  const handleClear = () => {
    setActiveSampleId("");
    setPattern("");
    setFlags({ ...DEFAULT_REGEX_FLAGS });
    setText("");
    setReplaceWith("");
  };

  const insertToken = (sectionId: string, rawToken: string) => {
    if (sectionId === "flags") {
      if (rawToken === "g" || rawToken === "i" || rawToken === "m" || rawToken === "s" || rawToken === "u") {
        toggleFlag(rawToken);
      }
      return;
    }

    const token = rawToken.split(" / ")[0];
    const el = patternInputRef.current;
    if (!el) {
      setPattern((prev) => prev + token);
      return;
    }
    const start = el.selectionStart ?? pattern.length;
    const end = el.selectionEnd ?? pattern.length;
    const next = pattern.slice(0, start) + token + pattern.slice(end);
    setActiveSampleId("");
    setPattern(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const caret = start + token.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const actions = (
    <>
      <ActionButton onClick={() => setShowCheatsheet((prev) => !prev)}>
        <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Reference</span>
        {showCheatsheet ? (
          <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
        )}
      </ActionButton>
      <ActionButton onClick={handleClear} disabled={!pattern && !text && !replaceWith}>
        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Clear</span>
      </ActionButton>
    </>
  );

  const toolbar = (
    <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Samples
        </span>
        {REGEX_SAMPLES.map((sample) => {
          const active = sample.id === activeSampleId;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => applySample(sample.id)}
              title={sample.description}
              className={`inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                active
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
              }`}
            >
              {sample.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatPill
          label="Matches"
          value={result.ok ? result.count.toLocaleString() : "—"}
          tone={result.ok && result.count > 0 ? "ok" : "neutral"}
        />
        <StatPill
          label="Time"
          value={mounted ? `${result.elapsedMs.toFixed(2)} ms` : "—"}
          tone={mounted && result.elapsedMs > 50 ? "warn" : "neutral"}
        />
        <StatPill
          label="Flags"
          value={flagsString ? `/${flagsString}` : "none"}
          tone="accent"
        />
      </div>
    </div>
  );

  return (
    <ToolShell tool={tool} actions={actions} toolbar={toolbar}>
      {/* Pattern bar */}
      <Pane>
        <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
          <div
            className={`flex min-w-[240px] flex-1 items-center rounded-md border bg-surface px-2.5 transition-colors focus-within:ring-1 ${
              result.ok
                ? "border-border focus-within:border-accent focus-within:ring-accent/40"
                : "border-err/60 bg-err/[0.03] focus-within:border-err focus-within:ring-err/40"
            }`}
          >
            <span className="select-none font-mono text-base font-semibold text-ink-muted">
              /
            </span>
            <input
              ref={patternInputRef}
              type="text"
              value={pattern}
              onChange={(e) => {
                setActiveSampleId("");
                setPattern(e.target.value);
              }}
              placeholder="Enter regular expression pattern..."
              aria-label="Regular expression pattern"
              spellCheck={false}
              autoComplete="off"
              className="h-8 w-full bg-transparent px-1.5 font-mono text-[13px] text-ink placeholder:text-ink-muted/75 focus:outline-none"
            />
            <span className="select-none font-mono text-base font-semibold text-ink-muted">
              /{flagsString}
            </span>
          </div>

          <div
            role="group"
            aria-label="Regex flags"
            className="inline-flex items-center rounded-md border border-border bg-surface-subtle p-0.5"
          >
            {FLAG_META.map((flag) => {
              const active = flags[flag.key];
              return (
                <button
                  key={flag.key}
                  type="button"
                  onClick={() => toggleFlag(flag.key)}
                  aria-pressed={active}
                  title={flag.title}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                    active
                      ? "border border-accent/40 bg-accent-soft text-accent"
                      : "border border-transparent text-ink-secondary hover:text-ink"
                  }`}
                >
                  {flag.label}
                </button>
              );
            })}
          </div>

          <CopyButton text={regexLiteral} label="Copy Literal" />
        </div>
      </Pane>

      {/* Error or Truncated notice */}
      <div className="min-h-[40px]">
        {!result.ok ? (
          <NoticeBanner tone="err" title="Invalid Pattern">
            <span className="font-mono text-xs">{result.error}</span>
          </NoticeBanner>
        ) : result.truncated ? (
          <NoticeBanner tone="warn" title="Match Limit Reached">
            Output was truncated at {result.count.toLocaleString()} matches to keep the
            browser responsive. Narrow your pattern or disable global mode.
          </NoticeBanner>
        ) : !pattern ? (
          <NoticeBanner tone="info">
            Enter a JavaScript regex pattern or pick a sample above to inspect matches and capture groups.
          </NoticeBanner>
        ) : (
          <NoticeBanner tone="ok">
            Found{" "}
            <span className="font-mono font-semibold text-ink">
              {result.count.toLocaleString()}
            </span>{" "}
            {result.count === 1 ? "match" : "matches"}
            {mounted ? (
              <>
                {" "}
                in{" "}
                <span className="font-mono font-medium text-ink">
                  {result.elapsedMs.toFixed(2)} ms
                </span>
              </>
            ) : null}
            .
          </NoticeBanner>
        )}
      </div>

      {/* Main split-pane */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <Pane className="flex-1">
            <PaneHeader
              title="Test String"
              meta={`${text.length.toLocaleString()} chars`}
              actions={<CopyButton text={text} label="Copy" />}
            />
            <CodeArea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste sample text or log lines to test against..."
              aria-label="Test string input"
              className="min-h-[220px] flex-1"
            />
          </Pane>

          <Pane>
            <PaneHeader
              title="Replace Template"
              meta="supports $1, $<name>, $&"
              actions={
                replaceWith ? (
                  <ActionButton onClick={() => setReplaceWith("")}>
                    Clear
                  </ActionButton>
                ) : null
              }
            />
            <div className="p-3">
              <input
                type="text"
                value={replaceWith}
                onChange={(e) => setReplaceWith(e.target.value)}
                placeholder="Replacement template, e.g. $<level> | $<msg>"
                aria-label="Replacement template"
                spellCheck={false}
                autoComplete="off"
                className="h-8.5 w-full rounded-md border border-border bg-surface px-3 font-mono text-[13px] text-ink placeholder:text-ink-muted/75 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40"
              />
            </div>
          </Pane>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Pane className="flex-1">
            <PaneHeader
              title="Highlighted Preview"
              meta={result.ok ? `${result.count} highlighted` : "error"}
              actions={
                result.ok && result.count > 0 ? (
                  <MonoBadge tone="accent">{result.count} matches</MonoBadge>
                ) : null
              }
            />
            <div className="min-h-[220px] flex-1 overflow-auto whitespace-pre-wrap break-words bg-surface-subtle/20 px-3.5 py-3 font-mono text-[13px] leading-[1.6] text-ink">
              {result.ok ? renderHighlightedText(text, result.matches) : text}
            </div>
          </Pane>

          <Pane>
            <PaneHeader
              title="Replace Preview"
              meta={
                result.ok && result.replaced !== undefined
                  ? `${result.replaced.length.toLocaleString()} chars`
                  : undefined
              }
              actions={
                <CopyButton
                  text={result.ok ? (result.replaced ?? "") : ""}
                  label="Copy Result"
                />
              }
            />
            <pre className="min-h-[62px] max-h-[200px] overflow-auto whitespace-pre-wrap break-words bg-surface-subtle/20 px-3.5 py-3 font-mono text-[13px] leading-[1.6] text-ink">
              {result.ok && result.replaced !== undefined ? (
                result.replaced || (
                  <span className="text-xs text-ink-muted">Empty result</span>
                )
              ) : (
                <span className="text-xs text-ink-muted">
                  Replaced text preview appears here.
                </span>
              )}
            </pre>
          </Pane>
        </div>
      </div>

      {/* Matches & Capture Groups table */}
      <Pane>
        <PaneHeader
          title="Matches & Capture Groups"
          meta={result.ok ? `${result.matches.length} rows` : "0 rows"}
        />
        <div className="max-h-[340px] overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-surface-subtle">
              <tr className="border-b border-border font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                <th className="w-12 px-3.5 py-2">#</th>
                <th className="px-3.5 py-2">Match</th>
                <th className="whitespace-nowrap px-3.5 py-2">Range</th>
                <th className="whitespace-nowrap px-3.5 py-2">Length</th>
                <th className="px-3.5 py-2">Capture Groups</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.ok && result.matches.length > 0 ? (
                result.matches.map((match, idx) => (
                  <tr
                    key={`${idx}-${match.index}-${match.end}`}
                    className="align-top transition-colors hover:bg-surface-subtle/30"
                  >
                    <td className="px-3.5 py-2.5 font-mono text-ink-muted tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-ink break-all">
                      {match.match.length > 0 ? (
                        match.match
                      ) : (
                        <MonoBadge tone="warn">empty</MonoBadge>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-ink-secondary tabular-nums">
                      {match.index}–{match.end}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-ink-secondary tabular-nums">
                      {match.end - match.index}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {match.groups.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {match.groups.map((g) => (
                            <div
                              key={g.index}
                              className="inline-flex items-center gap-1.5 rounded border border-border bg-surface-subtle/50 px-2 py-0.5 font-mono text-[11px]"
                            >
                              <span className="font-semibold text-accent">
                                ${g.index}
                                {g.name ? `:${g.name}` : ""}
                              </span>
                              <span className="text-ink-muted">=</span>
                              <span className="max-w-[260px] truncate text-ink">
                                {g.value !== undefined ? g.value : "undefined"}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3.5 py-6 text-center text-xs text-ink-muted"
                  >
                    {result.ok
                      ? "No matches for the current pattern and test string."
                      : "Fix the regular expression error to view matches."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Pane>

      {/* Collapsible Reference Cheatsheet */}
      {showCheatsheet ? (
        <Pane>
          <PaneHeader
            title="Reference Cheatsheet"
            meta="Click any token to insert into pattern"
          />
          <div className="grid grid-cols-1 gap-4 p-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {REGEX_CHEATSHEET.map((section) => (
              <div key={section.id} className="space-y-2">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  {section.title}
                </h3>
                <ul className="space-y-1.5">
                  {section.items.map((item) => (
                    <li key={item.token}>
                      <button
                        type="button"
                        onClick={() => insertToken(section.id, item.token)}
                        title={`Example: ${item.example}`}
                        className="group flex w-full cursor-pointer items-start justify-between gap-2 rounded-md border border-border bg-surface px-2 py-1.5 text-left transition-colors hover:border-border-strong hover:bg-surface-subtle/60"
                      >
                        <div className="min-w-0">
                          <code className="block font-mono text-xs font-semibold text-accent">
                            {item.token}
                          </code>
                          <span className="block text-[11px] leading-4 text-ink-secondary">
                            {item.label}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Pane>
      ) : null}
    </ToolShell>
  );
}
