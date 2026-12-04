import {join} from "node:path";
import {fileURLToPath} from "node:url";
const templates=fileURLToPath(new URL("./templates/",import.meta.url));
const runtimeFiles=["package.json","index.mjs","session.mjs","session.d.mts","server.mjs"];
const vendor="vendor/release-runtime/";
const lockPath=vendor+"source-lock.json";
const bridge="src/release/Release.tsx";
const server="release-server.mjs";
function validateLock(pin){
 if(!/^[a-f0-9]{40}$/.test(pin?.sha??"")||pin.version!=="0.5.0"||runtimeFiles.some(name=>!(/^[a-f0-9]{40}$/.test(pin.files?.[name]??""))))throw Error("Release runtime requires an immutable 0.5.0 source lock");
 return {sha:pin.sha,version:pin.version,files:Object.fromEntries(runtimeFiles.map(name=>[name,pin.files[name]]))};
}
function validateRuntime(read,pin,gitBlob){
 const files={};
 for(const name of runtimeFiles){
  const data=read(name);
  if(data.length>500000||gitBlob(data)!==pin.files[name])throw Error("Release runtime source mismatch: "+name);
  files[vendor+name]=data;
 }
 if(JSON.parse(files[vendor+"package.json"].toString("utf8")).version!==pin.version)throw Error("Release runtime version mismatch");
 return files;
}
export function createReleaseTools({readRegular,gitBlob}){
 const adapter=release=>release==="static"?{[bridge]:readRegular(join(templates,"static.tsx"))}:{[bridge]:readRegular(join(templates,"manual.tsx")),[server]:readRegular(join(templates,"server.mjs"))};
 function prepare({release,runtime,lock}){
  if(!["manual","static"].includes(release))throw Error("Select --release manual or --release static explicitly");
  if(release==="static"){
   if(runtime||lock)throw Error("Static mode cannot use a release runtime");
   return adapter(release);
  }
  if(!runtime||!lock)throw Error("Manual release requires --release-runtime and --release-lock");
  const pin=validateLock(JSON.parse(readRegular(lock).toString("utf8")));
  return {...adapter(release),...validateRuntime(name=>readRegular(join(runtime,name)),pin,gitBlob),[lockPath]:JSON.stringify(pin,null,2)+"\n"};
 }
 function verify({release,read}){
  for(const [path,bytes] of Object.entries(adapter(release))){
   if(!read(path).equals(bytes))throw Error("Canonical release adapter changed: "+path);
  }
  if(release==="manual"){
   const pin=validateLock(JSON.parse(read(lockPath).toString("utf8")));
   validateRuntime(name=>read(vendor+name),pin,gitBlob);
  }
 }
 return {prepare,verify};
}
