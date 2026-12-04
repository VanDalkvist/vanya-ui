import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
const version=JSON.parse(readFileSync(new URL("../package.json",import.meta.url))).version;
for(const width of [1440,1024,390,320]){
 test("stable shell, native menu, history, version, theme and markup at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto("/");
  await expect(page.locator("[data-vui-shell]")).toHaveCount(1);
  await expect(page.locator("[data-vui-app-header]")).toHaveCount(1);
  await expect(page.locator("header:not(main header)")).toHaveCount(1);
  await expect(page.locator("[data-ui-version]")).toHaveText("v"+version);
  await expect(page.getByRole("heading",{level:1})).toHaveText("Каталог");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.locator("[data-vui-catalog]")).toHaveCount(1);
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("[data-vui-markup-layer]")).toHaveCount(0);
  await page.getByText("Меню",{exact:true}).click();
  await expect(page.getByRole("link",{name:"Каталог"})).toHaveAttribute("aria-current","page");
  await page.getByRole("link",{name:"О приложении"}).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole("heading",{level:1})).toHaveText("О приложении");
  await page.reload();await expect(page.getByRole("heading",{level:1})).toHaveText("О приложении");
  await page.goBack();await expect(page.getByRole("heading",{level:1})).toHaveText("Каталог");
  await page.getByRole("button",{name:"Z/E",exact:true}).click();
  await expect(page.locator("[data-vui-markup-label]").filter({hasText:"Z02"})).toBeVisible();
  await page.getByRole("button",{name:"Выкл.",exact:true}).click();
  await expect(page.locator("[data-vui-markup-layer]")).toHaveCount(0);
  await page.getByRole("button",{name:/Тема оформления/}).click();
  await page.getByRole("menuitemradio",{name:"Тёмная"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.reload();await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
 });
}
