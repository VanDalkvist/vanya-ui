/** Independent init use case. All IO and policies are injected by the CLI composition root. */
export function createInitializer({readTemplate,prepareRelease,buildManifest,digest,installFiles}){
 return ({project,name,uiSha,release,runtime,lock})=>{
  if(typeof project!=="string"||!project.trim())throw Error("init requires --project");
  if(typeof name!=="string"||!name.trim()||name!==name.trim()||name.length>32||/[\u0000-\u001f\u007f]/.test(name))throw Error("init requires --name (1–32 characters)");
  if(!/^[a-f0-9]{40}$/.test(uiSha??""))throw Error("init requires --ui-sha with a verified compatible full commit SHA");
  const releaseFiles=prepareRelease({release,runtime,lock});
  const manifest=buildManifest(uiSha,release,digest(releaseFiles));
  const files={...readTemplate(),...releaseFiles,"package.json":JSON.stringify(manifest,null,2)+"\n","src/product.json":JSON.stringify({name},null,2)+"\n"};
  const root=installFiles(project,files);
  return {status:"initialized",project:root,uiSha,release,profile:"catalog",installation:"NOT_RUN",visualReview:"NOT_VERIFIED",
   nextSteps:["npm install (npm 12: npm install --allow-remote=root --allow-git=all --ignore-scripts)","npx playwright install chromium","npm run dev","npm run build","npx vui verify --starter --project . --json"]};
 };
}
