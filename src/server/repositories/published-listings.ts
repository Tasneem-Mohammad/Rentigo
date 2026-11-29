import "server-only";
import { Listing } from "@/models/listing";
import { connectDatabase } from "@/lib/mongodb";
import { prototypePublishingEnabled } from "@/server/prototype-publishing";

export async function findPublished(id: string) {
  if (!prototypePublishingEnabled() || !/^[a-f\d]{24}$/i.test(id)) return null;
  await connectDatabase();
  return Listing.findOne({ _id: id, status: "active", prototypePublished: true }).lean();
}
export type DiscoveryFilters = { q?: string; category?: string; area?: string };

function literal(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

export async function listPublished(filters: DiscoveryFilters = {}) {
  if (!prototypePublishingEnabled()) return [];
  await connectDatabase();
  const query: Record<string, unknown> = { status: "active", prototypePublished: true };
  if (filters.q?.trim()) query.$or = ["title", "description", "category"].map(field => ({ [field]: { $regex: literal(filters.q!.trim().slice(0, 120)), $options: "i" } }));
  if (filters.category) query.category = filters.category;
  if (filters.area?.trim()) query.areaLabel = { $regex: literal(filters.area.trim().slice(0, 120)), $options: "i" };
  return Listing.find(query).sort({ updatedAt: -1, _id: -1 }).limit(100).lean();
}
