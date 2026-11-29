import "server-only";
import { currentSession } from "@/server/auth/session";
import { prototypePublishingEnabled } from "@/server/prototype-publishing";
import * as repository from "@/server/repositories/rental-requests";
import { rentalRequestInput } from "@/server/validation/rental-request";
import { RentalRequestError } from "@/server/rental-request-error";
import type { RentalRequestRecord } from "@/models/rental-request";

async function renter() {
  const session = await currentSession();
  if (!session) throw new RentalRequestError(401, "AUTH_REQUIRED", "Please sign in to view or send rental requests.");
  if (session.user.accountStatus !== "active") throw new RentalRequestError(403, "ACCOUNT_RESTRICTED", "Your account cannot access rental requests.");
  if (!session.user.emailVerified) throw new RentalRequestError(403, "EMAIL_NOT_VERIFIED", "Verify your email before using rental requests.");
  return session.user.id;
}
function enabled() {
  if (!prototypePublishingEnabled()) throw new RentalRequestError(403, "PROTOTYPE_DISABLED", "Prototype rental requests are disabled. Real rentals and payments are not enabled.");
}
function dto(record: RentalRequestRecord) {
  return { id: record._id, listingId: record.listingId, title: record.title, area: record.area, coverPhotoId: record.coverPhotoId, pickupDate: record.pickupDate, returnDate: record.returnDate, days: record.days, dailyRatePaise: record.dailyRatePaise, rentalSubtotalPaise: record.rentalSubtotalPaise, depositPaise: record.depositPaise, platformFeePaise: record.platformFeePaise, totalPaise: record.totalPaise, currency: record.currency, status: record.status, createdAt: record.createdAt.toISOString() };
}
export async function getRequestListing(id: string) {
  const actor = await renter(); enabled();
  if (!/^[a-f\d]{24}$/i.test(id)) throw new RentalRequestError(404, "NOT_FOUND", "Item unavailable.");
  const item = await repository.requestableListing(id);
  if (!item) throw new RentalRequestError(404, "NOT_FOUND", "Item unavailable.");
  if (item.ownerId === actor) throw new RentalRequestError(403, "SELF_REQUEST", "You cannot request your own item.");
  return { id: item._id.toString(), title: item.title, area: item.areaLabel, version: item.version, dailyRatePaise: item.dailyRatePaise!, depositPaise: item.depositPaise!, availableFrom: item.availableFrom, availableUntil: item.availableUntil, photoId: item.photos.find(photo => photo.state === "ready")?.id ?? null };
}
export async function sendRentalRequest(input: unknown) {
  const actor = await renter(); enabled();
  const parsed = rentalRequestInput.safeParse(input);
  if (!parsed.success) throw new RentalRequestError(400, "INVALID_INPUT", "Check the rental dates and reopen the item if necessary.");
  return dto(await repository.createRequest(actor, parsed.data));
}
export async function getMyRentalRequests(page = 1) {
  const actor = await renter();
  if (!Number.isInteger(page) || page < 1 || page > 1000) throw new RentalRequestError(400, "INVALID_PAGE", "Choose a valid request page.");
  const records = await repository.listRequests(actor, page);
  return { items: records.slice(0, 20).map(dto), hasMore: page < 1000 && records.length > 20 };
}
export async function getMyRentalRequest(id: string) {
  const actor = await renter();
  if (!/^[a-f\d]{64}$/.test(id)) throw new RentalRequestError(404, "NOT_FOUND", "Request not found.");
  const record = await repository.findRequest(actor, id);
  if (!record) throw new RentalRequestError(404, "NOT_FOUND", "Request not found.");
  return dto(record);
}
