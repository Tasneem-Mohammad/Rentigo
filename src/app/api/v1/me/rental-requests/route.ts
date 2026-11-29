import { authConfig } from "@/server/auth/config";
import { sendRentalRequest } from "@/server/services/rental-requests";
import { RentalRequestError } from "@/server/rental-request-error";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
export async function POST(request: Request) {
  try {
    if (request.headers.get("origin") !== new URL(authConfig().BETTER_AUTH_URL).origin) throw new RentalRequestError(403, "INVALID_ORIGIN", "Please submit from Rentigo.");
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new RentalRequestError(415, "INVALID_CONTENT_TYPE", "JSON is required.");
    const reader = request.body?.getReader();
    if (!reader) throw new RentalRequestError(400, "INVALID_INPUT", "Request details are required.");
    const chunks: Uint8Array[] = []; let size = 0;
    try { while (true) { const part = await reader.read(); if (part.done) break; size += part.value.length; if (size > 4096) { await reader.cancel(); throw new RentalRequestError(413, "INPUT_TOO_LARGE", "Request details are too long."); } chunks.push(part.value); } }
    finally { reader.releaseLock(); }
    let input;
    try { input = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { throw new RentalRequestError(400, "INVALID_INPUT", "Invalid request details."); }
    const saved = await sendRentalRequest(input);
    return Response.json({ id: saved.id }, { status: 201, headers });
  } catch (error) {
    return Response.json({ error: { code: error instanceof RentalRequestError ? error.code : "UNAVAILABLE", message: error instanceof RentalRequestError ? error.message : "We couldn’t send your request. Please retry; repeated submissions won’t create another copy." } }, { status: error instanceof RentalRequestError ? error.status : 503, headers });
  }
}
