import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ActionButton, Badge, Tag, VersionLabel } from "../src";

afterEach(cleanup);

it("keeps metadata passive even if an accidental handler is supplied",()=>{
 const click=vi.fn();
 const accidental={onClick:click,tabIndex:0};
 render(<><Tag {...accidental}>Тема</Tag><Badge {...accidental} label="Доступен" tone="success" detail="42 мс"/></>);
 const tag=screen.getByText("Тема"),badge=screen.getByText("Доступен").closest(".ui-badge")!;
 expect(tag.tagName).toBe("SPAN");expect(badge.tagName).toBe("SPAN");
 expect(tag).not.toHaveAttribute("tabindex");expect(badge).not.toHaveAttribute("tabindex");
 expect(screen.queryByRole("button")).not.toBeInTheDocument();
 expect(badge).toHaveTextContent("42 мс");
 expect(badge.querySelector(".ui-badge-dot")).toHaveAttribute("aria-hidden","true");
 fireEvent.click(tag);fireEvent.click(badge);expect(click).not.toHaveBeenCalled();
});

it("keeps every status readable independently of its decorative color",()=>{
 render(<><Badge label="Доступен" tone="success"/><Badge label="Ожидание" tone="pending"/><Badge label="Внимание" tone="warning"/><Badge label="Недоступен" tone="error"/></>);
 for(const label of ["Доступен","Ожидание","Внимание","Недоступен"]){
  const node=screen.getByText(label);expect(node).toBeVisible();
  expect(node.closest(".ui-badge")?.querySelector(".ui-badge-dot")).toHaveAttribute("aria-hidden","true");
 }
});

it("uses an explicit native toggle for actual selection",()=>{
 function Example(){
  const [selected,setSelected]=React.useState(false);
  return <><ActionButton aria-pressed={selected} onClick={()=>setSelected(v=>!v)}>Фильтр</ActionButton><output>{selected?"Выбран":"Не выбран"}</output></>;
 }
 render(<Example/>);const button=screen.getByRole("button",{name:"Фильтр"});
 fireEvent.click(button);expect(button).toHaveAttribute("aria-pressed","true");expect(screen.getByText("Выбран")).toBeVisible();
});

it("uses an explicit command adjacent to a passive status",()=>{
 function Example(){
  const [open,setOpen]=React.useState(false);
  return <><Badge tone="success" label="Доступен"/><ActionButton onClick={()=>setOpen(true)}>Открыть статус</ActionButton>{open&&<p>Сервис работает</p>}</>;
 }
 render(<Example/>);fireEvent.click(screen.getByRole("button",{name:"Открыть статус"}));expect(screen.getByText("Сервис работает")).toBeVisible();
});

it("formats release metadata with exactly one v and preserves unprefixed machine identity",()=>{
 const {rerender}=render(<VersionLabel version="1.2.3" title="Build provenance" aria-label="Application version 1.2.3"/>);
 const label=screen.getByText("v1.2.3");expect(label).toHaveAttribute("data-ui-version","1.2.3");expect(label).toHaveAttribute("title","Build provenance");expect(label).toHaveAttribute("aria-label","Application version 1.2.3");expect(label).not.toHaveAttribute("tabindex");
 rerender(<VersionLabel version="v1.2.3-dev"/>);expect(screen.getByText("v1.2.3-dev")).toHaveAttribute("data-ui-version","1.2.3-dev");
 rerender(<VersionLabel version="V1.2.3+build.4"/>);expect(screen.getByText("v1.2.3+build.4")).toHaveAttribute("data-ui-version","1.2.3+build.4");
});

it("renders a single controlled status glyph directly after metadata, retaining the action across states",()=>{
 const click=vi.fn();const {rerender}=render(<VersionLabel version="1.0.0" status={{glyph:"check",label:"Current"}}/>);
 const b=screen.getByRole("button",{name:"Current"});const label=screen.getByText("v1.0.0");
 expect(label.nextElementSibling).toBe(b);expect(b).toHaveAttribute("aria-disabled","true");expect(b.querySelectorAll("svg")).toHaveLength(1);
 for(const [glyph,name] of [["arrow-up","Available"],["spinner","Checking"],["clock","Waiting"],["retry","Retry"],["check","Current"]] as const){
  rerender(<VersionLabel version="1.0.0" status={{glyph,label:name,busy:glyph==="spinner",disabled:glyph==="clock"||glyph==="check",onClick:click}}/>);
  expect(screen.getByRole("button",{name})).toBe(b);expect(b).toHaveAttribute("data-glyph",glyph);expect(b.querySelectorAll("svg")).toHaveLength(1);expect(b.textContent).toBe("");expect(screen.getByRole("status")).toHaveTextContent(name);
  fireEvent.click(b);
 }
 expect(click).toHaveBeenCalledTimes(2);
 rerender(<VersionLabel version="1.0.1"/>);expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
