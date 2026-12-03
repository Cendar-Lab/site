import {siteUrl} from "./profile";
// One-process guard for this site's single deployment. No address or fingerprint is retained.
const windows=new Map<string,{start:number;count:number}>();
export async function readRequest(request:Request,kind:"contact"|"events"){
  const origin=request.headers.get("origin");
  const expectedOrigin=new URL(siteUrl).origin;
  // Exact configured origin, including port. Localhost is not a production bypass.
  if(origin!==expectedOrigin)throw new Error("origin");
  if(!request.headers.get("content-type")?.startsWith("application/json"))throw new Error("type");
  const now=Date.now();let window=windows.get(kind);
  if(!window||now-window.start>60000){window={start:now,count:0};windows.set(kind,window)}
  if(++window.count>(kind==="contact"?20:600))throw new Error("rate");
  const reader=request.body?.getReader();if(!reader)throw new Error("body");
  const chunks:Uint8Array[]=[];let size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();throw new Error("size")}chunks.push(value)}
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export function requestError(error:unknown){
  const code=error instanceof Error?error.message:"";
  const status=code==="origin"?403:code==="rate"?429:code==="size"?413:400;
  return Response.json({error:status===429?"Please wait a minute and try again.":"Unable to accept this request. Please check the form."},{status,headers:{"Cache-Control":"no-store",...(status===429?{"Retry-After":"60"}:{})}});
}
