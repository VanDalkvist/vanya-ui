import {join} from "node:path";
import {fileURLToPath} from "node:url";
const templates=fileURLToPath(new URL("./templates/",import.meta.url));
export const runtimeFiles=["package.json","index.mjs","session.mjs","session.d.mts","server.mjs"];
export function createReleasePreparation({readRegular,gitBlob}){
 return ({release,runtime,lock})=>{
  if(!["manual","static"].includes(release))throw Error("Select --release manual or --release static explicitly");
  if(release==="static"){
   if(runtime||lock)throw Error("Static mode cannot use a release runtime");
   return {"src/release/Release.tsx":readRegular(join(templates,"static.tsx"))};
  }
  if(!runtime||!lock)throw Error("Manual release requires --release-runtime and --release-lock");
  const pin=JSON.parse(readRegular(lock).toString("utf8"));
  if(!/^[a-f0-9]{40}$/.test(pin.sha??"")||pin.version!=="0.5.0")throw Error("Release runtime requires an immutable 0.5.0 source lock");
  const result={"src/release/Release.tsx":readRegular(join(templates,"manual.tsx")),"release-server.mjs":readRegular(join(templates,"server.mjs"))};
  for(const name of runtimeFiles){
   const data=readRegular(join(runtime,name));
   if(data.length>500000||gitBlob(data)!==pin.files?.[name])throw Error("Release runtime source mismatch: "+name);
   result["vendor/release-runtime/"+name]=data;
  }
  if(JSON.parse(result["vendor/release-runtime/package.json"].toString("utf8")).version!==pin.version)throw Error("Release runtime version mismatch");
  return result;
 };
}
export function releasePaths(release){return release==="manual"?["src/release/Release.tsx","release-server.mjs",...runtimeFiles.map(name=>"vendor/release-runtime/"+name)]:["src/release/Release.tsx"];}
