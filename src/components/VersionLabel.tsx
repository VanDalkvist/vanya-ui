import React from "react";
import { clsx } from "clsx";
import { CircleArrowUp } from "lucide-react";
import { ActionButton } from "./ActionButton";

export interface VersionLabelProps {
  /** Caller-owned application SemVer. */
  version: string;
  className?: string;
  title?: string;
  "aria-label"?: string;
  /** Present only when the application has detected a different deployed release. */
  update?: {version:string; onUpdate:()=>void; blocked?:boolean; pending?:boolean; title?:string};
}

export function VersionLabel({version,className,title,"aria-label":ariaLabel,update}:VersionLabelProps) {
  const value=version.replace(/^v+/i,"");
  const next=update?.version.replace(/^v+/i,"");
  const label=<span className={clsx("ui-type-metadata text-ink-soft tabular-nums whitespace-nowrap shrink-0",className)} data-ui-version={value} title={title} aria-label={ariaLabel}>v{value}</span>;
  if(!update||next===value)return label;
  const description=update.title??(update.blocked?"Сохрани изменения, чтобы обновить приложение":update.pending?"Проверяем обновление…":"Обновить приложение до v"+next);
  return <span className="ui-version-with-update">
    <ActionButton variant="accent" size="sm" className="ui-version-update" title={description} aria-label={"Обновить приложение до v"+next} aria-disabled={!!update.blocked||!!update.pending} aria-busy={update.pending||undefined} onClick={update.onUpdate}>
      <CircleArrowUp aria-hidden="true"/>
    </ActionButton>
    {label}
    <span className="sr-only" role="status">{description}</span>
  </span>;
}
