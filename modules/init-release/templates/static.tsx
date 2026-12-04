import type {ReactNode} from "react";
import type {VersionStatusProps} from "@vanya/ui";
// Explicit static mode: actual version, no network check and no fabricated status.
export function ReleaseProvider({children}:{version:string;children:ReactNode}){return <>{children}</>;}
export function useReleaseStatus():VersionStatusProps|undefined{return undefined;}
export function useReleaseGuard(_blocked:boolean):void{}
