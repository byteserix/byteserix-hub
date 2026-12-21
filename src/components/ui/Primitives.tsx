"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  ShieldCheck,
  Star,
  XCircle,
} from "lucide-react";
import {
  getToolNeighbors,
  TOOL_COUNT_LABEL,
  type ToolDefinition,
} from "@/lib/tools/registry";
import { useFavorites } from "@/components/providers/FavoritesProvider";

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export type BadgeTone = "neutral" | "accent" | "ok" | "warn" | "err" | "info";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ControlSize = "sm" | "md";
export type NoticeTone = "info" | "ok" | "warn" | "err";

/* -------------------------------------------------------------------------- */
/*                                 MonoBadge                                  */
/* -------------------------------------------------------------------------- */

export interface MonoBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "border-border bg-surface-subtle text-ink-secondary",
  accent: "border-accent/35 bg-accent-soft text-accent",
  ok: "border-ok/30 bg-ok/10 text-ok",
  warn: "border-warn/30 bg-warn/10 text-warn",
  err: "border-err/30 bg-err/10 text-err",
  info: "border-info/30 bg-info/10 text-info",
};

export function MonoBadge({
  tone = "neutral",
  children,
  className,
}: MonoBadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-4 tracking-[0.04em] uppercase tabular-nums whitespace-nowrap",
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  StatPill                                  */
/* -------------------------------------------------------------------------- */

export interface StatPillProps {
  label: string;
  value: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const STAT_VALUE_TONES: Record<BadgeTone, string> = {
  neutral: "text-ink",
  accent: "text-accent",
  ok: "text-ok",
  warn: "text-warn",
  err: "text-err",
  info: "text-info",
};

export function StatPill({
  label,
  value,
  tone = "neutral",
  className,
}: StatPillProps) {
  return (
    <div
      className={cx(
        "inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1 text-xs",
        className,
      )}
    >
      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
        {label}
      </span>
      <span
        className={cx(
          "font-mono text-xs font-medium tabular-nums",
          STAT_VALUE_TONES[tone],
        )}
      >
        {value}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                ActionButton                                */
/* -------------------------------------------------------------------------- */

export interface ActionButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ControlSize;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "border-accent bg-accent text-white hover:bg-accent-hover hover:border-accent-hover",
  secondary:
    "border-border bg-surface text-ink hover:border-border-strong hover:bg-surface-subtle",
  ghost:
    "border-transparent bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink",
  danger:
    "border-err/40 bg-err/10 text-err hover:bg-err/15 hover:border-err/60",
};

const BUTTON_SIZES: Record<ControlSize, string> = {
  sm: "h-7 gap-1.5 px-2.5 text-xs",
  md: "h-8.5 gap-2 px-3 text-[13px]",
};

export function ActionButton({
  variant = "secondary",
  size = "sm",
  type = "button",
  className,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-45",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                 CopyButton                                 */
/* -------------------------------------------------------------------------- */

export interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: ControlSize;
  variant?: ButtonVariant;
  disabled?: boolean;
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  size = "sm",
  variant = "secondary",
  disabled = false,
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  }, [text]);

  return (
    <ActionButton
      variant={variant}
      size={size}
      onClick={handleCopy}
      disabled={disabled || text.length === 0}
      aria-live="polite"
      className={cx(copied && variant !== "primary" && "border-ok/40 text-ok", className)}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" strokeWidth={2} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </ActionButton>
  );
}

/* -------------------------------------------------------------------------- */
/*                              SegmentedControl                              */
/* -------------------------------------------------------------------------- */

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: ControlSize;
  ariaLabel?: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "sm",
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cx(
        "inline-flex items-center rounded-md border border-border bg-surface-subtle p-0.5",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            title={option.title}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            className={cx(
              "inline-flex cursor-pointer items-center justify-center rounded-[5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-45",
              size === "sm" ? "h-6 px-2.5 text-xs" : "h-7 px-3 text-[13px]",
              active
                ? "border border-border bg-surface text-ink"
                : "border border-transparent text-ink-secondary hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Pane & Header                                */
/* -------------------------------------------------------------------------- */

export interface PaneProps {
  children: ReactNode;
  className?: string;
}

export function Pane({ children, className }: PaneProps) {
  return (
    <section
      className={cx(
        "flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface",
        className,
      )}
    >
      {children}
    </section>
  );
}

export interface PaneHeaderProps {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PaneHeader({
  title,
  meta,
  actions,
  className,
}: PaneHeaderProps) {
  return (
    <div
      className={cx(
        "flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3 py-1.5",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-secondary">
          {title}
        </span>
        {meta ? (
          <span className="font-mono text-[11px] text-ink-muted tabular-nums">
            {meta}
          </span>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  CodeArea                                  */
/* -------------------------------------------------------------------------- */

export interface CodeAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function CodeArea({
  invalid = false,
  className,
  spellCheck = false,
  autoComplete = "off",
  autoCapitalize = "off",
  ...props
}: CodeAreaProps) {
  return (
    <textarea
      spellCheck={spellCheck}
      autoComplete={autoComplete}
      autoCapitalize={autoCapitalize}
      aria-invalid={invalid || undefined}
      className={cx(
        "w-full resize-y bg-surface px-3.5 py-3 font-mono text-[13px] leading-[1.6] text-ink caret-accent placeholder:text-ink-muted/75 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-subtle/50 disabled:text-ink-muted",
        invalid && "bg-err/[0.03] ring-1 ring-inset ring-err/45",
        className,
      )}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                NoticeBanner                                */
/* -------------------------------------------------------------------------- */

export interface NoticeBannerProps {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const NOTICE_STYLES: Record<NoticeTone, { box: string; iconColor: string }> = {
  info: {
    box: "border-border border-l-info bg-info/[0.06] text-ink",
    iconColor: "text-info",
  },
  ok: {
    box: "border-border border-l-ok bg-ok/[0.06] text-ink",
    iconColor: "text-ok",
  },
  warn: {
    box: "border-border border-l-warn bg-warn/[0.07] text-ink",
    iconColor: "text-warn",
  },
  err: {
    box: "border-border border-l-err bg-err/[0.07] text-ink",
    iconColor: "text-err",
  },
};

function NoticeIcon({ tone, className }: { tone: NoticeTone; className?: string }) {
  switch (tone) {
    case "ok":
      return <CheckCircle2 className={className} strokeWidth={1.75} />;
    case "warn":
      return <AlertTriangle className={className} strokeWidth={1.75} />;
    case "err":
      return <XCircle className={className} strokeWidth={1.75} />;
    case "info":
    default:
      return <Info className={className} strokeWidth={1.75} />;
  }
}

export function NoticeBanner({
  tone = "info",
  title,
  children,
  action,
  className,
}: NoticeBannerProps) {
  const style = NOTICE_STYLES[tone];
  return (
    <div
      role={tone === "err" ? "alert" : "status"}
      className={cx(
        "flex items-start justify-between gap-3 rounded-md border border-l-[3px] px-3 py-2 text-[13px] leading-5",
        style.box,
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <NoticeIcon
          tone={tone}
          className={cx("mt-0.5 h-4 w-4 shrink-0", style.iconColor)}
        />
        <div className="min-w-0 space-y-0.5">
          {title ? (
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.04em] text-ink">
              {title}
            </p>
          ) : null}
          <div className="text-ink-secondary">{children}</div>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ToolShell                                  */
/* -------------------------------------------------------------------------- */

export interface ToolShellProps {
  tool: ToolDefinition;
  actions?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ToolShell({
  tool,
  actions,
  toolbar,
  children,
  className,
}: ToolShellProps) {
  const { isFavorite, toggleFavorite, hydrated } = useFavorites();
  const pinned = hydrated && isFavorite(tool.id);
  const { prev, next } = getToolNeighbors(tool.slug);

  return (
    <div
      className={cx(
        "mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8",
        className,
      )}
    >
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted"
          >
            <Link
              href="/tools"
              className="transition-colors hover:text-ink"
            >
              Tools
            </Link>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums text-ink-secondary">
              {tool.index}
            </span>
            <span className="hidden text-ink-muted/60 sm:inline">·</span>
            <span className="hidden tabular-nums sm:inline">
              TOOL {tool.index}/{TOOL_COUNT_LABEL}
            </span>
            <MonoBadge tone="accent">{tool.code}</MonoBadge>
            <MonoBadge tone="neutral">{tool.categoryLabel}</MonoBadge>
          </nav>

          <div className="inline-flex items-center gap-1.5 rounded border border-border bg-surface px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-secondary">
            <ShieldCheck className="h-3 w-3 text-ok" strokeWidth={2} />
            <span>LOCAL · 0 KB SENT</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[28px]">
                {tool.name}
              </h1>
              <button
                type="button"
                onClick={() => toggleFavorite(tool.id)}
                aria-pressed={pinned}
                aria-label={pinned ? `Unpin ${tool.shortName}` : `Pin ${tool.shortName}`}
                title={pinned ? "Remove from pinned tools" : "Pin tool to top"}
                className={cx(
                  "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                  pinned
                    ? "border-accent/40 bg-accent-soft text-accent"
                    : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink",
                )}
              >
                <Star
                  className="h-3.5 w-3.5"
                  strokeWidth={1.75}
                  fill={pinned ? "currentColor" : "none"}
                />
              </button>
            </div>
            <p className="max-w-3xl text-sm leading-6 text-ink-secondary">
              {tool.summary}
            </p>
          </div>

          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          ) : null}
        </div>
      </header>

      {/* Optional Toolbar */}
      {toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2">
          {toolbar}
        </div>
      ) : null}

      {/* Main Tool Workspace */}
      <div className="flex min-w-0 flex-1 flex-col gap-4">{children}</div>

      {/* Previous / Next Footer */}
      <footer className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2">
        {prev ? (
          <Link
            href={prev.path}
            className="group flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-subtle/60"
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-x-0.5 group-hover:text-accent"
              strokeWidth={1.75}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted tabular-nums">
                <span>Previous</span>
                <span>·</span>
                <span>{prev.index}</span>
                <span>{prev.code}</span>
              </div>
              <div className="truncate text-sm font-medium text-ink">
                {prev.shortName}
              </div>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {next ? (
          <Link
            href={next.path}
            className="group flex items-center justify-end gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-right transition-colors hover:border-border-strong hover:bg-surface-subtle/60"
          >
            <div className="min-w-0">
              <div className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted tabular-nums">
                <span>{next.code}</span>
                <span>{next.index}</span>
                <span>·</span>
                <span>Next</span>
              </div>
              <div className="truncate text-sm font-medium text-ink">
                {next.shortName}
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
              strokeWidth={1.75}
            />
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}
      </footer>
    </div>
  );
}
