import {useState, type ReactNode, type ComponentType} from "react";
import {ChevronDown} from "lucide-react";
import {VanyaArcLockup,type VanyaArcProductMarkProps} from "@vanya/brand";
import {Disclosure} from "../../src/components/Disclosure";
import {NavLinks, type NavItem} from "../../src/components/NavLinks";
import {ThemeToggle} from "../../src/components/ThemeToggle";
import {VersionLabel, type VersionStatusProps} from "../../src/components/VersionLabel";
import {useMarkup, MarkupModeControl} from "../../src/markup/react";
import type {MarkupMode} from "../../src/markup";

export interface AppShellProps {
 product:string;
 title:string;
 version:string;
 destinations: readonly (NavItem & {href:string})[];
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
   <Disclosure className="ui-app-menu" data-vui-app-menu="" data-tag="E02"
    summary={<span className="ui-app-menu-label">Меню <ChevronDown size={14} aria-hidden="true"/></span>}
    onKeyDown={event=>{if(event.key==="Escape"&&event.currentTarget.open){event.currentTarget.open=false;event.currentTarget.querySelector("summary")?.focus();}}}>
    <NavLinks items={[...destinations]} className="ui-app-menu-links"/>
   </Disclosure>
   <div className="ui-app-tools">
    {actions}
    <div data-tag="E03"><MarkupModeControl mode={mode} onChange={setMode} label="Режим разметки" labels={{off:"Выкл.",addresses:"Z/E",components:"Компоненты"}}/></div>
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
