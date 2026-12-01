import ts from 'typescript';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const source=readFileSync(new URL('../src/markup/core.ts',import.meta.url),'utf8');
const {outputText,diagnostics}=ts.transpileModule(source,{fileName:'core.ts',reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,removeComments:true}});
if(diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw new Error('Markup transpilation failed');
const bundle='/* Vanya UI Markup — generated from src/markup/core.ts */\n(function(global){\nconst exports={};\n'+outputText+'\nglobal.VanyaMarkup=Object.freeze({createMarkup:exports.createMarkup});\n})(globalThis);\n';
mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});
writeFileSync(new URL('../dist/markup.js',import.meta.url),bundle);
