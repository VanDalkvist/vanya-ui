import {test,expect,type Page} from '@playwright/test';
import type {MarkupController,MarkupOptions} from '../../src/markup';

declare global {interface Window {VanyaMarkup:{createMarkup(options:MarkupOptions):MarkupController};markup:MarkupController}}
const sample='<style>body{margin:20px;font:16px sans-serif}section{max-width:500px}button{padding:10px}.scroll{height:70px;overflow:auto}.spacer{height:140px}dialog{padding:24px}svg{display:block}</style><section data-tag="Z01"><button id="apply" data-tag="E01" data-ui-component="ActionButton">Apply</button><output id="result">Ready</output><div id="list"><button data-tag="E02.1">First</button><button data-tag="E02.2">Second</button></div><svg width="100" height="40"><line data-tag="E03" x1="15" y1="2" x2="15" y2="35" stroke="black"/></svg><div class="scroll"><div class="spacer"></div><button data-tag="E04">Item</button></div><dialog><button data-tag="E05">Close</button></dialog></section>';
async function fixture(page:Page){
  await page.goto('/');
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
