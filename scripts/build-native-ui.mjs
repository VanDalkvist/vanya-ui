// Compile the native contract from authored canonical CSS and pinned brand CSS.
import {THEME_ROLES,SHARED_ROLES,validateNativeUi} from "./native-ui-contract.mjs";
function declarations(css,selector){
 const clean=css.replace(/\/\*[\s\S]*?\*\//g,"");
 const roles=new Map();
 const wanted=new Set([...THEME_ROLES,...SHARED_ROLES]);
 for(const m of clean.matchAll(/(?:^|\n)\s*(:root|\.dark|@theme inline)\s*\{([^}]+)\}/g)){
  if(m[1]!==selector)continue;
  for(const [,role,value] of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)){
   if(!wanted.has(role))continue;
   if(roles.has(role))throw Error("duplicate native token "+role);
   roles.set(role,value.trim());
  }
 }
 return roles;
}
function merge(...maps){const result=new Map();for(const map of maps)for(const [k,v] of map){if(result.has(k))throw Error("duplicate native token "+k);result.set(k,v)}return result}
export function buildNativeUi({version,css,brandCss}){
 const light=merge(declarations(brandCss,":root"),declarations(css,":root"),declarations(css,"@theme inline"));
 const dark=merge(declarations(brandCss,".dark"),declarations(css,".dark"));
 const pick=(map,roles)=>Object.fromEntries(roles.map(k=>[k,map.get(k)]));
 return validateNativeUi({schemaVersion:1,version,shared:pick(light,SHARED_ROLES),light:pick(light,THEME_ROLES),dark:pick(dark,THEME_ROLES)});
}
