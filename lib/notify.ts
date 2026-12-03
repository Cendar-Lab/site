import type {Lead} from "./intake";

// Legacy notification adapter, disabled until a dedicated Cendar channel is approved.
// Persistence is authoritative. A notification is neither a reply nor delivery confirmation.

export type NotifyResult="sent"|"skipped"|"failed";
const MAX_MESSAGE=400;

export function buildLeadAlert(lead:Lead,now:Date):string{
  const horario=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"short"}).format(now);
  const trecho=lead.message.length>MAX_MESSAGE?`${lead.message.slice(0,MAX_MESSAGE)}…`:lead.message;
  // `null` é campo ausente; string vazia é separador proposital. Filtrar por `Boolean` comeria
  // os dois e grudaria o alerta inteiro num bloco só.
  const linhas:(string|null)[]=[
    "*Novo lead — cendarlab.com*","",
    `*Nome:* ${lead.name}`,
    `*Email:* ${lead.email}`,
    lead.phone?`*Telefone:* ${lead.phone}`:null,
    lead.company?`*Empresa:* ${lead.company}`:null,
    lead.role?`*Cargo:* ${lead.role}`:null,
    `*Origem:* ${lead.source}`,
    `*Horário (São Paulo):* ${horario}`,"",
    `*Mensagem:*\n${trecho}`,
  ];
  return linhas.filter((linha):linha is string=>linha!==null).join("\n");
}

type Config={url:string;key:string;instance:string;number:string};

/** Sem configuração completa não há aviso — e isso é silêncio proposital, não erro: preview
 * local e build não devem tentar falar com a Evolution. */
export function readConfig(env:Record<string,string|undefined>):Config|null{
  if(env.LOCAL_PREVIEW==="true"||env.LEAD_ALERT_ENABLED!=="true")return null;
  const url=env.EVOLUTION_API_URL?.replace(/\/+$/,"")??"";
  const key=env.EVOLUTION_API_KEY??"";
  const number=(env.LEAD_ALERT_NUMBER??"").replace(/\D/g,"");
  const instance=env.EVOLUTION_INSTANCE??"";
  if(!url||!key||!number||!instance||instance==="recanto-eventos")return null;
  return {url,key,instance,number};
}

export async function notifyLead(lead:Lead,now=new Date(),env=process.env as Record<string,string|undefined>):Promise<NotifyResult>{
  const config=readConfig(env);
  if(!config)return "skipped";
  try{
    const response=await fetch(`${config.url}/message/sendText/${config.instance}`,{
      method:"POST",
      headers:{"Content-Type":"application/json",apikey:config.key},
      body:JSON.stringify({number:config.number,text:buildLeadAlert(lead,now)}),
      signal:AbortSignal.timeout(4000),
    });
    if(!response.ok){console.warn(`[notify] Evolution respondeu ${response.status} para o alerta de lead.`);return "failed"}
    return "sent";
  }catch{
    // Network errors may contain URLs/credentials. Never log the exception or payload.
    console.warn("[notify] Falha de rede no alerta de lead.");
    return "failed";
  }
}
