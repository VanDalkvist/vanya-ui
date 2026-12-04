import {render,screen,fireEvent} from "@testing-library/react";
import {describe,it,expect} from "vitest";
import {AppShell} from "../modules/app-shell";
describe("AppShell navigation",()=>{
 it("uses accessible direct links before utilities, no disclosure",()=>{
  const {container}=render(<AppShell product="Example" title="Каталог" version="0.1.0" destinations={[{id:"catalog",label:"Каталог",href:"/",isActive:true,icon:<svg/>},{id:"about",label:"О приложении",href:"/about/",icon:<svg/>}]}><p>Product</p></AppShell>);
  const catalog=screen.getByRole("link",{name:"Каталог"});
  const about=screen.getByRole("link",{name:"О приложении"});
  expect(catalog).toHaveAttribute("href","/");
  expect(catalog).toHaveAttribute("aria-current","page");
  expect(about).toHaveAttribute("href","/about/");
  expect(catalog.querySelector(".ui-nav-icon")).toBeTruthy();
  expect(container.querySelector("[data-vui-app-nav]")?.nextElementSibling).toHaveClass("ui-app-tools");
  expect(container.querySelector("header details")).toBeNull();
  const markup=screen.getByRole("button",{name:"Z/E"});
  fireEvent.click(markup);expect(markup).toHaveAttribute("aria-pressed","true");
  fireEvent.click(markup);expect(markup).toHaveAttribute("aria-pressed","false");
 });
});
