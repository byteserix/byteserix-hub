"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, RefreshCw, RotateCcw, Sparkles } from "lucide-react";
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
  type BadgeTone,
} from "@/components/ui/Primitives";
import {
  compareDigestsConstantTime,
  computeHash,
  computeHmacSha256,
  generateBatch,
  generatePassword,
  type GeneratedPassword,
  type HashAlgorithm,
  type IdKind,
  type PasswordOptions,
  type PasswordStrength,
} from "@/lib/tools/generators";
import { getToolBySlug } from "@/lib/tools/registry";

type GeneratorTab = "ids" | "hash" | "password";

const TAB_OPTIONS: { value: GeneratorTab; label: string }[] = [
  { value: "ids", label: "IDs (UUID / ULID)" },
  { value: "hash", label: "Hashes & HMAC" },
  { value: "password", label: "Password" },
];

const ID_KIND_OPTIONS: { value: IdKind; label: string }[] = [
  { value: "uuid-v4", label: "UUID v4" },
  { value: "uuid-v7", label: "UUID v7" },
  { value: "ulid", label: "ULID" },
];

const BATCH_COUNT_OPTIONS: { value: string; label: string }[] = [
  { value: "1", label: "1" },
  { value: "5", label: "5" },
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
];

const HASH_ALGO_OPTIONS: { value: HashAlgorithm; label: string }[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-384", label: "SHA-384" },
  { value: "SHA-512", label: "SHA-512" },
];

const SAMPLE_HASH_INPUT = '{"service":"byteserix-hub","event":"deploy","env":"prod"}';
const SAMPLE_HMAC_SECRET = "bx_local_dev_signing_key";

const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 24,
  upper: true,
  lower: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
};

const STRENGTH_META: Record<
  PasswordStrength,
  { label: string; tone: BadgeTone; barClass: string; percent: number }
> = {
  weak: { label: "Weak", tone: "err", barClass: "bg-err", percent: 25 },
  fair: { label: "Fair", tone: "warn", barClass: "bg-warn", percent: 50 },
  strong: { label: "Strong", tone: "info", barClass: "bg-info", percent: 75 },
  "very-strong": { label: "Very Strong", tone: "ok", barClass: "bg-ok", percent: 100 },
};

const textEncoder = new TextEncoder();

function estimatePoolSize(options: PasswordOptions): number {
  const upper = options.excludeAmbiguous ? 24 : 26;
  const lower = options.excludeAmbiguous ? 24 : 26;
  const digits = options.excludeAmbiguous ? 8 : 10;
  const symbols = options.excludeAmbiguous ? 24 : 28;
  return (
    (options.upper ? upper : 0) +
    (options.lower ? lower : 0) +
    (options.digits ? digits : 0) +
    (options.symbols ? symbols : 0)
  );
}

function getIdSpec(kind: IdKind): string {
  if (kind === "uuid-v4") return "RFC 9562 · 122-bit random";
  if (kind === "uuid-v7") return "RFC 9562 · 48-bit ms ts + monotonic rand";
  return "Crockford Base32 · 48-bit ms ts + 80-bit rand";
}

