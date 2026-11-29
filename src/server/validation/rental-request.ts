import { z } from "zod";
export const rentalRequestInput = z.object({
  listingId: z.string().regex(/^[a-f\d]{24}$/i),
  expectedListingVersion: z.number().int().nonnegative(),
  pickupDate: z.iso.date(),
  returnDate: z.iso.date(),
  idempotencyKey: z.uuid(),
}).strict();
export type RentalRequestInput = z.infer<typeof rentalRequestInput>;
