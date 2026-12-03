import {parseEvent} from "@/lib/intake";
import {readRequest,requestError} from "@/lib/request";
import {store} from "@/lib/storage";
export async function POST(request:Request){
  let data;try{data=parseEvent(await readRequest(request,"events"))}catch(error){return requestError(error)}
  try{await store("events",data);return new Response(null,{status:204})}catch{return new Response(null,{status:503})}
}
