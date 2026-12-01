/// <reference types="vite/client" />
import {version} from "../../package.json";
import {createReleaseController,installBrowserReleaseUpdate} from "../../site-release/vendor/index.mjs";
export function startShowcaseRelease(){
 if(!import.meta.env.PROD)return;
 return installBrowserReleaseUpdate(createReleaseController,{current:version,endpoint:"/api/version",storageKey:"ui:release",onState:state=>{document.documentElement.dataset.releaseState=state.state}});
}
