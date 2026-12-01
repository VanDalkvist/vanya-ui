export function createVersionEndpoint({repository,version,headers={client:"X-App-Client-Version",previous:"X-App-Previous-Version"},onMismatch=()=>{},onConfirmed=()=>{}}){
 const valid=v=>typeof v==="string"&&/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v);
 if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)||!valid(version))throw Error("Invalid release configuration");
 return request=>{
  const client=request.headers.get(headers.client),previous=request.headers.get(headers.previous);
  if(valid(client)&&client!==version)onMismatch({repository,client,server:version});
  if(client===version&&valid(previous)&&previous!==client)onConfirmed({repository,previous,client});
  return JSON.stringify({version,update:valid(client)&&client!==version});
 };
}
