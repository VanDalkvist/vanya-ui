import {useState} from "react";
import type {CatalogSurfaceProps} from "@vanya/ui";
import {product,version} from "./product";

export function useCatalog():CatalogSurfaceProps{
 const [query,setQuery]=useState("");
 return {query,onQueryChange:setQuery,state:{kind:"empty",title:"Каталог пока пуст",description:"Подключите источник данных для поиска."}};
}
function About(){
 return <section data-tag="Z10"><p className="ui-type-body">{product} · v{version}</p></section>;
}
// Additional destinations require a real page entry and host route. The home catalog is owned by App.
export const additionalRoutes=[
 {id:"about",label:"О приложении",href:"/about/",markupTag:"E10.02",Page:About},
] as const;
