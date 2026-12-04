import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,existsSync,readdirSync,rmSync,symlinkSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {initializeApp} from "./init-ui-app.mjs";

const uiSha="d17dd101ab459981acb7095532433efea8fadc1a";
function withRoot(fn){
 const root=mkdtempSync(join(tmpdir(),"vui-init-test-"));
 try{return fn(root)}finally{rmSync(root,{recursive:true,force:true})}
}
test("creates actual starter files, pinned package, strict configuration and shared UI",()=>withRoot(root=>{
 const project=join(root,"app");
 const result=initializeApp({project,name:'Test "UI"',uiSha});
 assert.equal(result.installation,"NOT_RUN");
 const read=path=>readFileSync(join(project,path),"utf8");
 const manifest=JSON.parse(read("package.json"));
 assert.equal(manifest.dependencies["@vanya/ui"],"https://codeload.github.com/VanDalkvist/vanya-ui/tar.gz/"+uiSha);
 assert.equal(manifest.scripts["lint:design"],"vanya-ui-lint");
 assert.equal(JSON.parse(read("vanya-ui.config.json")).mode,"strict");
 assert.ok(read("src/App.tsx").includes("VanyaArcLockup"));
 assert.ok(read("src/App.tsx").includes("useMarkup"));
 assert.ok(read("src/style.css").includes('@import "@vanya/ui/tokens.css"'));
 assert.ok(read("src/product.ts").includes(JSON.stringify('Test "UI"')));
 for(const path of ["index.html","src/main.tsx","tsconfig.json","vite.config.mjs","tests/app.spec.mjs","playwright.config.mjs","UI_CONTRACT.md","AGENTS.md"])assert.ok(existsSync(join(project,path)),path);
 assert.equal(existsSync(join(project,"node_modules")),false);
 assert.equal(existsSync(join(project,"package-lock.json")),false);
}));
test("accepts empty directory but refuses repeat and preserves existing content",()=>withRoot(root=>{
 const project=join(root,"app");mkdirSync(project);
 initializeApp({project,name:"App",uiSha});
 writeFileSync(join(project,"keep.txt"),"preserve");
 assert.throws(()=>initializeApp({project,name:"Other",uiSha}),/empty real directory/);
 assert.equal(readFileSync(join(project,"keep.txt"),"utf8"),"preserve");
 assert.equal(readFileSync(join(project,"src/product.ts"),"utf8"),'export const product = "App";\n');
}));
test("invalid inputs and symlink destinations have no output side effects",()=>withRoot(root=>{
 const project=join(root,"app");
 assert.throws(()=>initializeApp({project,name:"App",uiSha:"main"}),/commit SHA/);
 assert.throws(()=>initializeApp({project,name:"",uiSha}),/--name/);
 assert.equal(existsSync(project),false);
 const dest=join(root,"real");mkdirSync(dest);symlinkSync(dest,project,"junction");
 assert.throws(()=>initializeApp({project,name:"App",uiSha}),/empty real directory/);
 assert.deepEqual(readdirSync(dest),[]);
}));
test("existing CLI dispatch creates a project from unrelated cwd",()=>withRoot(root=>{
 const project=join(root,"nested","app");
 const result=spawnSync(process.execPath,[new URL("./ui-pipeline.mjs",import.meta.url).pathname,"init","--project",project,"--name","Example","--ui-sha",uiSha,"--json"],{cwd:root,encoding:"utf8"});
 assert.equal(result.status,0,result.stderr);
 assert.equal(JSON.parse(result.stdout).status,"initialized");
 assert.ok(existsSync(join(project,"src/App.tsx")));
}));
