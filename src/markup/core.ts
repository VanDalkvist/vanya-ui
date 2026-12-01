export type MarkupMode = 'off' | 'addresses' | 'components';
export type Rect = {left:number;top:number;right:number;bottom:number};
export type MarkupTarget = Readonly<{label:string;status:'visible'|'hidden'|'invalid'|'duplicate'|'overflow';rect:Readonly<Rect>|null}>;
export interface MarkupOptions {root:Document|Element;scope:string;mode?:MarkupMode}
export interface MarkupController {setMode(mode:MarkupMode):void;refresh():void;getTargets():readonly MarkupTarget[];destroy():void}

export const validAddress=(value:string)=>/^[ZE]\d{2,}(?:\.\d+)*$/.test(value)&&value.length<=64;
const width=(r:Rect)=>r.right-r.left, height=(r:Rect)=>r.bottom-r.top;
const overlap=(a:Rect,b:Rect)=>a.left<b.right+2&&a.right+2>b.left&&a.top<b.bottom+2&&a.bottom+2>b.top;
const clip=(r:Rect,b:Rect):Rect=>({left:Math.max(r.left,b.left),top:Math.max(r.top,b.top),right:Math.min(r.right,b.right),bottom:Math.min(r.bottom,b.bottom)});
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));

export function placeLabel(anchor:Rect,w:number,h:number,viewport:Rect,occupied:readonly Rect[],zone:boolean):Rect|null{
  if(!Number.isFinite(w+h)||w<=0||h<=0||w>width(viewport)-4||h>height(viewport)-4)return null;
  const xs=zone?[anchor.right-w-2,anchor.left+2]:[anchor.left+2,anchor.right-w-2];
  const ys=zone?[anchor.top+2,anchor.top-h-3,anchor.bottom+3]:[anchor.top-h-3,anchor.bottom+3,anchor.top+2];
  for(let i=1;i<=6;i++)ys.push(anchor.top+2+i*(h+3),anchor.top+2-i*(h+3));
  for(const y0 of ys)for(const x0 of xs){
    const x=clamp(x0,viewport.left+2,viewport.right-w-2),y=clamp(y0,viewport.top+2,viewport.bottom-h-2);
    const r={left:x,top:y,right:x+w,bottom:y+h};
    if(!occupied.some(b=>overlap(r,b)))return r;
  }
  return null;
}

// Private resource ownership only; configuration is supplied by the host.
const active=new WeakSet<Document>();
const modeValid=(m:unknown):m is MarkupMode=>m==='off'||m==='addresses'||m==='components';
const layerStyle='all:initial;position:fixed;inset:0;display:block;box-sizing:border-box;pointer-events:none;overflow:hidden;z-index:2147483647;contain:layout style paint;';
const labelStyle='all:initial;position:absolute;display:block;box-sizing:border-box;white-space:nowrap;pointer-events:none;padding:2px 5px;border-radius:2px;background:var(--ink,#292929);color:var(--surface,#fff);font:500 11px/1.3 var(--font-mono,monospace);';

