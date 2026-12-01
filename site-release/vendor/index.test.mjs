import test from "node:test";
import assert from "node:assert/strict";
import {createReleaseController} from "./index.mjs";
const setup=(opts={})=>{
 let now=100000,shown=true,version="0.1.9",failure=null,reads=0;
 const attempts=[],states=[];
 const c=createReleaseController({mode:"automatic",current:"0.1.9",clock:()=>now,visible:()=>shown,readVersion:async()=>{reads++;return failure?{ok:false,reason:failure}:{ok:true,version,update:version!=="0.1.9"}},navigate:r=>{attempts.push(r.target)},onState:s=>states.push(s),...opts});
 return {c,attempts,states,advance:ms=>now+=ms,show:v=>shown=v,set:v=>version=v,fail:v=>failure=v,reads:()=>reads};
};
test("same version no navigation; mismatch retry without permanent latch; rollback permitted",async()=>{
 const x=setup();await x.c.check();assert.deepEqual(x.attempts,[]);
 x.set("0.1.10");await x.c.check();assert.deepEqual(x.attempts,["0.1.10"]);
 await x.c.check();assert.equal(x.states.at(-1).state,"retry");
 x.advance(30000);await x.c.check();assert.deepEqual(x.attempts,["0.1.10","0.1.10"]);
 x.set("0.1.8");await x.c.check();assert.equal(x.attempts.at(-1),"0.1.8");
});
test("hidden during response retains target, foreground check navigates",async()=>{
 let visible=true,resolve;const attempts=[],states=[];
 const c=createReleaseController({mode:"automatic",current:"0.1.9",visible:()=>visible,readVersion:()=>new Promise(r=>{resolve=r}),navigate:r=>attempts.push(r.target),onState:s=>states.push(s)});
 const p=c.check();await Promise.resolve();visible=false;resolve({ok:true,version:"0.1.10",update:true});await p;
 assert.equal(states.at(-1).state,"pending");assert.equal(states.at(-1).target,"0.1.10");assert.deepEqual(attempts,[]);
 visible=true;const q=c.check();await Promise.resolve();resolve({ok:true,version:"0.1.10",update:true});await q;assert.deepEqual(attempts,["0.1.10"]);
});
test("critical hold defers navigation, release rechecks authoritative version; fragment mismatch never accepted",async()=>{
 const x=setup(),release=x.c.hold();x.set("0.1.10");
 assert.equal(x.c.observeFragment("0.1.10"),false);await x.c.check();assert.deepEqual(x.attempts,[]);assert.equal(x.states.at(-1).state,"pending");
 release();release();await x.c.check();assert.deepEqual(x.attempts,["0.1.10"]);
 assert.equal(x.c.observeFragment("0.1.9"),true);
});
test("HTTP, malformed and failed navigation are observable; retry after error",async()=>{
 let count=0;const x=setup({navigate:()=>{count++;if(count===1)throw Error("blocked")}});
 x.fail("http");await x.c.check();assert.equal(x.states.at(-1).reason,"http");assert.equal(count,0);
 x.fail(null);x.set("junk");await x.c.check();assert.equal(x.states.at(-1).reason,"format");
 x.set("0.1.10");await x.c.check();assert.equal(x.states.at(-1).reason,"navigation");
 x.advance(30000);await x.c.check();assert.equal(count,2);
});

