/** Compare actual files against the canonical starter; no filesystem or host dependencies. */
export function checkStarter({manifest,required,mode,read,template,protectedPaths,starterBuild,verifyRelease}){
 const meta=manifest?.vuiStarter;
 if(!meta&&!required)return [];
 if(!meta||meta.schemaVersion!==1||meta.profile!=="catalog"||!["manual","static"].includes(meta.release))return ["Missing or invalid vuiStarter contract"];
 const errors=[];
 if(mode!=="react")errors.push("Starter requires React verification mode");
 if(!/^[a-f0-9]{40}$/.test(meta.uiSha??"")||manifest.dependencies?.["@vanya/ui"]!=="https://codeload.github.com/VanDalkvist/vanya-ui/tar.gz/"+meta.uiSha)errors.push("Restore the initialized immutable UI pin");
 if(manifest.scripts?.build!==starterBuild||manifest.scripts?.["test:browser"]!=="playwright test"||manifest.scripts?.["test:e2e"]!==undefined||manifest.scripts?.["test:ui"]!==undefined)errors.push("Restore canonical starter build and browser scripts");
 for(const path of protectedPaths){try{if(!read(path).equals(template[path]))errors.push("Protected starter file changed: "+path);}catch{errors.push("Protected starter file missing: "+path);}}
 try{verifyRelease({release:meta.release,read});}catch(error){errors.push("Invalid release integration: "+error.message);}
 if(!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(manifest.version??""))errors.push("Starter needs application SemVer");
 return errors;
}
