import React from "react";
import { ActionLink, WorkspaceEmptyState } from "../index";
import { buildInPublic } from "./showcase-routes";
import type { ExperimentRecord, ExperimentStatus } from "./experiment-types";

const labels:Record<ExperimentStatus,string>={
 planned:"Запланирован",running:"В работе",draft:"Макет",pass:"Проверен",fail:"Не прошёл проверку",
 blocked:"Заблокирован",deferred:"Отложен",completed:"Завершён",superseded:"Снят с разработки",
};
function ExperimentPreview({experiment}:{experiment:ExperimentRecord}){
 const preview=experiment.preview;
 if(!preview)return <div className="experiment-preview experiment-preview-empty"><WorkspaceEmptyState title="Макет пока не создан" description="Визуальный материал появится после первой итерации."/></div>;
 return <figure className="experiment-figure">
   <div className="experiment-preview">
    {preview.kind==="html"?<iframe src={preview.url} title={experiment.title+" — "+preview.label} sandbox="allow-scripts" loading="lazy" referrerPolicy="no-referrer"/>:
      <img src={preview.url} alt={experiment.title+" — "+preview.label} loading="lazy"/>}
   </div>
   <figcaption className="experiment-caption">
    <span className="ui-type-caption">{preview.label}</span>
    <ActionLink href={preview.url} target="_blank">Открыть макет</ActionLink>
   </figcaption>
 </figure>;
}
export function BuildInPublicPage({experiments}:{experiments:readonly ExperimentRecord[]}){
 return <div className="experiment-page">
   <header className="experiment-intro">
    <h1 className="ui-type-display">{buildInPublic.label}</h1>
    <p className="ui-type-body">Исследования Vanya UI: гипотезы, визуальные эксперименты и результаты. Здесь сохраняются все этапы работы, включая отклонённые идеи.</p>
   </header>
   {experiments.length===0?<WorkspaceEmptyState title="Экспериментов пока нет"/>:
    <div className="experiment-grid" aria-label="Эксперименты">
     {experiments.map(experiment=><article key={experiment.id} id={"experiment-"+experiment.id} className="experiment-entry" aria-labelledby={"title-"+experiment.id}>
      <div className="experiment-entry-meta ui-type-caption"><span>{labels[experiment.status]}</span><time dateTime={experiment.updated}>{experiment.updated}</time></div>
      <h2 id={"title-"+experiment.id} className="ui-type-heading">{experiment.title}</h2>
      <p className="ui-type-compact experiment-question">{experiment.question}</p>
      <ExperimentPreview experiment={experiment}/>
      <div className="experiment-links">
       <ActionLink href={"#experiment-"+experiment.id}>Ссылка на эксперимент</ActionLink>
       <ActionLink href={"https://github.com/VanDalkvist/vanya-ui/tree/main/experiments/"+experiment.id} target="_blank">Исходники</ActionLink>
      </div>
     </article>)}
    </div>}
 </div>;
}
