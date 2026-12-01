// Release negotiation is independent of monitoring data and the native theme.
export function createReleaseController({current,readVersion,visible,navigate,mode="manual",navigationAllowed=()=>true,onState=()=>{},clock=Date.now,lastAttempt=null,cooldown=30000}){
 const valid=v=>typeof v==="string"&&/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v);
 let pending=null,inflight=null,holds=0,attempt=lastAttempt;
 function publish(state,reason=null){onState({state,current,target:pending,reason,at:clock()})}
 function tryNavigate(requested=false){
  if(!pending)return;
  if(!visible()||holds||!navigationAllowed()){publish("pending");return false}
  if(mode!=="automatic"&&!requested){publish("available");return false}
  if(attempt?.target===pending&&clock()-attempt.at<cooldown){publish("retry");return}
  attempt={target:pending,at:clock()};publish("navigating");
  try{navigate(attempt);return true}catch{publish("error","navigation");return false}
 }
 async function perform(requested=false){
  let response;
  try{response=await readVersion()}catch{publish("error","network");return}
  if(!response?.ok||!valid(response.version)){publish("error",["http","format","network"].includes(response?.reason)?response.reason:"format");return}
  if(typeof response.update!=="boolean"||response.update!==(response.version!==current)){publish("error","format");return}
  pending=response.update?response.version:null;
  if(pending===null){publish("current");return}
  return tryNavigate(requested);
 }
 function check(){
  if(!visible()||!valid(current))return Promise.resolve();
  if(inflight)return inflight;
  inflight=Promise.resolve().then(perform).finally(()=>{inflight=null});
  return inflight;
 }
 async function requestUpdate(){
  if(!visible()||!valid(current)||holds||!navigationAllowed())return false;
  if(inflight)await inflight;
  if(!visible()||holds||!navigationAllowed())return false;
  inflight=Promise.resolve().then(()=>perform(true)).finally(()=>{inflight=null});
  return (await inflight)===true;
 }
 function hold(){holds++;let released=false;return ()=>{if(released)return;released=true;holds--;if(!holds&&pending)void check()}}
 function observeFragment(version){
  if(valid(version)&&version===current)return true;
  void check();return false;
 }
 return {check,hold,observeFragment,requestUpdate};
}

export function installBrowserReleaseUpdate(createController,{current,mode="manual",navigationAllowed=()=>true,endpoint="/version",storageKey="release:"+endpoint,headers={client:"X-App-Client-Version",previous:"X-App-Previous-Version"},captureState=()=>null,defaultState=null,restoreState=record=>record.payload??defaultState,onState=()=>{},pollMs=60000},env=globalThis){
 const valid=v=>typeof v==="string"&&/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v);
 if(!valid(current)||!Number.isFinite(pollMs)||pollMs<1000)throw Error("Invalid release configuration");
 const url=new URL(endpoint,env.location.href);
 if(url.origin!==env.location.origin||url.username||url.password||url.hash)throw Error("Release endpoint must be same-origin");
 const read=()=>{try{return JSON.parse(env.sessionStorage.getItem(storageKey)||"null")}catch{return null}};
 const save=v=>{try{env.sessionStorage.setItem(storageKey,JSON.stringify(v))}catch{}};
 const clear=()=>{try{env.sessionStorage.removeItem(storageKey)}catch{}};
 const stored=read(),state=stored&&valid(stored.target)&&Number.isFinite(stored.at)&&Date.now()-stored.at>=0&&Date.now()-stored.at<300000?stored:null;
 const arrived=state?.target===current,initialState=arrived?restoreState(state):defaultState;
 let previous=arrived&&valid(state.from)&&state.from!==current?state.from:null,disposed=false;
 if(arrived||!state)clear();
 const controller=createController({current,mode,navigationAllowed,visible:()=>!disposed&&!env.document.hidden,lastAttempt:arrived?null:state,
  async readVersion(){
   const h={[headers.client]:current};if(previous)h[headers.previous]=previous;
   const r=await env.fetch(url.pathname+url.search,{cache:"no-store",credentials:"same-origin",redirect:"error",signal:AbortSignal.timeout(10000),headers:h});
   if(!r.ok)return {ok:false,reason:"http"};
   if(!/^application\/json(?:;|$)/i.test(r.headers.get("content-type")||""))return {ok:false,reason:"format"};
   let data;try{data=await r.json()}catch{return {ok:false,reason:"format"}}
   if(valid(data?.version))previous=null;
   return {ok:true,version:data?.version,update:data?.update};
  },
  navigate(record){save({...record,from:current,payload:captureState()});env.location.reload()},
  onState:s=>{if(!disposed)onState(s)}
 });
 const check=()=>void controller.check(),listeners=[];
 const listen=(target,event,fn)=>{target.addEventListener(event,fn);listeners.push(()=>target.removeEventListener(event,fn))};
 check();const timer=env.setInterval(check,pollMs);
 listen(env.document,"visibilitychange",()=>{if(!env.document.hidden)check()});
 for(const event of ["focus","pageshow","online"])listen(env,event,check);
 return {...controller,initialState,dispose(){if(disposed)return;disposed=true;env.clearInterval(timer);for(const remove of listeners)remove()}};
}
