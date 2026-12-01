import {test,expect,type Page} from '@playwright/test';
import type {MarkupController,MarkupOptions} from '../../src/markup';

declare global {interface Window {VanyaMarkup:{createMarkup(options:MarkupOptions):MarkupController};markup:MarkupController}}
const sample='<!doctype html><style>body{margin:20px;font:16px sans-serif}section{max-width:500px}button{padding:10px}.scroll{height:70px;overflow:auto}.spacer{height:140px}dialog{padding:24px}svg{display:block}</style><section data-tag="Z01"><button id="apply" data-tag="E01" data-ui-component="ActionButton">Apply</button><output id="result">Ready</output><div id="list"><button data-tag="E02.1">First</button><button data-tag="E02.2">Second</button></div><svg width="100" height="40"><line data-tag="E03" x1="15" y1="2" x2="15" y2="35" stroke="black"/></svg><div class="scroll"><div class="spacer"></div><button data-tag="E04">Item</button></div><dialog><button data-tag="E05">Close</button></dialog></section>';
async function fixture(page:Page){
  const response=await page.request.get('/markup.js');
  expect(response.ok()).toBe(true);
  const bundle=await response.text();
  await page.setContent(sample);
  await page.addScriptTag({content:bundle});
  await page.evaluate(()=>{
    document.querySelector('#apply')!.addEventListener('click',()=>{document.querySelector('#result')!.textContent='Applied';});
    document.querySelector('dialog button')!.addEventListener('click',()=>document.querySelector('dialog')!.close());
    window.markup=window.VanyaMarkup.createMarkup({root:document,scope:'example',mode:'addresses'});
  });
}
test('built markup preserves interaction, identity, SVG, clipping, dialog and teardown',async({page})=>{
  await fixture(page);
  const status=(label:string)=>page.evaluate(label=>window.markup.getTargets().filter(t=>t.label===label).map(t=>t.status),label);
  await expect.poll(()=>status('E01')).toEqual(['visible']);
  await expect.poll(()=>status('E03')).toEqual(['visible']);
  expect(await status('E04')).toEqual(['hidden']);
  await page.locator('#apply').click();
  await expect(page.locator('#result')).toHaveText('Applied');
  await page.evaluate(()=>document.querySelector('#list')!.prepend(document.querySelector('[data-tag="E02.2"]')!));
  await expect.poll(()=>page.evaluate(()=>{
    const targets=window.markup.getTargets();return targets.find(t=>t.label==='E02.2')!.rect!.left<targets.find(t=>t.label==='E02.1')!.rect!.left;
  })).toBe(true);
  await page.evaluate(()=>{document.querySelector('.scroll')!.scrollTop=140;});
  await expect.poll(()=>status('E04')).toEqual(['visible']);
  await page.evaluate(()=>document.querySelector('dialog')!.showModal());
  await expect(page.locator('dialog [data-vui-markup-label]')).toHaveText('E05');
  await page.locator('dialog button').click();
  await expect(page.locator('dialog [data-vui-markup-layer]')).toHaveCount(0);
  await page.evaluate(()=>document.querySelector('#list')!.insertAdjacentHTML('beforeend','<button data-tag="E01">Duplicate</button>'));
  await expect.poll(()=>status('E01')).toEqual(['duplicate','duplicate']);
  await page.evaluate(()=>{document.querySelector('#list button:last-child')!.remove();window.markup.setMode('components');});
  await expect(page.locator('[data-vui-markup-label]')).toHaveText('ActionButton');
  await page.evaluate(()=>window.markup.setMode('off'));
  await expect(page.locator('[data-vui-markup-layer]')).toHaveCount(0);
  expect(await page.evaluate(()=>window.markup.getTargets())).toEqual([]);
  await page.evaluate(()=>window.markup.setMode('addresses'));
  await expect.poll(()=>status('E01')).toEqual(['visible']);
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect.poll(()=>page.locator('[data-vui-markup-label]').evaluateAll(nodes=>{
    const rects=nodes.map(n=>n.getBoundingClientRect());
    return rects.length>0&&rects.every((a,i)=>a.left>=0&&a.top>=0&&a.right<=innerWidth&&a.bottom<=innerHeight&&rects.slice(0,i).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));
  })).toBe(true);
  await page.evaluate(()=>{window.markup.destroy();window.markup.destroy();});
  await expect(page.locator('[data-vui-markup-layer]')).toHaveCount(0);
});

