import React from "react";
import { renderToString } from "react-dom/server";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { Showcase } from "../src/showcase/Showcase";
import { AgentPage } from "../src/showcase/AgentPage";
import { readExperimentCatalog } from "./experiment-catalog.mjs";
import { buildInPublic } from "../src/showcase/showcase-routes";
const records=readExperimentCatalog(resolve(import.meta.dirname,"..")).records;

const file=resolve(import.meta.dirname,"..","dist","index.html");
const html=readFileSync(file,"utf8");
const marker='<div id="root"></div>';
if(!html.includes(marker))throw new Error("Cannot prerender: Vite HTML root not found");
const markup=renderToString(<Showcase experiments={records}/>);
if(!markup.includes("browser-navigation")||!markup.includes("workspace")||!markup.includes('id="agents"'))throw new Error("Missing longread content");
writeFileSync(file,html.replace(marker,`<div id="root">${markup}</div>`));
console.log(`Prerendered ${markup.length} bytes of public HTML for crawlers`);

const agentFile=resolve(import.meta.dirname,"..","dist","agents","index.html");
const agentHtml=readFileSync(agentFile,"utf8");
const agentMarkup=renderToString(<AgentPage/>);
if(!agentHtml.includes(marker)||!agentMarkup.includes('id="agent-start"')||!agentMarkup.includes('/reference/design-harness-quickstart.md'))throw new Error("Agent page missing entrypoint or quickstart");
writeFileSync(agentFile,agentHtml.replace(marker,`<div id="root">${agentMarkup}</div>`));
console.log("Prerendered agent page");

const publicDir=resolve(import.meta.dirname,"..","dist","build-in-public");
mkdirSync(publicDir,{recursive:true});
const experimentMarkup=renderToString(<Showcase initialPage="build-in-public" experiments={records}/>);
if(!experimentMarkup.includes('id="main-content"')||records.some(record=>!experimentMarkup.includes('id="experiment-'+record.id+'"')))throw Error("Missing experiment content");
const experimentHtml=html
 .replace(/<title>[^<]*<\/title>/,`<title>${buildInPublic.title}</title>`)
 .replace('rel="canonical" href="https://ui.vanya-arc.dev/"','rel="canonical" href="https://ui.vanya-arc.dev/build-in-public/"')
 .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Публичные исследования, макеты и результаты экспериментов Vanya UI." />')
 .replace(/<meta property="og:title"[^>]*>/,'<meta property="og:title" content="Build in Public — Vanya Arc / UI" />')
 .replace(/<meta property="og:description"[^>]*>/,'<meta property="og:description" content="Публичная витрина экспериментов дизайн-системы." />')
 .replace('property="og:url" content="https://ui.vanya-arc.dev/"','property="og:url" content="https://ui.vanya-arc.dev/build-in-public/"')
 .replace(/<link rel="alternate" type="text\/markdown" href="https:\/\/ui\.vanya-arc\.dev\/index\.md"[^>]*>\s*/,'')
 .replace(/<script type="application\/ld\+json">[^<]*<\/script>\s*/,'')
 .replace(marker,`<div id="root">${experimentMarkup}</div>`);
writeFileSync(resolve(publicDir,"index.html"),experimentHtml);
console.log("Prerendered Build in Public: "+records.length+" experiments");
