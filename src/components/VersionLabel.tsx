import React from "react";
import { clsx } from "clsx";

export interface VersionLabelProps {
  /** Application SemVer; the visible label always has a single lowercase v prefix. */
  version: string;
  className?: string;
  title?: string;
  "aria-label"?: string;
}

/** Passive release metadata; the caller owns the actual version. */
export function VersionLabel({version,className,title,"aria-label":ariaLabel}:VersionLabelProps) {
  const value=version.replace(/^v+/i,"");
  return <span className={clsx("ui-type-metadata text-ink-soft tabular-nums whitespace-nowrap shrink-0",className)} data-ui-version={value} title={title} aria-label={ariaLabel}>v{value}</span>;
}
