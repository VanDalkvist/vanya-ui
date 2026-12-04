import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("./files/",import.meta.url));
export const protectedPaths=["src/App.tsx","src/main.tsx","src/product.ts","src/style.css","index.html","about/index.html","tests/app.spec.mjs","playwright.config.mjs","vite.config.mjs","tsconfig.json","vanya-ui.config.json"];
export const starterBuild="vui check --starter --project . && tsc --noEmit && vite build";
export function createTemplateReader({readTree}){return ()=>readTree(root);}
export function buildManifest(uiSha,release){return {
 name:"vanya-ui-app",private:true,type:"module",version:"0.1.0",engines:{node:">=22.12.0"},
 vuiStarter:{schemaVersion:1,profile:"catalog",release,uiSha},
 scripts:{dev:"vite",build:starterBuild,preview:"vite preview","lint:design":"vanya-ui-lint","test:browser":"playwright test"},
 dependencies:{"@vanya/ui":"https://codeload.github.com/VanDalkvist/vanya-ui/tar.gz/"+uiSha,react:"19.0.0","react-dom":"19.0.0"},
 devDependencies:{"@types/react":"19.0.8","@types/react-dom":"19.0.3","@tailwindcss/vite":"4.3.3",tailwindcss:"4.3.3",typescript:"5.9.3",vite:"8.3.6","@playwright/test":"1.65.1"}
};}