test('dense scoped markup reports overflow and stops scheduling when idle or off',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const response=await page.request.get('/markup.js');expect(response.ok()).toBe(true);
  const bundle=await response.text();
  const buttons=Array.from({length:300},(_,i)=>'<button data-tag="E'+String(i+1).padStart(3,'0')+'">'+(i+1)+'</button>').join('');
  await page.setContent('<!doctype html><style>body{margin:16px;--ink:#eee;--surface:#222;--accent:#a8bb9f;background:#222;color:#eee}#grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px}button{min-width:0;height:18px;padding:0;overflow:hidden}</style><main data-tag="Z01" id="root"><div id="grid">'+buttons+'</div></main><button data-tag="E999">Outside root</button>');
  const requests:string[]=[];const errors:string[]=[];
  page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
  await page.addScriptTag({content:bundle});
  await page.evaluate(()=>{
    const view=window as Window & {framesScheduled:number};
    const original=requestAnimationFrame.bind(window);view.framesScheduled=0;
    window.requestAnimationFrame=fn=>{view.framesScheduled++;return original(fn);};
    window.markup=window.VanyaMarkup.createMarkup({root:document.querySelector('#root')!,scope:'example',mode:'addresses'});
  });
  await expect.poll(()=>page.evaluate(()=>window.markup.getTargets().length)).toBe(301);
  const count=await page.evaluate(()=>window.markup.getTargets().filter(t=>t.status==='overflow').length);
  expect(count).toBeGreaterThan(0);
  const frameCount=()=>page.evaluate(()=>(window as Window & {framesScheduled:number}).framesScheduled);
  await expect.poll(async()=>{const before=await frameCount();await page.waitForTimeout(250);return (await frameCount())-before;}).toBe(0);
  await page.evaluate(()=>window.markup.setMode('off'));
  const before=await frameCount();
  await page.evaluate(()=>{document.querySelector('#grid')!.append(document.createElement('button'));window.dispatchEvent(new Event('resize'));});
  await page.waitForTimeout(150);
  expect(await frameCount()).toBe(before);
  await expect(page.locator('[data-vui-markup-layer]')).toHaveCount(0);
  expect(requests).toEqual([]);expect(errors).toEqual([]);
  await page.evaluate(()=>window.markup.destroy());
});

test('modal labels have priority over dense background and restore on close',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const response=await page.request.get('/markup.js');expect(response.ok()).toBe(true);
  const buttons=Array.from({length:100},(_,i)=>'<button data-tag="E'+String(i+1).padStart(3,'0')+'">'+(i+1)+'</button>').join('');
  await page.setContent('<!doctype html><style>body{margin:0}button{width:70px;height:24px}dialog{width:180px;height:100px}#back{position:fixed;inset:0;display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:24px;align-content:center}</style><div id="back">'+buttons+'</div><dialog><button data-tag="E999">Close</button></dialog>');
  await page.addScriptTag({content:await response.text()});
  await page.evaluate(()=>{
    window.markup=window.VanyaMarkup.createMarkup({root:document,scope:'example',mode:'addresses'});
    document.querySelector('dialog')!.showModal();
  });
  await expect.poll(()=>page.evaluate(()=>window.markup.getTargets().find(t=>t.label==='E999')?.status)).toBe('visible');
  await expect(page.locator('dialog [data-vui-markup-label]')).toHaveText('E999');
  expect(await page.evaluate(()=>window.markup.getTargets().filter(t=>t.label!=='E999'&&t.status!=='hidden').length)).toBe(0);
  await page.evaluate(()=>document.querySelector('dialog')!.close());
  await expect.poll(()=>page.evaluate(()=>window.markup.getTargets().filter(t=>t.label!=='E999'&&t.status==='visible').length)).toBeGreaterThan(0);
  await expect(page.locator('dialog [data-vui-markup-layer]')).toHaveCount(0);
  await page.evaluate(()=>window.markup.destroy());
});
