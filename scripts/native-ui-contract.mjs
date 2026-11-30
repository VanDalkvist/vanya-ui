// SPDX-License-Identifier: MIT
// Native UI v1: public data contract, platform-neutral. No executable remote CSS.
export const THEME_ROLES=Object.freeze(["--ground","--ink","--ink-soft","--ink-faint","--accent","--accent-soft","--surface","--surface-raised","--surface-inset","--border","--border-strong"]);
export const SHARED_ROLES=Object.freeze(["--vanya-brand-font-sans","--vanya-brand-font-serif","--vanya-brand-font-mono","--font-sans","--font-mono","--radius-xs","--radius-sm","--spacing-scene","--ui-feedback-hover-fill","--ui-feedback-pressed-fill","--ui-feedback-hover-border","--ui-feedback-duration","--size-md-height","--size-md-font","--size-md-padding","--size-md-gap","--size-md-line","--size-md-icon","--type-display-size","--type-display-leading","--type-heading-size","--type-heading-leading","--type-subheading-size","--type-subheading-leading","--type-body-size","--type-body-leading","--type-compact-size","--type-compact-leading","--type-caption-size","--type-caption-leading","--type-code-size","--type-reading-measure","--type-tracking-action-mono","--type-tracking-metadata","--type-tracking-display","--type-tracking-heading","--type-tracking-subheading"]);
const color=/^(?:oklch\([0-9.]+ [0-9.]+ [0-9.]+(?: \/ [0-9.]+%?)?\)|rgba\([0-9.]+, ?[0-9.]+, ?[0-9.]+, ?[0-9.]+\)|#[0-9a-fA-F]{6})$/;
const length="-?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:px|rem|em|vw|ch)";
const lengthValue=new RegExp("^(?:"+length+"|clamp\\("+length+",\\s*"+length+",\\s*"+length+"\\))$");
const font=/^(?:"[A-Za-z0-9 -]+"|[A-Za-z][A-Za-z0-9 -]*)(?:, ?(?:"[A-Za-z0-9 -]+"|[A-Za-z][A-Za-z0-9 -]*))*$/;
function object(x){return !!x&&typeof x==="object"&&!Array.isArray(x)}
function keys(x,roles){return object(x)&&Object.keys(x).length===roles.length&&roles.every(k=>Object.hasOwn(x,k))}
function valid(role,value){
 if(typeof value!=="string"||value.length>160)return false;
 if(THEME_ROLES.includes(role))return color.test(value);
 if(role.startsWith("--vanya-brand-font-"))return font.test(value);
 if(role==="--font-sans")return value==="var(--vanya-brand-font-sans)";
 if(role==="--font-mono")return value==="var(--vanya-brand-font-mono)";
 if(role==="--ui-feedback-duration")return /^\d{1,4}ms$/.test(value);
 if(role.startsWith("--ui-feedback-"))return /^color-mix\(in oklab,\s*var\(--ink\)\s+(?:[0-9]|[1-9][0-9]|100)%,\s*(?:transparent|var\(--border\))\)$/.test(value);
 if(role.endsWith("-leading"))return /^(?:[1-3](?:\.\d{1,3})?)$/.test(value);
 return lengthValue.test(value);
}
export function parseVersion(version){
 if(typeof version!=="string"||! /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(version))throw Error("native_ui_version");
 return version.split(".").map(Number);
}
export function compareVersion(a,b){const x=parseVersion(a),y=parseVersion(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return Math.sign(x[i]-y[i]);return 0}
export function validateNativeUi(value){
 if(!keys(value,["schemaVersion","version","shared","light","dark"])||value.schemaVersion!==1)throw Error("native_ui_schema");
 parseVersion(value.version);
 for(const [name,roles] of [["shared",SHARED_ROLES],["light",THEME_ROLES],["dark",THEME_ROLES]]){
  if(!keys(value[name],roles))throw Error("native_ui_roles:"+name);
  for(const role of roles)if(!valid(role,value[name][role]))throw Error("native_ui_value:"+role);
 }
 // Canonical order for idempotency and same-version conflict detection.
 const pick=(name,roles)=>Object.fromEntries(roles.map(k=>[k,value[name][k]]));
 return {schemaVersion:1,version:value.version,shared:pick("shared",SHARED_ROLES),light:pick("light",THEME_ROLES),dark:pick("dark",THEME_ROLES)};
}
export function nativeUiCss(input){
 const x=validateNativeUi(input),decl=o=>Object.entries(o).map(([k,v])=>k+":"+v+";").join("");
 return ":root{"+decl(x.shared)+decl(x.light)+"}@media(prefers-color-scheme:dark){:root{"+decl(x.dark)+"}}";
}
