import {test,expect} from "bun:test";
import {parseLead,parseEvent,sourceCategory} from "./intake";
const valid={name:"Test Owner",email:"owner@example.com",company:"Example Clinic",role:"Practice owner",message:"Synthetic local integration test.",consent:true,source:"linkedin"};
test("valid enquiry is normalized without retaining extra fields",()=>{const lead=parseLead({...valid,name:" Test Recruiter ",ip:"private",trackingId:"secret"});expect(lead.name).toBe("Test Recruiter");expect(lead).not.toHaveProperty("ip");expect(lead).not.toHaveProperty("trackingId")});
test("consent, email and meaningful introduction are required",()=>{for(const change of [{consent:false},{email:"wrong"},{message:"short"},{name:""},{company:""},{message:"x".repeat(3001)}])expect(()=>parseLead({...valid,...change})).toThrow()});
test("entry point is allowlisted and legacy payloads keep their original shape",()=>{
  expect(parseLead({...valid,entryPoint:"blog"}).entryPoint).toBe("blog");
  expect(parseLead({...valid,entryPoint:"pt"}).entryPoint).toBe("pt");
  expect(parseLead({...valid,entryPoint:"legal"}).entryPoint).toBe("legal");
  expect(parseLead({...valid,entryPoint:"teste"}).entryPoint).toBe("teste");
  expect(parseLead(valid)).not.toHaveProperty("entryPoint");
  expect(()=>parseLead({...valid,entryPoint:"person@example.com"})).toThrow();
});
test("honeypot does not create a lead",()=>{expect(()=>parseLead({...valid,website:"spam.example"})).toThrow()});
test("analytics strips personal details and arbitrary source values",()=>{expect(parseEvent({event:"project_open",project:"atlas",source:"person@example.com",email:"person@example.com",consent:true})).toEqual({event:"project_open",project:"atlas",source:"other"})});
test("unknown analytics events and missing consent are rejected",()=>{expect(()=>parseEvent({event:"page_view"})).toThrow();expect(()=>parseEvent({event:"email@example.com",consent:true})).toThrow()});
test("source categories cannot contain personal identifiers",()=>{expect(sourceCategory("LinkedIn")).toBe("linkedin");expect(sourceCategory("https://example.com/private")).toBe("other")});

test("project options survive validation, including a website distinct from the honeypot",()=>{
  const lead=parseLead({...valid,companyWebsite:"example.com",tools:"CRM and spreadsheets",timeline:"To be discussed",budgetRange:"under-3000"});
  expect(lead.companyWebsite).toBe("https://example.com/");
  expect(lead.tools).toBe("CRM and spreadsheets");
  expect(lead.timeline).toBe("To be discussed");
  expect(lead.budgetRange).toBe("under-3000");
  expect(lead.consentVersion).toBe("project-inquiry-2026-09-14");
  for(const budgetRange of [undefined,"","under-3000","3000-10000","over-10000","not-sure"])expect(()=>parseLead({...valid,budgetRange})).not.toThrow();
});
test("invalid website schemes, oversized fields and unrecognized budgets are rejected",()=>{
  for(const change of [{companyWebsite:"javascript:alert(1)"},{companyWebsite:"https://user:password@example.com"},{companyWebsite:"file:///etc/passwd"},{tools:"x".repeat(501)},{timeline:"x".repeat(201)},{budgetRange:"unlimited"}])expect(()=>parseLead({...valid,...change})).toThrow();
});
test("google and meta remain broad categories, never raw UTM values",()=>{
  expect(sourceCategory("Google")).toBe("google");expect(sourceCategory("Meta")).toBe("meta");
  expect(sourceCategory("imprensa")).toBe("imprensa");expect(sourceCategory("email")).toBe("email");
  expect(sourceCategory("person@example.com")).toBe("other");
  expect(parseEvent({event:"form_start",consent:true,source:"direct"}).event).toBe("form_start");
});

test("telefone é opcional e ausência não invalida o lead",()=>{
  expect(parseLead(valid).phone).toBe("");
  expect(parseLead({...valid,phone:"  "}).phone).toBe("");
});
test("telefone válido é preservado como digitado, inclusive internacional",()=>{
  for(const numero of ["+1 555 123 4567","(21) 99999-0000","+44 20 7946 0958"])expect(parseLead({...valid,phone:numero}).phone).toBe(numero);
});
test("telefone sem dígitos suficientes ou com texto é recusado",()=>{
  for(const numero of ["12345","liga pra mim","+1 555 123 4567 ext. 12","1".repeat(16)])expect(()=>parseLead({...valid,phone:numero})).toThrow();
});
