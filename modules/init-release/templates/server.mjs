import {createVersionEndpoint} from "./vendor/release-runtime/server.mjs";
// The host authenticates before calling this adapter and supplies its actual deployed version.
export function createReleaseResponse({repository,version}){
 const endpoint=createVersionEndpoint({repository,version});
 return request=>new Response(endpoint(request),{headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
}
