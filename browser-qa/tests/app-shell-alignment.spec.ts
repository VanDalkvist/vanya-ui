import {test,expect,type Locator} from "@playwright/test";
import {execFileSync} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";

let directory:string,bundle:string;
test.beforeAll(async()=>{
 directory=await mkdtemp(join(tmpdir(),"ui-app-shell-alignment-"));
 bundle=join(directory,"fixture.js");
 execFileSync("bun",["build",resolve(import.meta.dirname,"../fixtures/app-shell-alignment.tsx"),"--target=browser","--format=iife","--outfile="+bundle],{timeout:15000});
});
test.afterAll(async()=>{if(directory)await rm(directory,{recursive:true,force:true});});

async function geometry(button:Locator){
 return button.evaluate(el=>{
  const box=el.getBoundingClientRect(),glyph=el.querySelector("svg")!.getBoundingClientRect();
  return {width:box.width,height:box.height,glyphWidth:glyph.width,glyphHeight:glyph.height,
   dx:Math.abs((glyph.left-box.left)-(box.right-glyph.right)),
   dy:Math.abs((glyph.top-box.top)-(box.bottom-glyph.bottom))};
 });
}
for(const theme of ["light","dark"] as const)for(const width of [320,390,1024,1440]){
 test("AppShell glyph geometry "+theme+" "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.addInitScript(value=>localStorage.setItem("vanya_theme",value),theme);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
  await page.addScriptTag({path:bundle});
  const scope=page.locator("#qa-app-shell-alignment");
  const buttons=scope.locator(".ui-app-icon-action");
  await expect(buttons).toHaveCount(2);
  const check=async(button:Locator)=>{
   const g=await geometry(button);
   expect(g.width).toBeCloseTo(32,0);expect(g.height).toBeCloseTo(32,0);
   expect(g.glyphWidth).toBeCloseTo(16,0);expect(g.glyphHeight).toBeCloseTo(16,0);
   expect(g.dx).toBeLessThanOrEqual(1);expect(g.dy).toBeLessThanOrEqual(1);
  };
  for(const button of await buttons.all()){
   await check(button);
   await button.focus();await expect(button).toBeFocused();
   await button.press("Space");await expect(button).toHaveAttribute("aria-pressed","true");
   await check(button);
   await button.press("Space");await expect(button).toHaveAttribute("aria-pressed","false");
  }
  const text=scope.getByRole("button",{name:"Text control"});
  expect(await text.evaluate(el=>parseFloat(getComputedStyle(el).paddingInlineStart))).toBeGreaterThan(0);
  const themeButton=scope.locator(".ui-app-tools").getByRole("button",{name:/Тема оформления/});
  const control=await geometry(themeButton);
  expect(control.dx).toBeLessThanOrEqual(1);expect(control.dy).toBeLessThanOrEqual(1);
  // Negative control: reproduce the missing horizontal flex alignment with the same oracle.
  const first=buttons.first();
  await first.evaluate(el=>(el as HTMLElement).style.justifyContent="normal");
  expect((await geometry(first)).dx).toBeGreaterThan(1);
  await first.evaluate(el=>(el as HTMLElement).style.removeProperty("justify-content"));
  await check(first);
 });
}
