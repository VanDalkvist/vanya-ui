import React from "react";
import { ActionLink, GitHubIcon, NavLinks, ThemeToggle, VanyaArcLockup, VersionLabel } from "../index";
import { version } from "../../package.json";
import { useActiveShowcaseSection } from "./useActiveShowcaseSection";

import { longreadSections } from "./showcase-sections";
import { buildInPublic, type ShowcasePage } from "./showcase-routes";
export { longreadSections } from "./showcase-sections";

const SECTION_IDS = longreadSections.map(([id]) => id);
const NO_SECTIONS:readonly string[]=[];

/** One compact, consistent header. Native fragments and viewport-based current state. */
export function ShowcaseHeader({page="home"}:{page?:ShowcasePage}={}) {
  const activeSection = useActiveShowcaseSection(page==="home"?SECTION_IDS:NO_SECTIONS);
  return <header className="showcase-header">
    <a className="showcase-name" href="/#composition" aria-label="Vanya Arc / UI — главная"><VanyaArcLockup product="UI" size="md" /></a>
    <NavLinks items={[...longreadSections.map(([id, label]) => ({ id, label, href: `/#${id}`, isActive: page==="home" && id === activeSection })),{id:"build-in-public",label:buildInPublic.label,href:buildInPublic.href,isActive:page==="build-in-public"}]} className="showcase-nav"/>
    <div className="showcase-utilities">
      <ActionLink className="showcase-author-link" href="https://vanya-arc.dev/" target="_blank" rel="author"
         aria-label="Автор: Ваня Афанасов — личный сайт (новая вкладка)" size="sm" variant="text">
         <span className="showcase-author-full">Ваня Афанасов</span>
         <span className="showcase-author-compact">Автор</span>
       </ActionLink>
      <a className="showcase-github ui-feedback-icon" href="https://github.com/VanDalkvist/vanya-ui" target="_blank" rel="noopener noreferrer" aria-label="GitHub — исходники Vanya UI (новая вкладка)" title="GitHub — исходники"><GitHubIcon size={14} /></a>
      <ThemeToggle />
      <VersionLabel version={version}/>
    </div>
  </header>;
}
