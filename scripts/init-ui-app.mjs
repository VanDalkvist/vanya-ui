import { lstatSync, readdirSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const templateRoot = fileURLToPath(new URL("../templates/app/", import.meta.url));
const stringify = value => JSON.stringify(value, null, 2) + "\n";
function info(path) {
  try { return lstatSync(path); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
}
function ensureEmpty(root) {
  const current = info(root);
  if (current && (!current.isDirectory() || current.isSymbolicLink() || readdirSync(root).length))
    throw Error("Target must be a new or empty real directory");
}
function copyTemplate(source, target) {
  for (const entry of readdirSync(source, {withFileTypes:true})) {
    const from=join(source,entry.name), to=join(target,entry.name);
    if (entry.isDirectory()) { mkdirSync(to); copyTemplate(from,to); }
    else if (entry.isFile()) writeFileSync(to,readFileSync(from),{flag:"wx"});
    else throw Error("Unexpected non-regular template entry");
  }
}
export function initializeApp({project,name,uiSha}) {
  if (typeof project !== "string" || !project.trim()) throw Error("init requires --project");
  if (typeof name !== "string" || !name.trim() || name!==name.trim() || name.length>32 || /[\u0000-\u001f\u007f]/.test(name)) throw Error("init requires --name (1–32 characters)");
  if (!/^[a-f0-9]{40}$/.test(uiSha ?? "")) throw Error("init requires --ui-sha with a verified compatible full commit SHA");
  const root=resolve(project);
  ensureEmpty(root);
  const parent=dirname(root);
  mkdirSync(parent,{recursive:true});
  const stage=mkdtempSync(join(parent,".vui-init-"));
  try {
    copyTemplate(templateRoot,stage);
    const manifest={
      name:"vanya-ui-app",private:true,type:"module",version:"0.1.0",
      engines:{node:">=22.12.0"},
      scripts:{dev:"vite",build:"tsc --noEmit && vite build",preview:"vite preview","lint:design":"vanya-ui-lint","test:browser":"playwright test"},
      dependencies:{"@vanya/ui":"https://codeload.github.com/VanDalkvist/vanya-ui/tar.gz/"+uiSha,react:"19.0.0","react-dom":"19.0.0"},
      devDependencies:{"@types/react":"19.0.8","@types/react-dom":"19.0.3","@tailwindcss/vite":"4.3.3",tailwindcss:"4.3.3",typescript:"5.9.3",vite:"8.3.6","@playwright/test":"1.65.1"}
    };
    writeFileSync(join(stage,"package.json"),stringify(manifest),{flag:"wx"});
    writeFileSync(join(stage,"src","product.ts"),"export const product = "+JSON.stringify(name)+";\n",{flag:"wx"});
    ensureEmpty(root);
    renameSync(stage,root);
  } finally { rmSync(stage,{recursive:true,force:true}); }
  return {status:"initialized",project:root,uiSha,installation:"NOT_RUN",visualReview:"NOT_VERIFIED",
    nextSteps:["npm install (npm 12: npm install --allow-remote=root --allow-git=all --ignore-scripts)","npx playwright install chromium","npm run dev","npm run lint:design","npm run build","npm run test:browser","npx vui check --project .","npx vui verify --project . --json"]};
}
