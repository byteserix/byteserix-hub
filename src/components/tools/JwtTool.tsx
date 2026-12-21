"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  FileKey2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/registry";
import {
  createSampleJwt,
  decodeJwt,
  verifyJwtHmac,
  type ClaimStatus,
  type JwtVerifyResult,
} from "@/lib/tools/jwt";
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
  type BadgeTone,
} from "@/components/ui/Primitives";

const SAMPLE_SECRET = "byteserix-local-dev-secret";
const textEncoder = new TextEncoder();

function statusToTone(status: ClaimStatus): BadgeTone {
  switch (status) {
    case "valid":
      return "ok";
    case "expired":
      return "err";
    case "not-yet-valid":
      return "warn";
    case "info":
    default:
      return "info";
  }
}

export function JwtTool({ tool }: { tool: ToolDefinition }) {
  const [token, setToken] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [showSecret, setShowSecret] = useState<boolean>(true);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [verifyResult, setVerifyResult] = useState<JwtVerifyResult | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const userEditedRef = useRef<boolean>(false);

  useEffect(() => {
    let active = true;
    createSampleJwt(SAMPLE_SECRET)
      .then((sample) => {
        if (!active || userEditedRef.current) return;
        setToken(sample);
        setSecret(SAMPLE_SECRET);
        setNowMs(Date.now());
      })
      .catch(() => {
        // Fallback quietly if Web Crypto is unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    return decodeJwt(token, nowMs ?? 0);
  }, [token, nowMs]);

  const cleanedToken = useMemo(
    () => token.trim().replace(/^Bearer\s+/i, ""),
    [token]
  );

  const headerJson = useMemo(
    () => (decoded?.ok ? JSON.stringify(decoded.header, null, 2) : ""),
    [decoded]
  );

  const payloadJson = useMemo(
    () => (decoded?.ok ? JSON.stringify(decoded.payload, null, 2) : ""),
    [decoded]
  );

  const tokenBytes = useMemo(
    () => (cleanedToken ? textEncoder.encode(cleanedToken).length : 0),
    [cleanedToken]
  );

  const hasExpiredClaim = Boolean(
    decoded?.ok && decoded.claims.some((c) => c.status === "expired")
  );
  const hasFutureClaim = Boolean(
    decoded?.ok && decoded.claims.some((c) => c.status === "not-yet-valid")
  );

  const handleLoadSample = useCallback(async () => {
    userEditedRef.current = true;
    setVerifyResult(null);
    const sample = await createSampleJwt(SAMPLE_SECRET);
    setToken(sample);
    setSecret(SAMPLE_SECRET);
    setNowMs(Date.now());
  }, []);

  const handleClear = useCallback(() => {
    userEditedRef.current = true;
    setToken("");
    setSecret("");
    setVerifyResult(null);
  }, []);

  const handleTokenChange = (value: string) => {
    userEditedRef.current = true;
    setToken(value);
    setVerifyResult(null);
    setNowMs(Date.now());
  };

  const handleSecretChange = (value: string) => {
    setSecret(value);
    setVerifyResult(null);
  };

  const handleVerify = useCallback(async () => {
    if (!token.trim()) return;
    setVerifying(true);
    try {
      const res = await verifyJwtHmac(token, secret);
      setVerifyResult(res);
    } finally {
      setVerifying(false);
    }
  }, [token, secret]);

  const actions = (
    <>
      <ActionButton onClick={handleLoadSample}>
        <FileKey2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Load Sample</span>
      </ActionButton>
      <ActionButton onClick={handleClear} disabled={!token && !secret}>
        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Clear</span>
      </ActionButton>
    </>
  );

  const toolbar = (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <form
        className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void handleVerify();
        }}
      >
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted whitespace-nowrap">
          HMAC Verify
        </span>
        <div className="relative flex min-w-[220px] flex-1 max-w-md items-center">
          <input
            type={showSecret ? "text" : "password"}
            value={secret}
            onChange={(e) => handleSecretChange(e.target.value)}
            placeholder="Shared secret (HS256 / HS384 / HS512)"
            aria-label="HMAC shared secret"
            spellCheck={false}
            autoComplete="off"
            className="h-7 w-full rounded-md border border-border bg-surface pl-2.5 pr-8 font-mono text-xs text-ink placeholder:text-ink-muted/75 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40"
          />
          <button
            type="button"
            onClick={() => setShowSecret((prev) => !prev)}
            aria-label={showSecret ? "Hide secret" : "Show secret"}
            className="absolute right-1.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-ink-muted hover:text-ink"
          >
            {showSecret ? (
              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <ActionButton
          type="submit"
          variant="primary"
          disabled={!decoded?.ok || verifying}
        >
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{verifying ? "Verifying..." : "Verify"}</span>
        </ActionButton>

        {verifyResult ? (
          verifyResult.ok ? (
            <MonoBadge tone="ok">
              <ShieldCheck className="h-3 w-3" strokeWidth={2} />
              <span>Verified</span>
            </MonoBadge>
          ) : (
            <MonoBadge tone="err">
              <ShieldAlert className="h-3 w-3" strokeWidth={2} />
              <span>Invalid signature</span>
            </MonoBadge>
          )
        ) : null}
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <StatPill
          label="Alg"
          value={decoded?.ok ? decoded.algorithm : "—"}
          tone={decoded?.ok ? "accent" : "neutral"}
        />
        <StatPill label="Bytes" value={`${tokenBytes} B`} />
        <StatPill label="Chars" value={cleanedToken.length.toLocaleString()} />
      </div>
    </div>
  );

  return (
    <ToolShell tool={tool} actions={actions} toolbar={toolbar}>
      <div className="min-h-[40px]">
        {!decoded ? (
          <NoticeBanner tone="info">
            Paste a raw JWT (or <span className="font-mono">Bearer &lt;token&gt;</span>) to decode
            header, payload, and standard claims locally.
          </NoticeBanner>
        ) : !decoded.ok ? (
          <NoticeBanner tone="err" title="Decode Error">
            <span className="font-mono text-xs">{decoded.error}</span>
          </NoticeBanner>
        ) : verifyResult && !verifyResult.ok ? (
          <NoticeBanner tone="err" title="Signature Verification Failed">
            {verifyResult.message}
          </NoticeBanner>
        ) : verifyResult && verifyResult.ok ? (
          <NoticeBanner tone="ok" title="Signature Verified">
            {verifyResult.message} Verification ran locally via Web Crypto API.
          </NoticeBanner>
        ) : hasExpiredClaim ? (
          <NoticeBanner tone="warn" title="Token Expired">
            Decoded successfully, but one or more time claims (<span className="font-mono">exp</span>) are in the past.
          </NoticeBanner>
        ) : hasFutureClaim ? (
          <NoticeBanner tone="warn" title="Not Yet Valid">
            Decoded successfully, but <span className="font-mono">nbf</span> or <span className="font-mono">iat</span> is in the future.
          </NoticeBanner>
        ) : (
          <NoticeBanner tone="ok">
            Decoded <span className="font-mono font-medium text-ink">{decoded.algorithm}</span> token
            with {decoded.claims.length} standard {decoded.claims.length === 1 ? "claim" : "claims"}.
            Enter the shared secret above to verify HMAC signatures.
          </NoticeBanner>
        )}
      </div>

      {/* Main split-pane layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left column: input + color-coded parts */}
        <div className="flex min-w-0 flex-col gap-4">
          <Pane>
            <PaneHeader
              title="Encoded Token"
              meta="header.payload.signature"
              actions={<CopyButton text={cleanedToken} label="Copy Token" />}
            />
            <CodeArea
              value={token}
              onChange={(e) => handleTokenChange(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              invalid={Boolean(decoded && !decoded.ok)}
              aria-label="Encoded JWT input"
              className="min-h-[180px]"
            />
          </Pane>

          <Pane className="flex-1">
            <PaneHeader
              title="Segmented View"
              actions={
                <div className="flex items-center gap-1.5">
                  <MonoBadge tone="accent">Header</MonoBadge>
                  <MonoBadge tone="info">Payload</MonoBadge>
                  <MonoBadge tone="ok">Signature</MonoBadge>
                </div>
              }
            />
            <div className="min-h-[180px] flex-1 bg-surface p-3.5 font-mono text-[13px] leading-[1.7] break-all">
              {decoded?.ok ? (
                <>
                  <span className="rounded-[3px] bg-accent-soft px-0.5 text-accent">
                    {decoded.rawParts[0]}
                  </span>
                  <span className="font-semibold text-ink-muted">.</span>
                  <span className="rounded-[3px] bg-info/10 px-0.5 text-info">
                    {decoded.rawParts[1]}
                  </span>
                  <span className="font-semibold text-ink-muted">.</span>
                  <span className="rounded-[3px] bg-ok/10 px-0.5 text-ok">
                    {decoded.rawParts[2] || "⟨empty⟩"}
                  </span>
                </>
              ) : (
                <p className="text-xs text-ink-muted">
                  Color-coded JWT segments appear here once a valid 3-part token is entered.
                </p>
              )}
            </div>
          </Pane>
        </div>

        {/* Right column: decoded Header & Payload JSON */}
        <div className="flex min-w-0 flex-col gap-4">
          <Pane>
            <PaneHeader
              title="Header"
              meta="JOSE"
              actions={
                <>
                  {decoded?.ok ? (
                    <MonoBadge tone="accent">{decoded.algorithm}</MonoBadge>
                  ) : null}
                  <CopyButton text={headerJson} label="Copy JSON" />
                </>
              }
            />
            <pre className="min-h-[130px] overflow-x-auto bg-surface-subtle/20 px-3.5 py-3 font-mono text-[13px] leading-[1.6] text-ink">
              {headerJson || (
                <span className="text-xs text-ink-muted">Decoded header JSON</span>
              )}
            </pre>
          </Pane>

          <Pane className="flex-1">
            <PaneHeader
              title="Payload"
              meta={decoded?.ok ? `${Object.keys(decoded.payload).length} keys` : undefined}
              actions={<CopyButton text={payloadJson} label="Copy JSON" variant="primary" />}
            />
            <pre className="min-h-[230px] flex-1 overflow-x-auto bg-surface-subtle/20 px-3.5 py-3 font-mono text-[13px] leading-[1.6] text-ink">
              {payloadJson || (
                <span className="text-xs text-ink-muted">Decoded payload JSON</span>
              )}
            </pre>
          </Pane>
        </div>
      </div>

      {/* Claims Inspection Table */}
      <Pane>
        <PaneHeader
          title="Claims Inspection"
          meta={decoded?.ok ? `${decoded.claims.length} standard claims` : "0 claims"}
          actions={
            nowMs !== null ? (
              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                Evaluated {new Date(nowMs).toISOString().replace("T", " ").slice(0, 19)} UTC
              </span>
            ) : null
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-surface-subtle/40 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                <th className="px-3.5 py-2">Claim</th>
                <th className="px-3.5 py-2">Status</th>
                <th className="px-3.5 py-2">Value / UTC ISO</th>
                <th className="px-3.5 py-2">Raw</th>
                <th className="px-3.5 py-2">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {decoded?.ok && decoded.claims.length > 0 ? (
                decoded.claims.map((claim) => (
                  <tr
                    key={claim.key}
                    className="transition-colors hover:bg-surface-subtle/30"
                  >
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-ink">
                          {claim.key}
                        </span>
                        <span className="text-ink-muted">{claim.label}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <MonoBadge tone={statusToTone(claim.status)}>
                        {claim.status}
                      </MonoBadge>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-ink tabular-nums">
                      {claim.formatted}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-ink-secondary tabular-nums">
                      {typeof claim.value === "string"
                        ? claim.value
                        : JSON.stringify(claim.value)}
                    </td>
                    <td className="px-3.5 py-2.5 text-ink-secondary tabular-nums">
                      {claim.detail ?? "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3.5 py-6 text-center text-xs text-ink-muted"
                  >
                    {decoded?.ok
                      ? "No standard registered claims (iss, sub, aud, jti, iat, nbf, exp) found in payload."
                      : "Decode a valid JWT to inspect registered claims."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Pane>
    </ToolShell>
  );
}
