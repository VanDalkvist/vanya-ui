import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,existsSync,readdirSync,rmSync,symlinkSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {initializeApp,starterProblems} from "./composition.mjs";
import {gitBlob} from "../file-installation/index.mjs";
const uiSha="9729c4b33ba5bc32a984cd28bf96294513a73bed";
function withRoot(fn){
 const root=mkdtempSync(join(tmpdir(),"vui-init-test-"));
 try{return fn(root)}finally{rmSync(root,{recursive:true,force:true})}
}
const init=(project,name="App")=>initializeApp({project,name,uiSha,release:"static"});
const manifest=project=>JSON.parse(readFileSync(join(project,"package.json"),"utf8"));
test("new directory: real generated files, immutable pin and mandatory checks",()=>withRoot(root=>{
 const project=join(root,"app");
 const result=init(project,'Test "UI"');
 assert.equal(result.installation,"NOT_RUN");
 const read=path=>readFileSync(join(project,path),"utf8");
 assert.equal(manifest(project).dependencies["@vanya/ui"],"https://codeload.github.com/VanDalkvist/vanya-ui/tar.gz/"+uiSha);
 assert.equal(manifest(project).scripts["lint:design"],"vanya-ui-lint");
 assert.ok(manifest(project).scripts.build.includes("check --starter"));
 assert.equal(JSON.parse(read("vanya-ui.config.json")).mode,"strict");
 assert.ok(read("src/App.tsx").includes("AppShell"));
 assert.ok(read("src/App.tsx").includes("<CatalogSurface {...useCatalog()}/>"));
 assert.ok(read("src/routes.tsx").includes("useCatalog():CatalogSurfaceProps"));
 assert.ok(read("src/App.tsx").includes("ReleaseProvider"));
 assert.ok(read("src/style.css").includes('@import "@vanya/ui/tokens.css"'));
 assert.equal(JSON.parse(read("src/product.json")).name,'Test "UI"');
 assert.deepEqual(starterProblems(project,manifest(project),{required:true}),[]);
 assert.equal(existsSync(join(project,"node_modules")),false);
}));
test("empty target works; repeat refuses overwrite",()=>withRoot(root=>{
 const project=join(root,"app");mkdirSync(project);init(project);
 writeFileSync(join(project,"keep.txt"),"preserve");
 assert.throws(()=>init(project,"Other"),/empty real directory/);
 assert.equal(readFileSync(join(project,"keep.txt"),"utf8"),"preserve");
}));
test("invalid inputs and symlink destination leave existing files untouched",()=>withRoot(root=>{
 const project=join(root,"app");
 assert.throws(()=>initializeApp({project,name:"App",uiSha:"main",release:"static"}),/commit SHA/);
 assert.throws(()=>init(project,""),/--name/);
 assert.throws(()=>initializeApp({project,name:"App",uiSha}),/Select --release/);
 assert.equal(existsSync(project),false);
 const dest=join(root,"real");mkdirSync(dest);symlinkSync(dest,project,"junction");
 assert.throws(()=>init(project),/empty real directory/);
 assert.deepEqual(readdirSync(dest),[]);
}));
test("actual negative mutations: protected shell, version, browser gate, release adapter",()=>withRoot(root=>{
 const project=join(root,"app");init(project);
 const m=manifest(project);
 assert.deepEqual(starterProblems(project,m,{required:true}),[]);
 for(const path of ["src/App.tsx","src/product.ts","tests/app.spec.mjs","src/release/Release.tsx"]){
  const file=join(project,path),original=readFileSync(file);
  writeFileSync(file,"// removed");
  assert.ok(starterProblems(project,m,{required:true}).length,path);
  writeFileSync(file,original);
 }
 assert.match(starterProblems(project,{}, {required:true})[0],/contract/);
 assert.ok(starterProblems(project,{...m,scripts:{...m.scripts,build:"vite build"}},{required:true}).length);
 assert.deepEqual(starterProblems(project,m,{required:true}),[]);
}));
test("manual initialization requires explicit verified runtime; copied bytes are checked",()=>withRoot(root=>{
 const project=join(root,"app"),runtime=join(root,"runtime"),lock=join(root,"lock.json");mkdirSync(runtime);
 const args={project,name:"App",uiSha,release:"manual",runtime,lock};
 assert.throws(()=>initializeApp({...args,runtime:undefined}),/requires --release-runtime/);
 const pin={sha:uiSha,version:"0.5.0",files:{}};
 // Transport-only synthetic fixture; never used as production runtime.
 for(const path of ["package.json","index.mjs","session.mjs","session.d.mts","server.mjs"]){
  const bytes=Buffer.from(path==="package.json"?'{"version":"0.5.0"}':"// fixture "+path);
  writeFileSync(join(runtime,path),bytes);pin.files[path]=gitBlob(bytes);
 }
 writeFileSync(lock,JSON.stringify(pin));
 const original=readFileSync(join(runtime,"session.mjs"));writeFileSync(join(runtime,"session.mjs"),"changed");
 assert.throws(()=>initializeApp(args),/source mismatch/);assert.equal(existsSync(project),false);
 writeFileSync(join(runtime,"session.mjs"),original);
 initializeApp(args);
 assert.deepEqual(readFileSync(join(project,"vendor/release-runtime/session.mjs")),original);
 const copiedLock=join(project,"vendor/release-runtime/source-lock.json");
 assert.deepEqual(JSON.parse(readFileSync(copiedLock,"utf8")),pin);
 const generated=manifest(project);
 const lockBytes=readFileSync(copiedLock);rmSync(copiedLock);
 assert.ok(starterProblems(project,generated,{required:true}).length,"missing source lock");
 writeFileSync(copiedLock,lockBytes);
 for(const path of ["src/release/Release.tsx","release-server.mjs","vendor/release-runtime/session.mjs"]){
  const file=join(project,path),bytes=readFileSync(file);writeFileSync(file,"// altered");
  assert.ok(starterProblems(project,generated,{required:true}).length,path);writeFileSync(file,bytes);
 }

 assert.deepEqual(starterProblems(project,manifest(project),{required:true}),[]);
 assert.ok(readFileSync(join(project,"src/release/Release.tsx"),"utf8").includes("createReleaseSession"));
}));
test("existing CLI dispatch works from unrelated cwd",()=>withRoot(root=>{
 const project=join(root,"nested","app");
 const result=spawnSync(process.execPath,[new URL("../../scripts/ui-pipeline.mjs",import.meta.url).pathname,"init","--project",project,"--name","Example","--ui-sha",uiSha,"--release","static","--json"],{cwd:root,encoding:"utf8"});
 assert.equal(result.status,0,result.stderr);
 assert.equal(JSON.parse(result.stdout).status,"initialized");
 assert.ok(existsSync(join(project,"src/App.tsx")));
}));

test("init modules have no imports from sibling implementation modules",()=>{
 for(const module of ["init","template","release","composition-contract","file-installation"]){
  const source=readFileSync(new URL("../"+module+"/index.mjs",import.meta.url),"utf8");
  assert.doesNotMatch(source,/from\s*["']\.\.\//,module);
 }
});

test("build configuration, pinned UI and browser script alias cannot bypass starter",()=>withRoot(root=>{
 const project=join(root,"app");init(project);const m=manifest(project);
 for(const path of ["vite.config.mjs","tsconfig.json"]){
  const file=join(project,path),original=readFileSync(file);writeFileSync(file,"// changed");
  assert.ok(starterProblems(project,m,{required:true}).length,path);writeFileSync(file,original);
 }
 assert.ok(starterProblems(project,{...m,dependencies:{...m.dependencies,"@vanya/ui":"4.0.4"}},{required:true}).length);
 assert.ok(starterProblems(project,{...m,scripts:{...m.scripts,"test:e2e":"echo bypass"}},{required:true}).length);
 for(const mode of ["none","visual"])assert.ok(starterProblems(project,m,{required:true,mode}).length,mode);
}));