import {installBrowserReleaseUpdate} from "./index.mjs";
import {createVersionEndpoint} from "./server.mjs";
test("independent consumer: repository scope, endpoint, handoff and disposal",async()=>{
 const storage=new Map(),calls=[],states=[];let reloads=0,cleared=0;
 const env=Object.assign(new EventTarget(),{document:Object.assign(new EventTarget(),{hidden:false}),location:{href:"https://example.test/app",origin:"https://example.test",reload(){reloads++}},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setInterval:()=>1,clearInterval:()=>cleared++,fetch:async(path,init)=>{calls.push({path,headers:init.headers});return Response.json({version:"2.0.1",update:init.headers["X-App-Client-Version"]!=="2.0.1"})}});
 const cfg={mode:"automatic",current:"2.0.0",endpoint:"/release",storageKey:"release:second",captureState:()=>({paused:true}),onState:s=>states.push(s)};
 const a=installBrowserReleaseUpdate(createReleaseController,cfg,env);await a.check();assert.equal(reloads,1);assert.equal(calls[0].path,"/release");assert.equal(calls[0].headers["X-App-Client-Version"],"2.0.0");assert.equal(states.at(-1).target,"2.0.1");assert.equal("repository" in states.at(-1),false);assert.ok(storage.has("release:second"));a.dispose();assert.equal(cleared,1);
 const b=installBrowserReleaseUpdate(createReleaseController,{...cfg,current:"2.0.1"},env);await b.check();assert.deepEqual(b.initialState,{paused:true});assert.equal(calls.at(-1).headers["X-App-Previous-Version"],"2.0.0");assert.equal(reloads,1);b.dispose();
 assert.throws(()=>installBrowserReleaseUpdate(createReleaseController,{...cfg,endpoint:"https://other.test/version"},env),/same-origin/);
});
test("server manifest identity and telemetry",()=>{
 const events=[];const manifest=createVersionEndpoint({repository:"owner/second",version:"2.0.1",onMismatch:e=>events.push(e),onConfirmed:e=>events.push(e)});
 assert.deepEqual(JSON.parse(manifest(new Request("https://example.test/release",{headers:{"X-App-Client-Version":"2.0.0"}}))),{version:"2.0.1",update:true});
 manifest(new Request("https://example.test/release",{headers:{"X-App-Client-Version":"2.0.1","X-App-Previous-Version":"2.0.0"}}));
 assert.deepEqual(events,[{repository:"owner/second",client:"2.0.0",server:"2.0.1"},{repository:"owner/second",previous:"2.0.0",client:"2.0.1"}]);
});

test("server decides update and emits only public fields",()=>{const manifest=createVersionEndpoint({repository:"private-owner/private-repo",version:"2.0.1"});for(const [client,update] of [["2.0.1",false],["2.0.2",true],["junk",false]])assert.deepEqual(JSON.parse(manifest(new Request("https://example.test/version",{headers:{"X-App-Client-Version":client}}))),{version:"2.0.1",update});});
test("client rejects absent or contradictory server decision",async()=>{const attempts=[],states=[];let response={ok:true,version:"2.0.1"};const c=createReleaseController({mode:"automatic",current:"2.0.0",visible:()=>true,readVersion:async()=>response,navigate:r=>attempts.push(r),onState:s=>states.push(s)});await c.check();response={...response,update:false};await c.check();assert.equal(attempts.length,0);assert.equal(states.at(-1).reason,"format");response={...response,update:true};await c.check();assert.equal(attempts.length,1);});

test("manual mode discovers while editing; only explicit safe request reloads",async()=>{let blocked=true;const x=setup({mode:"manual",navigationAllowed:()=>!blocked});x.set("0.1.10");await x.c.check();assert.equal(x.reads(),1);assert.equal(x.states.at(-1).state,"pending");assert.equal(await x.c.requestUpdate(),false);assert.deepEqual(x.attempts,[]);blocked=false;await x.c.check();assert.equal(x.states.at(-1).state,"available");assert.deepEqual(x.attempts,[]);assert.equal(await x.c.requestUpdate(),true);assert.deepEqual(x.attempts,["0.1.10"])});
test("manual mode revalidates decision on click; no reload when server rolled back",async()=>{const x=setup({mode:"manual"});x.set("0.1.10");await x.c.check();x.set("0.1.9");assert.equal(await x.c.requestUpdate(),false);assert.deepEqual(x.attempts,[]);assert.equal(x.states.at(-1).state,"current")});
test("manual click cannot bypass a hold acquired during server check",async()=>{let resolve;const attempts=[];const c=createReleaseController({current:"1.0.0",visible:()=>true,readVersion:()=>new Promise(r=>{resolve=r}),navigate:r=>attempts.push(r)});const p=c.requestUpdate();await Promise.resolve();const release=c.hold();resolve({ok:true,version:"1.0.1",update:true});assert.equal(await p,false);assert.deepEqual(attempts,[]);release();await Promise.resolve();resolve({ok:true,version:"1.0.1",update:true});await c.check();assert.deepEqual(attempts,[])});
