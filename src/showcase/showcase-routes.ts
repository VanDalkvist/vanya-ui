export type ShowcasePage = "home"|"build-in-public";
export const buildInPublic = { href:"/build-in-public/", label:"Build in Public", title:"Build in Public — Vanya Arc / UI" } as const;
export function pageForPath(path:string):ShowcasePage|null {
  if(path==="/"||path==="/showcase.html")return "home";
  if(path===buildInPublic.href||path==="/build-in-public")return "build-in-public";
  return null;
}
export function pageTitle(page:ShowcasePage){return page==="home"?"Vanya Arc / UI — дизайн-система":buildInPublic.title;}
