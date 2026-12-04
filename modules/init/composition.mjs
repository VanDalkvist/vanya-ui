// Composition root: independent init modules are wired only here.
import {join} from "node:path";
import {readRegular,readTree,gitBlob,installFiles} from "../file-installation/index.mjs";
import {createTemplateReader,buildManifest,protectedPaths,starterBuild} from "../template/index.mjs";
import {createReleaseTools} from "../release/index.mjs";
import {createInitializer} from "./index.mjs";
import {checkStarter} from "../composition-contract/index.mjs";
const readTemplate=createTemplateReader({readTree});
const release=createReleaseTools({readRegular,gitBlob});
export const initializeApp=createInitializer({readTemplate,prepareRelease:release.prepare,buildManifest,installFiles});
export function starterProblems(root,manifest,{required=false,mode="react"}={}){
 if(!manifest?.vuiStarter&&!required)return [];
 return checkStarter({manifest,required,mode,read:path=>readRegular(join(root,path)),template:readTemplate(),protectedPaths,starterBuild,verifyRelease:release.verify});
}
