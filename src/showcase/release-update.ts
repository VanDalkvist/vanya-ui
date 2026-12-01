/// <reference types="vite/client" />
import {useSyncExternalStore} from "react";
import {version} from "../../package.json";
import {createReleaseController,installBrowserReleaseUpdate,type ReleaseStatus} from "../../site-release/vendor/index.mjs";

let release:ReturnType<typeof installBrowserReleaseUpdate>|null=null;
let status:ReleaseStatus|null=null,clickLock=false;
const initial={status:null as ReleaseStatus|null,pending:false};
let snapshot=initial;
const listeners=new Set<()=>void>();
const subscribe=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}};
function publish(){snapshot={status,pending:clickLock||status?.state==="navigating"};for(const fn of [...listeners])fn()}
export function startShowcaseRelease(){
 if(!import.meta.env.PROD)return;
 if(release)return release;
 release=installBrowserReleaseUpdate(createReleaseController,{mode:"manual",current:version,endpoint:"/api/version",storageKey:"ui:release",onState:state=>{status=state;document.documentElement.dataset.releaseState=state.state;publish()}});
 return release;
}
export function useShowcaseReleaseUpdate(){
 const {status,pending}=useSyncExternalStore(subscribe,()=>snapshot,()=>initial);
 const target=status?.target;
 if(!target||target===version)return undefined;
 return {version:target,pending,blocked:status?.state==="pending",title:status?.state==="error"?"Проверка релиза не удалась. Повтори обновление.":undefined,onUpdate:async()=>{if(clickLock||!release)return;clickLock=true;publish();try{await release.requestUpdate()}finally{clickLock=false;publish()}}};
}
