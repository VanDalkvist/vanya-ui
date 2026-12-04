import {lstatSync,readdirSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync,renameSync,rmSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {createHash} from "node:crypto";
function info(path){try{return lstatSync(path)}catch(e){if(e.code==="ENOENT")return null;throw e;}}
export function readRegular(path){const s=info(path);if(!s?.isFile()||s.isSymbolicLink())throw Error("Expected regular file: "+path);return readFileSync(path);}
export function readTree(root){
 const result={};
 function visit(dir,prefix=""){
  if(!info(dir)?.isDirectory())throw Error("Expected real directory: "+dir);
  for(const entry of readdirSync(dir,{withFileTypes:true})){
   const path=join(dir,entry.name),key=prefix+entry.name;
   if(entry.isDirectory())visit(path,key+"/");
   else if(entry.isFile())result[key]=readRegular(path);
   else throw Error("Unexpected non-regular template entry");
  }
 }
 visit(root);return result;
}
export function digest(files){const hash=createHash("sha256");for(const name of Object.keys(files).sort()){const data=Buffer.from(files[name]);hash.update(JSON.stringify([name,data.length])).update(data);}return hash.digest("hex");}
export function gitBlob(data){return createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex");}
export function installFiles(target,files){
 const root=resolve(target);
 const ensureEmpty=()=>{const s=info(root);if(s&&(!s.isDirectory()||s.isSymbolicLink()||readdirSync(root).length))throw Error("Target must be a new or empty real directory");};
 ensureEmpty();
 const parent=dirname(root);mkdirSync(parent,{recursive:true});
 const stage=mkdtempSync(join(parent,".vui-init-"));
 try{
  for(const [name,data] of Object.entries(files)){
   if(name.split("/").some(part=>!part||part==="."||part===".."||part.includes("\\")))throw Error("Invalid generated path");
   const path=join(stage,name);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data,{flag:"wx"});
  }
  ensureEmpty();renameSync(stage,root);
 }finally{rmSync(stage,{recursive:true,force:true});}
 return root;
}
