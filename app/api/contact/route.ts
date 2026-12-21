import { FieldError, isSubmissionId, parseLead } from "@/lib/intake";
import { readRequest, requestError } from "@/lib/request";
import { storeLead, SubmissionConflict } from "@/lib/storage";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store" };
export async function POST(request: Request) {
  let data, id: string;
  try {
    const body = await readRequest(request, "contact");
    if (!isSubmissionId(body?.submissionId)) throw new Error("Invalid submission id");
    id = body.submissionId;
    data = parseLead(body);
  } catch (error) {
    if (error instanceof FieldError) return Response.json({ error: error.message, field: error.field }, { status: 400, headers });
    return requestError(error);
  }
  let receipt;
  try { receipt = await storeLead(id, data); }
  catch (error) {
    return Response.json({ error: error instanceof SubmissionConflict ? "This submission reference was already used with different details." : "We could not confirm receipt. Your message is still here." }, { status: error instanceof SubmissionConflict ? 409 : 503, headers });
  }
  // This container has no outbound network: the harness collector reads this line from the log and alerts the owner.
  // Both values come from the closed lists in lib/intake.ts. Never add a name, an email or the message here.
  if (receipt.created) console.log(`[pedido] novo pagina=${data.entryPoint ?? "other"} origem=${data.source}`);
  return Response.json({ ok: true, status: "received", receiptId: receipt.id }, { status: receipt.created ? 201 : 200, headers });
}