export function GeneratorsTool() {
  const tool = getToolBySlug("generators")!;
  const [tab, setTab] = useState<GeneratorTab>("ids");

  // IDs state
  const [idKind, setIdKind] = useState<IdKind>("uuid-v7");
  const [batchCount, setBatchCount] = useState<number>(5);
  const [ids, setIds] = useState<string[]>([]);

  // Hash & HMAC state
  const [hashInput, setHashInput] = useState<string>(SAMPLE_HASH_INPUT);
  const [hashAlgo, setHashAlgo] = useState<HashAlgorithm>("SHA-256");
  const [digest, setDigest] = useState<string>("");
  const [hashError, setHashError] = useState<string | null>(null);
  const [hmacSecret, setHmacSecret] = useState<string>("");
  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [hmacDigest, setHmacDigest] = useState<string>("");
  const [compareExpected, setCompareExpected] = useState<string>("");
  const [compareTarget, setCompareTarget] = useState<"hash" | "hmac">("hash");

  // Password state
  const [passwordOptions, setPasswordOptions] = useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);
  const [generatedPassword, setGeneratedPassword] = useState<GeneratedPassword | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const regenerateIds = useCallback((kind: IdKind, count: number) => {
    setIds(generateBatch(kind, count));
  }, []);

  const regeneratePassword = useCallback((opts: PasswordOptions) => {
    try {
      const next = generatePassword(opts);
      setGeneratedPassword(next);
      setPasswordError(null);
    } catch (err) {
      setGeneratedPassword(null);
      setPasswordError(err instanceof Error ? err.message : "Failed to generate password.");
    }
  }, []);

  // Generate initial CSPRNG outputs client-side to avoid SSR hydration mismatches.
  useEffect(() => {
    regenerateIds(idKind, batchCount);
    regeneratePassword(passwordOptions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live SHA hash calculation.
  useEffect(() => {
    let cancelled = false;
    computeHash(hashInput, hashAlgo)
      .then((hex) => {
        if (!cancelled) {
          setDigest(hex);
          setHashError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDigest("");
          setHashError(err instanceof Error ? err.message : "Web Crypto hashing failed.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hashInput, hashAlgo]);

  // Live HMAC-SHA256 calculation when secret is provided.
  useEffect(() => {
    if (!hmacSecret) {
      setHmacDigest("");
      return;
    }
    let cancelled = false;
    computeHmacSha256(hashInput, hmacSecret)
      .then((hex) => {
        if (!cancelled) {
          setHmacDigest(hex);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHmacDigest("");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hashInput, hmacSecret]);

  const handleKindChange = (nextKind: IdKind) => {
    setIdKind(nextKind);
    regenerateIds(nextKind, batchCount);
  };

  const handleBatchCountChange = (raw: string) => {
    const nextCount = Number(raw);
    setBatchCount(nextCount);
    regenerateIds(idKind, nextCount);
  };

  const handleUpdatePasswordOption = <K extends keyof PasswordOptions>(
    key: K,
    value: PasswordOptions[K],
  ) => {
    const nextOpts = { ...passwordOptions, [key]: value };
    setPasswordOptions(nextOpts);
    regeneratePassword(nextOpts);
  };

  const handleLoadSample = () => {
    if (tab === "ids") {
      setIdKind("uuid-v7");
      setBatchCount(5);
      regenerateIds("uuid-v7", 5);
    } else if (tab === "hash") {
      setHashInput(SAMPLE_HASH_INPUT);
      setHmacSecret(SAMPLE_HMAC_SECRET);
      setHashAlgo("SHA-256");
      setCompareTarget("hash");
    } else {
      setPasswordOptions(DEFAULT_PASSWORD_OPTIONS);
      regeneratePassword(DEFAULT_PASSWORD_OPTIONS);
    }
  };

  const handleClear = () => {
    if (tab === "ids") {
      setIds([]);
    } else if (tab === "hash") {
      setHashInput("");
      setHmacSecret("");
      setCompareExpected("");
    } else {
      setGeneratedPassword(null);
      setPasswordError(null);
    }
  };

  const allIdsText = useMemo(() => ids.join("\n"), [ids]);
  const hashInputBytes = useMemo(() => textEncoder.encode(hashInput).length, [hashInput]);

  const activeCompareDigest = compareTarget === "hmac" ? hmacDigest : digest;
  const hasCompareInput = compareExpected.trim().length > 0 && activeCompareDigest.length > 0;
  const compareMatches = hasCompareInput
    ? compareDigestsConstantTime(activeCompareDigest, compareExpected)
    : false;

  const strengthMeta = generatedPassword ? STRENGTH_META[generatedPassword.strength] : null;
  const poolSize = useMemo(() => estimatePoolSize(passwordOptions), [passwordOptions]);

  return (
    <ToolShell
      tool={tool}
      actions={
        <>
          <ActionButton onClick={handleLoadSample}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Load Sample</span>
          </ActionButton>
          <ActionButton variant="ghost" onClick={handleClear}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Clear</span>
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <SegmentedControl
            ariaLabel="Generator mode"
            options={TAB_OPTIONS}
            value={tab}
            onChange={setTab}
          />
          {tab === "ids" ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatPill label="Spec" value={getIdSpec(idKind)} />
              <StatPill label="Generated" value={ids.length} />
            </div>
          ) : tab === "hash" ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatPill label="Algorithm" value={hashAlgo} />
              <StatPill label="Input" value={`${hashInputBytes} B`} />
              <StatPill label="Digest" value={digest ? `${digest.length * 4} bits` : "—"} />
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <StatPill label="Length" value={passwordOptions.length} />
              <StatPill label="Pool" value={`${poolSize} chars`} />
              <StatPill
                label="Entropy"
                value={generatedPassword ? `${generatedPassword.entropyBits} bits` : "—"}
                tone={strengthMeta?.tone ?? "neutral"}
              />
            </div>
          )}
        </>
      }
    >
      {/* ----------------------------- IDs Tab ------------------------------ */}
      {tab === "ids" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                  Kind
                </span>
                <SegmentedControl
                  ariaLabel="Identifier kind"
                  options={ID_KIND_OPTIONS}
                  value={idKind}
                  onChange={handleKindChange}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                  Count
                </span>
                <SegmentedControl
                  ariaLabel="Batch count"
                  options={BATCH_COUNT_OPTIONS}
                  value={String(batchCount)}
                  onChange={handleBatchCountChange}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ActionButton variant="primary" onClick={() => regenerateIds(idKind, batchCount)}>
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Regenerate</span>
              </ActionButton>
              <CopyButton text={allIdsText} label="Copy All" disabled={ids.length === 0} />
            </div>
          </div>

          <Pane>
            <PaneHeader
              title="Generated Identifiers"
              meta={`${ids.length} items · Web Crypto CSPRNG`}
              actions={<MonoBadge tone="accent">{idKind}</MonoBadge>}
            />
            {ids.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-ink-muted">
                No identifiers generated. Click Regenerate to create a fresh batch.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {ids.map((value, idx) => (
                  <li
                    key={`${value}-${idx}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2 hover:bg-surface-subtle/35"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-6 shrink-0 font-mono text-[11px] text-ink-muted tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <code className="truncate select-all font-mono text-[13px] text-ink tabular-nums">
                        {value}
                      </code>
                    </div>
                    <CopyButton text={value} label="Copy" variant="ghost" />
                  </li>
                ))}
              </ul>
            )}
          </Pane>
        </div>
      ) : null}

      {/* -------------------------- Hashes & HMAC --------------------------- */}
      {tab === "hash" ? (
        <div className="flex flex-col gap-4">
          {hashError ? (
            <NoticeBanner tone="err" title="Hashing Error">
              {hashError}
            </NoticeBanner>
          ) : null}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Pane>
              <PaneHeader
                title="Payload Input"
                meta={`${hashInputBytes} B · ${hashInput.length} chars`}
                actions={<CopyButton text={hashInput} label="Copy" />}
              />
              <CodeArea
                id="hash-input"
                aria-label="Hash payload input"
                value={hashInput}
                onChange={(e) => setHashInput(e.target.value)}
                rows={8}
                placeholder="Enter text or JSON payload to digest..."
                className="min-h-[200px] flex-1"
              />
            </Pane>

            <Pane>
              <PaneHeader
                title="Digest Output"
                meta={hashAlgo}
                actions={
                  <SegmentedControl
                    ariaLabel="Hash algorithm"
                    options={HASH_ALGO_OPTIONS}
                    value={hashAlgo}
                    onChange={setHashAlgo}
                  />
                }
              />
              <div className="flex flex-1 flex-col gap-4 p-3.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
                      {hashAlgo} Hex Digest
                    </span>
                    <CopyButton text={digest} label="Copy" disabled={!digest} />
                  </div>
                  <div className="rounded-md border border-border bg-surface-subtle/40 px-3 py-2.5">
                    <code className="block select-all break-all font-mono text-xs leading-5 text-ink tabular-nums">
                      {digest || "—"}
                    </code>
                  </div>
                </div>

                <div className="space-y-2 border-t border-border pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="hmac-secret"
                      className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-secondary"
                    >
                      HMAC-SHA256 Secret (Optional)
                    </label>
                    <CopyButton text={hmacDigest} label="Copy HMAC" disabled={!hmacDigest} />
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="hmac-secret"
                      type={showSecret ? "text" : "password"}
                      value={hmacSecret}
                      onChange={(e) => setHmacSecret(e.target.value)}
                      placeholder="Enter signing secret to compute HMAC-SHA256..."
                      className="h-8.5 w-full rounded-md border border-border bg-surface pl-3 pr-9 font-mono text-xs text-ink placeholder:text-ink-muted/75 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/35"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((prev) => !prev)}
                      aria-label={showSecret ? "Hide secret" : "Show secret"}
                      className="absolute right-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-ink-muted hover:text-ink"
                    >
                      {showSecret ? (
                        <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                  {hmacSecret ? (
                    <div className="rounded-md border border-border bg-surface-subtle/40 px-3 py-2.5">
                      <code className="block select-all break-all font-mono text-xs leading-5 text-ink tabular-nums">
                        {hmacDigest || "Computing..."}
                      </code>
                    </div>
                  ) : (
                    <p className="text-xs text-ink-muted">
                      Leave empty if you only need a plain {hashAlgo} digest.
                    </p>
                  )}
                </div>
              </div>
            </Pane>
          </div>

          <Pane>
            <PaneHeader
              title="Constant-Time Digest Compare"
              meta="UTF-8 byte XOR accumulation"
              actions={
                <SegmentedControl
                  ariaLabel="Digest to compare"
                  options={[
                    { value: "hash", label: hashAlgo },
                    { value: "hmac", label: "HMAC-SHA256", disabled: !hmacSecret },
                  ]}
                  value={compareTarget}
                  onChange={setCompareTarget}
                />
              }
            />
            <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center">
              <input
                id="digest-compare-input"
                type="text"
                value={compareExpected}
                aria-label="Expected digest to compare"
                onChange={(e) => setCompareExpected(e.target.value)}
                placeholder={`Paste expected ${compareTarget === "hmac" ? "HMAC-SHA256" : hashAlgo} hex digest...`}
                className="h-8.5 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 font-mono text-xs text-ink placeholder:text-ink-muted/75 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/35"
              />
              <div className="shrink-0">
                {!compareExpected.trim() ? (
                  <MonoBadge tone="neutral">Awaiting Input</MonoBadge>
                ) : !activeCompareDigest ? (
                  <MonoBadge tone="warn">No Active Digest</MonoBadge>
                ) : compareMatches ? (
                  <MonoBadge tone="ok">Match</MonoBadge>
                ) : (
                  <MonoBadge tone="err">Mismatch</MonoBadge>
                )}
              </div>
            </div>
          </Pane>
        </div>
      ) : null}

      {/* ---------------------------- Password ------------------------------ */}
      {tab === "password" ? (
        <div className="flex flex-col gap-4">
          {passwordError ? (
            <NoticeBanner tone="err" title="Configuration Error">
              {passwordError}
            </NoticeBanner>
          ) : null}

          <Pane>
            <PaneHeader
              title="Generated Password"
              meta="Unbiased CSPRNG rejection sampling"
              actions={
                <>
                  <ActionButton variant="primary" onClick={() => regeneratePassword(passwordOptions)}>
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Regenerate</span>
                  </ActionButton>
                  <CopyButton
                    text={generatedPassword?.value ?? ""}
                    label="Copy Password"
                    disabled={!generatedPassword}
                  />
                </>
              }
            />
            <div className="space-y-4 p-4">
              <div className="rounded-md border border-border bg-surface-subtle/40 px-4 py-4">
                <code className="block select-all break-all font-mono text-lg font-medium leading-7 tracking-[0.03em] text-ink sm:text-xl">
                  {generatedPassword?.value ?? "—"}
                </code>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                      Strength
                    </span>
                    {strengthMeta ? (
                      <MonoBadge tone={strengthMeta.tone}>{strengthMeta.label}</MonoBadge>
                    ) : (
                      <MonoBadge tone="neutral">—</MonoBadge>
                    )}
                  </div>
                  <span className="font-mono text-xs text-ink-secondary tabular-nums">
                    {generatedPassword ? `${generatedPassword.entropyBits} bits entropy` : "0 bits"}
                  </span>
                </div>

                <div className="grid h-2 grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((segment) => {
                    const filled = strengthMeta ? (segment + 1) * 25 <= strengthMeta.percent : false;
                    return (
                      <div
                        key={segment}
                        className={`rounded-sm border border-border/60 transition-colors ${
                          filled && strengthMeta ? strengthMeta.barClass : "bg-surface-subtle"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </Pane>

          <Pane>
            <PaneHeader title="Character Policy" meta={`${passwordOptions.length} chars · ${poolSize} symbol pool`} />
            <div className="grid grid-cols-1 gap-5 p-4 lg:grid-cols-2">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password-length-slider"
                    className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-secondary"
                  >
                    Length (8 – 64)
                  </label>
                  <input
                    type="number"
                    min={8}
                    max={64}
                    aria-label="Password length number"
                    value={passwordOptions.length}
                    onChange={(e) => {
                      const parsed = Number(e.target.value);
                      if (Number.isFinite(parsed)) {
                        const clamped = Math.max(8, Math.min(64, Math.floor(parsed)));
                        handleUpdatePasswordOption("length", clamped);
                      }
                    }}
                    className="h-7 w-16 rounded border border-border bg-surface px-2 text-center font-mono text-xs text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/35"
                  />
                </div>
                <input
                  id="password-length-slider"
                  type="range"
                  min={8}
                  max={64}
                  value={passwordOptions.length}
                  onChange={(e) => handleUpdatePasswordOption("length", Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-accent"
                />
                <div className="flex justify-between font-mono text-[10px] text-ink-muted tabular-nums">
                  <span>8</span>
                  <span>16</span>
                  <span>24</span>
                  <span>32</span>
                  <span>48</span>
                  <span>64</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    { key: "upper", label: "Upper", hint: "A–Z" },
                    { key: "lower", label: "Lower", hint: "a–z" },
                    { key: "digits", label: "Digits", hint: "0–9" },
                    { key: "symbols", label: "Symbols", hint: "!@#..." },
                    { key: "excludeAmbiguous", label: "Exclude Ambiguous", hint: "0O1lI|`'\"" },
                  ] as const
                ).map((item) => {
                  const checked = passwordOptions[item.key];
                  return (
                    <label
                      key={item.key}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 transition-colors ${
                        item.key === "excludeAmbiguous" ? "sm:col-span-2" : ""
                      } ${
                        checked
                          ? "border-accent/40 bg-accent-soft/60 text-ink"
                          : "border-border bg-surface text-ink-secondary hover:border-border-strong"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => handleUpdatePasswordOption(item.key, e.target.checked)}
                          className="h-3.5 w-3.5 rounded border-border accent-accent"
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">{item.hint}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </Pane>
        </div>
      ) : null}
    </ToolShell>
  );
}
