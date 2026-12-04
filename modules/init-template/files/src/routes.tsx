import {useState} from "react";
import {CatalogSurface} from "@vanya/ui";
import {product,version} from "./product";

function Catalog(){
 const [query,setQuery]=useState("");
 return <CatalogSurface query={query} onQueryChange={setQuery} state={{kind:"empty",title:"Каталог пока пуст",description:"Подключите источник данных для поиска."}}/>;
}
function About(){
 return <section data-tag="Z10"><p className="ui-type-body">{product} · v{version}</p></section>;
}
// Add only implemented destinations. Configure the host for each new path.
export const routes=[
 {id:"catalog",label:"Каталог",href:"/",markupTag:"E10.01",Page:Catalog},
 {id:"about",label:"О приложении",href:"/about/",markupTag:"E10.02",Page:About},
] as const;
