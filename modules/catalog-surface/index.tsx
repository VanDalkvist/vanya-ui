import type {ReactNode} from "react";
import {SearchField} from "../../src/components/SearchField";
import {WorkspaceEmptyState} from "../../src/components/WorkspaceEmptyState";
import {ActionButton} from "../../src/components/ActionButton";
import {Skeleton} from "../../src/components/Skeleton";

export type CatalogState =
 | {kind:"loading"}
 | {kind:"empty";title:string;description?:string}
 | {kind:"error";title:string;description?:string;retry:()=>void}
 | {kind:"ready";content:ReactNode};
export interface CatalogSurfaceProps {
 query:string; onQueryChange:(value:string)=>void;
 filters?:ReactNode; actions?:ReactNode;
 state:CatalogState;
}
/** The caller supplies real query results and state. One document scroll owner. */
export function CatalogSurface({query,onQueryChange,filters,actions,state}:CatalogSurfaceProps){
 return <section className="ui-app-catalog" data-vui-catalog="" data-tag="Z10" aria-label="Каталог" aria-busy={state.kind==="loading"}>
  <div className="ui-app-catalog-tools" data-tag="Z11">
   <SearchField value={query} onValueChange={onQueryChange} label="Поиск по каталогу" density="toolbar" data-tag="E10"/>
   {filters}{actions}
  </div>
  <div data-vui-catalog-state={state.kind} data-tag="Z12">
   {state.kind==="loading"&&<div role="status" aria-label="Загрузка каталога"><Skeleton/></div>}
   {state.kind==="empty"&&<WorkspaceEmptyState title={state.title} description={state.description}/>}
   {state.kind==="error"&&<WorkspaceEmptyState title={state.title} description={state.description} action={<ActionButton onClick={state.retry}>Повторить</ActionButton>}/>}
   {state.kind==="ready"&&state.content}
  </div>
 </section>;
}
