import { useState } from "react";
import { ThemeToggle, VanyaArcLockup, SurfaceHeader, WorkspaceEmptyState } from "@vanya/ui";
import { useMarkup, MarkupModeControl } from "@vanya/ui/markup/react";
import type { MarkupMode } from "@vanya/ui/markup";
import { product } from "./product";

export function App() {
  const [mode, setMode] = useState<MarkupMode>(import.meta.env.DEV ? "addresses" : "off");
  useMarkup({root: document, scope: "app", mode});
  return <>
    <a className="skip-link" href="#main-content">К содержанию</a>
    <header className="app-header" data-tag="Z01">
      <a className="app-name" href="/" data-tag="E01">
        <VanyaArcLockup product={product} showMark={false} size="md" />
      </a>
      <div className="app-utilities">
        <div data-tag="E02"><MarkupModeControl mode={mode} onChange={setMode}
          label="Режим разметки" labels={{off:"Выкл.", addresses:"Z/E", components:"Компоненты"}} /></div>
        <ThemeToggle markupTag="E03" menuMarkupTag="E03.01" />
      </div>
    </header>
    <main id="main-content" className="app-content" data-tag="Z02">
      <h1 className="ui-type-display">{product}</h1>
      <section aria-label="Рабочая область" className="app-workspace" data-tag="Z03">
        <SurfaceHeader headingLevel={2} title="Рабочая область" />
        <WorkspaceEmptyState title="Интерфейс готов к наполнению" description="Добавьте рабочий сценарий и подключите источник данных." />
      </section>
    </main>
  </>;
}
