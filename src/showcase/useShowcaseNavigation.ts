import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { pageForPath, pageTitle, type ShowcasePage } from "./showcase-routes";

type Transition={page:ShowcasePage;hash:string;position:number|undefined};
const entryKey="vanyaShowcaseEntry";

/** Owns only cross-page navigation for the two showcase destinations.
 * Same-document links and modified clicks retain native browser behavior. */
export function useShowcaseNavigation(initialPage:ShowcasePage){
  const [page,setPage]=useState(initialPage);
  const pending=useRef<Transition|null>(null);
  useEffect(()=>{
    let currentPage=initialPage;
    const positions=new Map<string,number>();
    const ensureEntry=()=>{
      const existing=history.state?.[entryKey];
      if(typeof existing==="string")return existing;
      const key=crypto.randomUUID();
      history.replaceState({...history.state,[entryKey]:key},"");
      return key;
    };
    let entry=ensureEntry();
    const remember=()=>positions.set(entry,window.scrollY);
    remember();
    const hashChanged=()=>{entry=ensureEntry();remember();};
    const navigate=(next:ShowcasePage,hash:string,position:number|undefined)=>{
      currentPage=next;
      pending.current={page:next,hash,position};
      setPage(next);
    };
    const click=(event:MouseEvent)=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>("a[href]"):null;
      if(!link||link.hasAttribute("download")||(link.target&&link.target!=="_self"))return;
      const url=new URL(link.href,location.href), next=pageForPath(url.pathname);
      if(url.origin!==location.origin||!next||next===currentPage)return;
      event.preventDefault();
      remember();
      entry=crypto.randomUUID();
      history.pushState({[entryKey]:entry},"",url.href);
      navigate(next,url.hash,undefined);
    };
    const pop=()=>{
      const next=pageForPath(location.pathname);
      if(!next)return;
      entry=ensureEntry();
      if(next===currentPage)return;
      navigate(next,location.hash,positions.get(entry));
    };
    document.addEventListener("click",click);
    window.addEventListener("scroll",remember,{passive:true});
    window.addEventListener("hashchange",hashChanged);
    window.addEventListener("popstate",pop);
    return ()=>{
      document.removeEventListener("click",click);
      window.removeEventListener("scroll",remember);
      window.removeEventListener("hashchange",hashChanged);
      window.removeEventListener("popstate",pop);
    };
  },[initialPage]);
  useLayoutEffect(()=>{
    const transition=pending.current;
    if(!transition||transition.page!==page)return;
    pending.current=null;
    document.title=pageTitle(page);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href",location.origin+location.pathname);
    const heading=document.querySelector<HTMLElement>("main h1");
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    const frame=requestAnimationFrame(()=>{
      if(transition.position!==undefined){
        window.scrollTo({top:transition.position,behavior:"instant"});
        return;
      }
      let id=transition.hash.slice(1);
      try{id=decodeURIComponent(id)}catch{/* malformed fragment */}
      const target=id?document.getElementById(id):null;
      if(target)target.scrollIntoView({block:"start",behavior:"instant"});
      else window.scrollTo({top:0,behavior:"instant"});
    });
    return ()=>cancelAnimationFrame(frame);
  },[page]);
  return page;
}
