import {useState, type ReactNode, type ComponentType} from "react";
import {ScanLine,Layers} from "lucide-react";
import {VanyaArcLockup,type VanyaArcProductMarkProps} from "@vanya/brand";
import {ActionButton} from "../../src/components/ActionButton";
import {NavLinks, type NavItem} from "../../src/components/NavLinks";
import {ThemeToggle} from "../../src/components/ThemeToggle";
import {VersionLabel, type VersionStatusProps} from "../../src/components/VersionLabel";
import {useMarkup} from "../../src/markup/react";
import type {MarkupMode} from "../../src/markup";

export interface AppShellProps {
 product:string;
 title:string;
 version:string;
 destinations: readonly (NavItem & {href:string;icon:ReactNode})[];
 status?:VersionStatusProps;
 productMark?:ComponentType<VanyaArcProductMarkProps>;
 actions?:ReactNode;
 children:ReactNode;
 reviewMode?:MarkupMode;
}
/** One application chrome; the host owns routes, product data and release lifecycle. */
export function AppShell({product,title,version,destinations,status,productMark,actions,children,reviewMode="off"}:AppShellProps){
 const [mode,setMode]=useState<MarkupMode>(reviewMode);
 useMarkup({root:typeof document==="undefined"?null:document,scope:"app",mode});
 return <div className="ui-app-shell" data-vui-shell="">
  <a className="ui-app-skip" href="#main-content">К содержанию</a>
  <header className="ui-app-header" data-vui-app-header="" data-tag="Z01">
   <a className="ui-app-brand" href="/" data-tag="E01"><VanyaArcLockup product={product} showMark={Boolean(productMark)} productMark={productMark} size="md"/></a>
   <div className="ui-app-nav" data-vui-app-nav="" data-tag="E02"><NavLinks items={[...destinations]} compactIcons/></div>
   <div className="ui-app-tools">
    {actions}
    <div className="ui-app-markup" role="group" aria-label="Режим разметки" data-tag="E03">
     <ActionButton className="ui-app-icon-action" variant="text" size="md" aria-label="Z/E" title="Разметка Z/E" aria-pressed={mode==="addresses"} data-tag="E03.1" onClick={()=>setMode(current=>current==="addresses"?"off":"addresses")}><ScanLine aria-hidden="true"/></ActionButton>
     <ActionButton className="ui-app-icon-action" variant="text" size="md" aria-label="Компоненты" title="Имена компонентов" aria-pressed={mode==="components"} data-tag="E03.2" onClick={()=>setMode(current=>current==="components"?"off":"components")}><Layers aria-hidden="true"/></ActionButton>
    </div>
    <ThemeToggle markupTag="E04" menuMarkupTag="E04.01"/>
    <VersionLabel version={version} status={status} markupTag="E05" statusMarkupTag="E05.01"/>
   </div>
  </header>
  <main id="main-content" className="ui-app-main" data-tag="Z02">
   <h1 className="ui-type-heading">{title}</h1>
   {children}
  </main>
 </div>;
}
