import {test,expect} from "@playwright/test";
for(const width of [1440,390,320]){
  test("starter shell, theme and shared markup at "+width,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto("/");
    await expect(page.getByRole("heading",{level:1})).toBeVisible();
    await expect(page.locator("[data-vui-markup-layer]")).toHaveCount(0);
    await page.getByRole("button",{name:"Z/E",exact:true}).click();
    await expect(page.locator("[data-vui-markup-label]").filter({hasText:"Z02"})).toBeVisible();
    await page.getByRole("button",{name:"Выкл.",exact:true}).click();
    await expect(page.locator("[data-vui-markup-layer]")).toHaveCount(0);
    await page.getByRole("button",{name:/Тема оформления/}).click();
    await page.getByRole("menuitemradio",{name:"Тёмная"}).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  });
}
