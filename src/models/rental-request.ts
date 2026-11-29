import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
const schema = new Schema({
  _id: { type: String, required: true },
  renterId: { type: String, required: true, immutable: true },
  ownerId: { type: String, required: true, immutable: true },
  listingId: { type: String, required: true, immutable: true },
  listingVersion: { type: Number, required: true, immutable: true },
  title: { type: String, required: true, immutable: true },
  area: { type: String, required: true, immutable: true },
  coverPhotoId: { type: String, required: true, immutable: true },
  pickupDate: { type: String, required: true, immutable: true },
  returnDate: { type: String, required: true, immutable: true },
  days: { type: Number, required: true, immutable: true },
  dailyRatePaise: { type: Number, required: true, immutable: true },
  rentalSubtotalPaise: { type: Number, required: true, immutable: true },
  depositPaise: { type: Number, required: true, immutable: true },
  platformFeePaise: { type: Number, enum: [0], required: true, immutable: true },
  totalPaise: { type: Number, required: true, immutable: true },
  currency: { type: String, enum: ["INR"], required: true, immutable: true },
  policyVersion: { type: String, required: true, immutable: true },
  status: { type: String, enum: ["requested"], default: "requested", required: true },
  prototype: { type: Boolean, required: true, immutable: true },
}, { timestamps: true, strict: "throw", autoIndex: false, versionKey: false });
schema.index({ renterId: 1, createdAt: -1, _id: -1 });
export type RentalRequestRecord = InferSchemaType<typeof schema>;
export const RentalRequest: Model<RentalRequestRecord> = (mongoose.models.RentalRequest as Model<RentalRequestRecord> | undefined) ?? mongoose.model<RentalRequestRecord>("RentalRequest", schema, "rentalRequests");
