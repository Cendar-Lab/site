import {test,expect} from "bun:test";
import {buildLeadAlert,notifyLead,readConfig} from "./notify";
import {parseLead} from "./intake";

const lead=parseLead({name:"Jane Doe",email:"jane@example.com",phone:"+1 555 123 4567",company:"Example Clinic",role:"Owner",message:"We miss calls after 6pm and want to test an AI receptionist.",source:"direct",consent:true});
const now=new Date("2026-09-10T23:40:00Z");
const env={LEAD_ALERT_ENABLED:"true",EVOLUTION_INSTANCE:"cendar-lab",EVOLUTION_API_URL:"http://evolution.invalid/",EVOLUTION_API_KEY:"chave-de-teste",LEAD_ALERT_NUMBER:"+55 (21) 99999-0000"};

test("alerta traz quem é, como responder e a hora local",()=>{
  const texto=buildLeadAlert(lead,now);
  expect(texto).toContain("Jane Doe");
  expect(texto).toContain("jane@example.com");
  expect(texto).toContain("Example Clinic");
  expect(texto).toContain("AI receptionist");
  // 23:40 UTC é 20:40 em São Paulo: justamente o horário que o site promete cobrir.
  expect(texto).toContain("20:40");
});

test("campos vazios não viram linhas em branco no alerta",()=>{
  const texto=buildLeadAlert({...lead,company:"",role:"",phone:""},now);
  expect(texto).not.toContain("*Empresa:*");
  expect(texto).not.toContain("*Cargo:*");
  expect(texto).not.toContain("*Telefone:*");
  expect(texto).toContain("*Nome:* Jane Doe");
});

test("telefone informado aparece no alerta, para responder pelo canal mais rápido",()=>{
  expect(buildLeadAlert(lead,now)).toContain("*Telefone:* +1 555 123 4567");
});

test("mensagem longa é truncada, não enviada inteira",()=>{
  const texto=buildLeadAlert({...lead,message:"x".repeat(3000)},now);
  expect(texto.length).toBeLessThan(1000);
  expect(texto).toContain("…");
});

test("configuração incompleta desliga o aviso em vez de falhar",()=>{
  expect(readConfig({})).toBeNull();
  expect(readConfig({...env,EVOLUTION_API_KEY:undefined})).toBeNull();
  expect(readConfig({...env,LEAD_ALERT_NUMBER:"sem digitos"})).toBeNull();
});

test("número é normalizado sem assumir instância de outra marca",()=>{
  const config=readConfig(env)!;
  expect(config.number).toBe("5521999990000");
  expect(config.url).toBe("http://evolution.invalid");
  expect(config.instance).toBe("cendar-lab");
  expect(readConfig({...env,EVOLUTION_INSTANCE:undefined})).toBeNull();
  expect(readConfig({...env,EVOLUTION_INSTANCE:"recanto-eventos"})).toBeNull();
  expect(readConfig({...env,LOCAL_PREVIEW:"true"})).toBeNull();
  expect(readConfig({...env,LEAD_ALERT_ENABLED:undefined})).toBeNull();
});

test("sem configuração o envio é pulado sem tocar a rede",async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=(()=>{throw new Error("não deveria chamar a rede")}) as unknown as typeof fetch;
  try{expect(await notifyLead(lead,now,{})).toBe("skipped")}finally{globalThis.fetch=original}
});

test("envio usa a instância configurada e não expõe a chave no corpo",async()=>{
  const original=globalThis.fetch;
  let url="";let init:RequestInit|undefined;
  globalThis.fetch=(async(input:string|URL|Request,options?:RequestInit)=>{url=String(input);init=options;return new Response("{}",{status:200})}) as unknown as typeof fetch;
  try{
    expect(await notifyLead(lead,now,{...env,EVOLUTION_INSTANCE:"cendar-lab"})).toBe("sent");
    expect(url).toBe("http://evolution.invalid/message/sendText/cendar-lab");
    expect(String(init?.body)).not.toContain("chave-de-teste");
    expect(((init?.headers ?? {}) as Record<string,string>).apikey).toBe("chave-de-teste");
  }finally{globalThis.fetch=original}
});

test("erro de rede vira falha reportada, nunca exceção que derruba a rota",async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=(async()=>{throw new Error("conexão recusada")}) as unknown as typeof fetch;
  try{expect(await notifyLead(lead,now,env)).toBe("failed")}finally{globalThis.fetch=original}
});

test("resposta de erro da Evolution também é falha, não sucesso silencioso",async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=(async()=>new Response("nope",{status:401})) as unknown as typeof fetch;
  try{expect(await notifyLead(lead,now,env)).toBe("failed")}finally{globalThis.fetch=original}
});
