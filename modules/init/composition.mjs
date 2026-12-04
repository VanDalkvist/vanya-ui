// Composition root: independent init modules are wired only here.
import {join} from "node:path";
import {readRegular,readTree,digest,gitBlob,installFiles} from "../file-installation/index.mjs";
import {createTemplateReader,buildManifest,protectedPaths,starterBuild} from "../template/index.mjs";
import {createReleasePreparation,releasePaths} from "../release/index.mjs";
import {createInitializer} from "./index.mjs";
import {checkStarter} from "../composition-contract/index.mjs";
const readTemplate=createTemplateReader({readTree});
const prepareRelease=createReleasePreparation({readRegular,gitBlob});
export const initializeApp=createInitializer({readTemplate,prepareRelease,buildManifest,digest,installFiles});
export function starterProblems(root,manifest,{required=false}={}){
 if(!manifest?.vuiStarter&&!required)return [];
 const problems=checkStarter({manifest,required,read:path=>readRegular(join(root,path)),template:readTemplate(),protectedPaths,starterBuild,releasePaths,digest});
 if(manifest?.vuiStarter?.release==="static"){
  try{const expected=digest(prepareRelease({release:"static"}));if(expected!==manifest.vuiStarter.releaseDigest)problems.push("Static release adapter differs from canonical source");}catch{problems.push("Canonical release template unavailable");}
 }
 return problems;
}
