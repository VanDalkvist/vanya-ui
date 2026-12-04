import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import type {VersionStatusProps} from "@vanya/ui";
import {createReleaseSession,type ReleaseSession,type ReleaseSessionSnapshot} from "../../vendor/release-runtime/session.mjs";
const Context=createContext<{session:ReleaseSession|null;status:VersionStatusProps}>({session:null,status:{glyph:"spinner",label:"Проверяем версию",busy:true}});
function presentation(s:ReleaseSessionSnapshot,session:ReleaseSession):VersionStatusProps{
 switch(s.state){
  case "available":return {glyph:"arrow-up",tone:"accent",label:"Обновить до v"+s.target,onClick:()=>{void session.requestUpdate()}};
  case "pending":return {glyph:"clock",label:"Дождитесь завершения операции",disabled:true};
  case "checking":case "navigating":return {glyph:"spinner",label:s.state==="checking"?"Проверяем версию":"Обновляем приложение",busy:true};
  case "error":case "retry":return {glyph:"retry",label:"Повторить проверку обновления",onClick:()=>{void session.requestUpdate()}};
  case "arrived":return {glyph:"check",label:"Обновлено до v"+s.current};
  case "current":return {glyph:"check",label:"Актуальная версия"};
 }
}
export function ReleaseProvider({version,children}:{version:string;children:ReactNode}){
 const [value,setValue]=useState<{session:ReleaseSession|null;status:VersionStatusProps}>({session:null,status:{glyph:"spinner",label:"Проверяем версию",busy:true}});
 useEffect(()=>{
  if(import.meta.env.DEV){setValue({session:null,status:{glyph:"check",label:"Локальная версия разработки"}});return;}
  const session=createReleaseSession({current:version,endpoint:"/api/version",storageKey:"vui-release:"+location.origin});
  const update=()=>setValue({session,status:presentation(session.getSnapshot(),session)});
  const unsubscribe=session.subscribe(update);update();
  return()=>{unsubscribe();session.dispose();};
 },[version]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useReleaseStatus(){return useContext(Context).status;}
export function useReleaseGuard(blocked:boolean){const {session}=useContext(Context);useEffect(()=>blocked&&session?session.hold():undefined,[blocked,session]);}
