import React from "react";
import { clsx } from "clsx";
import { Check, CircleArrowUp, Clock, LoaderCircle, RotateCcw } from "lucide-react";

export type VersionStatusGlyph = "check" | "arrow-up" | "spinner" | "clock" | "retry";

/** Entirely caller-controlled presentation. */
export interface VersionStatusProps {
  glyph: VersionStatusGlyph;
  label: string;
  tone?: "quiet" | "accent";
  busy?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}
export interface VersionLabelProps {
  /** Caller-owned application SemVer. */
  version: string;
  className?: string;
  title?: string;
  "aria-label"?: string;
  /** A supplied descriptor always renders exactly one status glyph. */
  status?: VersionStatusProps;
  markupTag?: string;
  statusMarkupTag?: string;
}
const glyphs = {check:Check,"arrow-up":CircleArrowUp,spinner:LoaderCircle,clock:Clock,retry:RotateCcw} as const;

export function VersionLabel({version,className,title,"aria-label":ariaLabel,status,markupTag,statusMarkupTag}:VersionLabelProps) {
  const value=version.replace(/^v+/i,"");
  const label=<span className={clsx("ui-type-metadata text-ink-soft tabular-nums whitespace-nowrap shrink-0",className)} data-tag={markupTag} data-ui-version={value} title={title} aria-label={ariaLabel}>v{value}</span>;
  if(!status)return label;
  const Glyph=glyphs[status.glyph];
  const disabled=!!status.disabled||!!status.busy||!status.onClick;
  return <span className="ui-version-with-update">
    {label}
    <button data-tag={statusMarkupTag} type="button" className="ui-action-button ui-feedback-text ui-version-update" data-variant={status.tone==="accent"?"accent":"text"} data-glyph={status.glyph} title={status.label} aria-label={status.label} aria-disabled={disabled} aria-busy={status.busy||undefined} onClick={event=>{if(disabled){event.preventDefault();return}status.onClick?.()}}>
      <Glyph aria-hidden="true"/>
    </button>
    <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{status.label}</span>
  </span>;
}