export function createMarkup({root,scope,mode:initial='off'}:MarkupOptions):MarkupController{
  if(typeof scope!=='string'||!scope.trim()||!modeValid(initial))throw new TypeError('Invalid markup options');
  const doc=root.nodeType===9?root as Document:(root as Element).ownerDocument;
  const win=doc.defaultView;
  if(!win||!doc.documentElement)throw new Error('Markup requires a live document');
  let mode:MarkupMode='off',destroyed=false,frame:number|null=null;
  let snapshot:readonly MarkupTarget[]=Object.freeze([]);
  let mutations:MutationObserver|undefined,resizes:ResizeObserver|undefined;
  const observed=new Set<Element>(),owned=new WeakSet<Node>();
  const layers=new Map<Element,{host:HTMLElement;shadow:ShadowRoot}>();
  const isOwned=(node:Node)=>owned.has(node)||!!(node.parentElement?.closest('[data-vui-markup-layer]')&&owned.has(node.parentElement.closest('[data-vui-markup-layer]')!));
  const viewport=():Rect=>({left:0,top:0,right:doc.documentElement.clientWidth,bottom:doc.documentElement.clientHeight});
  function visibleRect(el:Element,v:Rect):Rect|null{
    if(!el.isConnected||!el.getClientRects().length)return null;
    const style=win!.getComputedStyle(el);
    if(style.visibility==='hidden'||style.visibility==='collapse'||style.display==='none')return null;
    const b=el.getBoundingClientRect();
    let r:Rect={left:b.left,top:b.top,right:b.right,bottom:b.bottom};
    if(el.namespaceURI==='http://www.w3.org/2000/svg'&&(width(r)>0||height(r)>0)){
      if(width(r)===0)r={...r,left:r.left-1,right:r.right+1};
      if(height(r)===0)r={...r,top:r.top-1,bottom:r.bottom+1};
    }
    if(![r.left,r.top,r.right,r.bottom].every(Number.isFinite)||width(r)<=0||height(r)<=0)return null;
    r=clip(r,v);
    for(let p:Element|null=el;p;p=p.parentElement){
      const s=win!.getComputedStyle(p);
      if(s.display==='none'||Number(s.opacity)===0)return null;
      if(p===el||p===doc.body||p===doc.documentElement)continue;
      const cx=/^(hidden|clip|scroll|auto)$/.test(s.overflowX),cy=/^(hidden|clip|scroll|auto)$/.test(s.overflowY);
      if(cx||cy){const q=p.getBoundingClientRect();const x=q.left+p.clientLeft,y=q.top+p.clientTop;
        r=clip(r,{left:cx?x:v.left,right:cx?x+p.clientWidth:v.right,top:cy?y:v.top,bottom:cy?y+p.clientHeight:v.bottom});}
      if(width(r)<=0||height(r)<=0)return null;
    }
    return width(r)>0&&height(r)>0?r:null;
  }
  function layer(parent:Element){
    const existing=layers.get(parent);if(existing?.host.isConnected)return existing;
    existing?.host.remove();
    const host=doc.createElement('div');owned.add(host);host.setAttribute('data-vui-markup-layer','');host.setAttribute('aria-hidden','true');host.style.cssText=layerStyle;
    const shadow=host.attachShadow({mode:'open'});parent.append(host);const result={host,shadow};layers.set(parent,result);return result;
  }
  function render(){
    frame=null;if(mode==='off'||destroyed)return;
    const attribute=mode==='addresses'?'data-tag':'data-ui-component',selector='['+attribute+']';
    const nodes=Array.from(root.querySelectorAll(selector)).filter(el=>!isOwned(el));
    if(root.nodeType===1&&(root as Element).matches(selector))nodes.unshift(root as Element);
    const counts=new Map<string,number>();
    if(mode==='addresses')for(const el of nodes){const id=el.getAttribute(attribute)!;counts.set(id,(counts.get(id)??0)+1);}
    const nextObserved=new Set<Element>([doc.documentElement,...nodes]);
    for(const el of nodes)for(let p=el.parentElement;p;p=p.parentElement)nextObserved.add(p);
    for(const el of observed)if(!nextObserved.has(el)){resizes?.unobserve(el);observed.delete(el);}
    for(const el of nextObserved)if(!observed.has(el)){resizes?.observe(el);observed.add(el);}
    const v=viewport();
    const modalOpen=doc.querySelector('dialog:modal')!==null;
    const targets=nodes.map((el):{el:Element;label:string;rect:Rect|null;status:MarkupTarget['status']}=>{
      const raw=el.getAttribute(attribute)!,valid=mode==='addresses'?validAddress(raw):raw.trim().length>0&&raw.length<=120;
      const rect=modalOpen&&!el.closest('dialog:modal')?null:visibleRect(el,v),status:MarkupTarget['status']=!valid?'invalid':mode==='addresses'&&(counts.get(raw)??0)>1?'duplicate':rect?'visible':'hidden';
      return {el,label:valid?raw:'Invalid label',rect,status};
    });
    const candidates=targets.filter(t=>t.rect&&(t.status==='visible'||t.status==='duplicate'||t.status==='invalid')).sort((a,b)=>a.label<b.label?-1:a.label>b.label?1:0);
    const parents=new Set<Element>();
    for(const l of layers.values())l.shadow.replaceChildren();
    const entries=candidates.map(target=>{
      const parent=target.el.closest('dialog[open]')??doc.body??doc.documentElement;
      parents.add(parent);const l=layer(parent);const span=doc.createElement('span');span.style.cssText=labelStyle+'visibility:hidden;';
      const zone=mode==='addresses'&&target.label.startsWith('Z');
      if(zone)span.style.borderInlineStart='3px solid var(--accent,#78917f)';
      span.textContent=target.status==='duplicate'?target.label+' !':target.status==='invalid'?'Invalid label':target.label;
      span.setAttribute('data-vui-markup-label','');l.shadow.append(span);return {target,l,span,zone};
    });
    for(const [p,l] of layers)if(!parents.has(p)){l.host.remove();layers.delete(p);}
    const measurements=entries.map(e=>({e,b:e.span.getBoundingClientRect(),origin:e.l.host.getBoundingClientRect()}));
    const occupiedByLayer=new Map<HTMLElement,Rect[]>();let overflow=0;
    for(const {e,b,origin} of measurements){
      const occupied=occupiedByLayer.get(e.l.host)??[];occupiedByLayer.set(e.l.host,occupied);
      const local=clip(v,origin),p=placeLabel(e.target.rect!,b.width,b.height,local,occupied,e.zone);
      if(!p){e.span.remove();if(e.target.status==='visible')e.target.status='overflow';overflow++;continue;}
      occupied.push(p);const sx=width(origin)/Math.max(1,e.l.host.clientWidth),sy=height(origin)/Math.max(1,e.l.host.clientHeight);
      e.span.style.left=(p.left-origin.left)/(sx||1)+'px';e.span.style.top=(p.top-origin.top)/(sy||1)+'px';e.span.style.visibility='visible';
    }
    // Explicitly report unplaced labels through the snapshot; do not cover a control with a summary.
    snapshot=Object.freeze(targets.map(({label,status,rect})=>Object.freeze({label,status,rect:rect?Object.freeze({...rect}):null})));
    for(const l of layers.values())l.host.setAttribute('data-vui-markup-overflow',String(overflow));
  }
  function refresh(){if(mode!=='off'&&!destroyed&&frame===null)frame=win!.requestAnimationFrame(render);}
  function stop(){
    mutations?.disconnect();resizes?.disconnect();mutations=undefined;resizes=undefined;observed.clear();
    win!.removeEventListener('scroll',refresh,true);win!.removeEventListener('resize',refresh);doc.removeEventListener('toggle',refresh,true);doc.removeEventListener('transitionend',refresh,true);doc.fonts?.removeEventListener('loadingdone',refresh);
    if(frame!==null){win!.cancelAnimationFrame(frame);frame=null;}
    for(const l of layers.values())l.host.remove();layers.clear();snapshot=Object.freeze([]);active.delete(doc);
  }
  function start(){
    if(active.has(doc))throw new Error('Only one active markup controller per document');
    active.add(doc);
    try{
      mutations=new win!.MutationObserver(records=>{if(records.some(r=>!isOwned(r.target)&&(r.type!=='childList'||[...r.addedNodes,...r.removedNodes].some(n=>!isOwned(n)))))refresh();});
      mutations.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
      if(win!.ResizeObserver)resizes=new win!.ResizeObserver(refresh);
      win!.addEventListener('scroll',refresh,true);win!.addEventListener('resize',refresh);doc.addEventListener('toggle',refresh,true);doc.addEventListener('transitionend',refresh,true);doc.fonts?.addEventListener('loadingdone',refresh);
    }catch(error){stop();throw error;}
  }
  function setMode(next:MarkupMode){
    if(destroyed)throw new Error('Markup controller destroyed');if(!modeValid(next))throw new TypeError('Invalid markup mode');if(next===mode)return;
    if(next==='off'){mode=next;stop();return;}
    if(mode==='off')start();mode=next;refresh();
  }
  function destroy(){if(destroyed)return;if(mode!=='off'){mode='off';stop();}destroyed=true;}
  setMode(initial);
  return {setMode,refresh,getTargets:()=>snapshot,destroy};
}
