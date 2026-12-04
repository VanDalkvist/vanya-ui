import {AppShell, WorkspaceEmptyState} from "@vanya/ui";
import {product,version} from "./product";
import {routes} from "./routes";
import {productMark} from "./identity";
import {ReleaseProvider,useReleaseStatus} from "./release/Release";

function Workspace(){
 const route=routes.find(item=>item.href===location.pathname);
 const title=route?.label??"Страница не найдена";
 const status=useReleaseStatus();
 document.title=title+" — "+product;
 return <AppShell product={product} title={title} version={version} status={status} productMark={productMark}
  destinations={routes.map(({id,label,href,markupTag})=>({id,label,href,markupTag,isActive:href===location.pathname}))}
  reviewMode={import.meta.env.DEV?"addresses":"off"}>
  {route? <route.Page/> : <WorkspaceEmptyState title="Страница не найдена"/>}
 </AppShell>;
}
export function App(){return <ReleaseProvider version={version}><Workspace/></ReleaseProvider>;}
