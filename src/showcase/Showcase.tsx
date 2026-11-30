import React from "react";
import { ActionLink } from "../index";
import { ChapterHeader } from "./ChapterHeader";
import { CatalogSection } from "./CatalogSection";
import { Scene } from "./Scene";
import { Guide } from "./Guide";
import { IdentitySection } from "./IdentitySection";
import { TypographySection } from "./TypographySection";
import { WritingSection } from "./WritingSection";
import { ComponentCatalog } from "./ComponentCatalog";
import { ShowcaseHeader } from "./ShowcaseHeader";
import { AgentSection } from "./AgentSection";
import { ShowcaseFooter } from "./ShowcaseFooter";
import { BuildInPublicPage } from "./BuildInPublicPage";
import { useShowcaseNavigation } from "./useShowcaseNavigation";
import type { ShowcasePage } from "./showcase-routes";
import type { ExperimentRecord } from "./experiment-types";
export function Showcase({initialPage="home",experiments=[]}:{initialPage?:ShowcasePage;experiments?:readonly ExperimentRecord[]}={}){
 const page=useShowcaseNavigation(initialPage);
 return <>
  <a href={page==="home"?"#principles":"#main-content"} className="skip-link">К содержанию</a>
  <ShowcaseHeader page={page} />
  <main id="main-content">
   {page==="build-in-public"?<BuildInPublicPage experiments={experiments}/>:<>
   <Scene />
   <IdentitySection/>
   <TypographySection/>
   <WritingSection/>
   <Guide/>
   <ComponentCatalog/>
   <section id="setup" className="catalog setup" aria-labelledby="setup-title">
    <ChapterHeader id="setup" description="Установка React-пакета по проверенному SHA или из локальной копии. Подключение токенов и компонентов."/>
    <CatalogSection id="setup-package" title="Установка пакета" description="Закрепи проверенный коммит, затем подключи токены.">
    <pre><code>{`bun add 'github:VanDalkvist/vanya-ui#<verified-40-char-commit-sha>'\n\nimport { EventCard, InspectDrawer } from "@vanya/ui";\nimport "@vanya/ui/tokens.css";`}</code></pre>
    </CatalogSection>
    <CatalogSection id="setup-references" title="Документация">
    <p className="ui-type-body">Для агентов: <ActionLink variant="prose" href="/reference/agent-skill.md" target="_blank" rel="noopener noreferrer">канонический UI-скилл</ActionLink>, <ActionLink variant="prose" href="/reference/ui-pipeline.md" target="_blank" rel="noopener noreferrer">локальный пайплайн</ActionLink>, <ActionLink variant="prose" href="/llms.txt" target="_blank" rel="noopener noreferrer">LLM-навигация</ActionLink> и <ActionLink variant="prose" href="/reference/components.md" target="_blank" rel="noopener noreferrer">компоненты</ActionLink>.</p>
    </CatalogSection>
   </section>
   <AgentSection/>
   </>}
  </main>
  <ShowcaseFooter topHref={page==="home"?"/#composition":"#main-content"} />
 </>;
}
