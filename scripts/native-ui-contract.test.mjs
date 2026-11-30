import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildNativeUi} from "./build-native-ui.mjs";
import {compareVersion,nativeUiCss,validateNativeUi} from "./native-ui-contract.mjs";
const css=readFileSync(new URL("../src/tokens.css",import.meta.url),"utf8");
const brandCss=readFileSync(new URL("../node_modules/@vanya/brand/src/tokens.css",import.meta.url),"utf8");
const version=JSON.parse(readFileSync(new URL("../package.json",import.meta.url))).version;
const compile=(ui=css,brand=brandCss)=>buildNativeUi({version,css:ui,brandCss:brand});
test("native artifact derives both themes and shared roles from actual installed sources",()=>{
 const a=compile();assert.equal(a.version,version);assert.notEqual(a.light["--ground"],a.dark["--ground"]);
 const changed=brandCss.replace(a.light["--ground"],"oklch(0.950 0.008 85)");
 assert.equal(compile(css,changed).light["--ground"],"oklch(0.950 0.008 85)");
 assert.match(nativeUiCss(a),/@media\(prefers-color-scheme:dark\)/);
 assert.equal(compareVersion("3.10.0","3.2.0"),1);
});
test("missing or duplicate token and unsafe values fail closed",()=>{
 assert.throws(()=>compile(css.replace(/--type-body-size:\s*[^;]+;/,"")),/native_ui_value/);
 assert.throws(()=>compile(css+"\n:root{--type-body-size: 2rem;}"),/duplicate native token/);
 const a=compile();a.light["--ground"]="red; } body {display:none";assert.throws(()=>validateNativeUi(a),/native_ui_value/);
 const b=compile();b.shared["--vanya-brand-font-sans"]="url(https://bad.invalid/x)";assert.throws(()=>validateNativeUi(b),/native_ui_value/);
 const c=compile();c.schemaVersion=2;assert.throws(()=>validateNativeUi(c),/native_ui_schema/);
});
