import "server-only";
import { createHash } from "node:crypto";
import { Listing } from "@/models/listing";
import { RentalRequest } from "@/models/rental-request";
import { connectDatabase } from "@/lib/mongodb";
import { RentalRequestError } from "@/server/rental-request-error";
import { rentalTerms, todayInVijayawada } from "@/lib/rental-terms";
import { availabilityError } from "@/lib/listing-availability";
import type { RentalRequestInput } from "@/server/validation/rental-request";

export async function requestableListing(id: string) {
  await connectDatabase();
  return Listing.findOne({ _id: id, status: "active", prototypePublished: true }).lean();
}
export async function createRequest(renterId: string, input: RentalRequestInput) {
  const connection = await connectDatabase();
  // MongoDB's unique _id makes retries safe even across serverless instances.
  const id = createHash("sha256").update(JSON.stringify([renterId, input.idempotencyKey])).digest("hex");
  const replay = async () => {
    const existing = await RentalRequest.findOne({ _id: id, renterId }).lean();
    if (!existing) return null;
    if (existing.listingId !== input.listingId || existing.listingVersion !== input.expectedListingVersion || existing.pickupDate !== input.pickupDate || existing.returnDate !== input.returnDate) throw new RentalRequestError(409, "RETRY_CONFLICT", "This submission changed. Review the dates and send it again.");
    return existing;
  };
  const existing = await replay();
  if (existing) return existing;
  const session = await connection.startSession();
  try {
    return await session.withTransaction(async () => {
      const item = await Listing.findOneAndUpdate({ _id: input.listingId, status: "active", prototypePublished: true, version: input.expectedListingVersion }, { $inc: { requestRevision: 1 } }, { session, returnDocument: "after", timestamps: false }).lean();
      if (!item) throw new RentalRequestError(409, "LISTING_CHANGED", "The listing changed or is no longer available. Reopen the item and review its latest terms.");
      if (item.ownerId === renterId) throw new RentalRequestError(403, "SELF_REQUEST", "You cannot request your own item.");
      if (input.pickupDate < todayInVijayawada()) throw new RentalRequestError(400, "INVALID_DATES", "Pickup cannot be in the past in Vijayawada.");
      if (availabilityError(item.availableFrom ?? null, item.availableUntil ?? null) || (item.availableFrom && input.pickupDate < item.availableFrom) || (item.availableUntil && input.returnDate > item.availableUntil)) throw new RentalRequestError(400, "UNAVAILABLE_DATES", "Choose dates within the owner’s available window.");
      const cover = item.photos.find(photo => photo.state === "ready");
      if (!cover || item.dailyRatePaise == null || item.depositPaise == null || item.depositPaise <= 0) throw new RentalRequestError(409, "LISTING_CHANGED", "This listing is not ready for requests.");
      let terms;
      try { terms = rentalTerms(input.pickupDate, input.returnDate, item.dailyRatePaise, item.depositPaise); }
      catch (error) { throw new RentalRequestError(400, "INVALID_TERMS", (error as Error).message); }
      const [record] = await RentalRequest.create([{ _id: id, renterId, ownerId: item.ownerId, listingId: input.listingId, listingVersion: item.version, title: item.title, area: item.areaLabel, coverPhotoId: cover.id, pickupDate: input.pickupDate, returnDate: input.returnDate, ...terms, prototype: true, status: "requested" }], { session });
      return record.toObject();
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) { const saved = await replay(); if (saved) return saved; }
    throw error;
  } finally { await session.endSession(); }
}
export async function listRequests(renterId: string, page: number) {
  await connectDatabase();
  return RentalRequest.find({ renterId }).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 20).limit(21).lean();
}
export async function findRequest(renterId: string, id: string) {
  await connectDatabase();
  return RentalRequest.findOne({ _id: id, renterId }).lean();
}
