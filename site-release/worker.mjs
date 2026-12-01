import packageInfo from "../package.json" with {type:"json"};
import {createVersionEndpoint} from "./vendor/server.mjs";
const versionEndpoint=createVersionEndpoint({repository:"VanDalkvist/vanya-ui",version:packageInfo.version});
export default {async fetch(request,env){
 if(new URL(request.url).pathname!=="/api/version")return env.ASSETS.fetch(request);
 const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin"};
 if(request.method!=="GET")return new Response(null,{status:405,headers:{...headers,Allow:"GET"}});
 return new Response(versionEndpoint(request),{headers});
}};
