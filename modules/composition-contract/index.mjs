/** Compare actual files against the canonical starter; no filesystem or host dependencies. */
export function checkStarter({manifest,required,read,template,protectedPaths,starterBuild,releasePaths,digest}){
 const meta=manifest?.vuiStarter;
 if(!meta&&!required)return [];
 if(!meta||meta.schemaVersion!==1||meta.profile!=="catalog"||!["manual","static"].includes(meta.release))return ["Missing or invalid vuiStarter contract"];
 const errors=[];
 if(manifest.scripts?.build!==starterBuild||manifest.scripts?.["test:browser"]!=="playwright test")errors.push("Restore canonical starter build and browser scripts");
 try{const config=JSON.parse(read("vanya-ui.config.json"));if(config.mode!=="strict"||!config.sources?.includes("src"))errors.push("Starter requires strict authored source lint");}catch{errors.push("Missing starter lint configuration");}
 for(const path of protectedPaths){try{if(!read(path).equals(template[path]))errors.push("Protected starter file changed: "+path);}catch{errors.push("Protected starter file missing: "+path);}}
 try{const release=Object.fromEntries(releasePaths(meta.release).map(path=>[path,read(path)]));if(digest(release)!==meta.releaseDigest)errors.push("Release adapter differs from initialized source");}catch{errors.push("Missing or invalid release adapter");}
 if(!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(manifest.version??""))errors.push("Starter needs application SemVer");
 return errors;
}
