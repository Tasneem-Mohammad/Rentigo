import { z } from "zod";

export function rentalDays(pickup: string, returns: string): number {
  if (!z.iso.date().safeParse(pickup).success || !z.iso.date().safeParse(returns).success || returns < pickup) throw new Error("Choose valid pickup and return dates, with return on or after pickup.");
  return Math.max(1, Math.round((Date.parse(`${returns}T00:00:00Z`) - Date.parse(`${pickup}T00:00:00Z`)) / 86400000));
}
export function rentalTerms(pickup: string, returns: string, dailyRatePaise: number, depositPaise: number) {
  const days = rentalDays(pickup, returns);
  const rentalSubtotalPaise = days * dailyRatePaise;
  const totalPaise = rentalSubtotalPaise + depositPaise;
  if (![dailyRatePaise, depositPaise, rentalSubtotalPaise, totalPaise].every(value => Number.isSafeInteger(value) && value >= 0)) throw new Error("These amounts cannot be calculated safely. Please contact the owner.");
  return { days, dailyRatePaise, rentalSubtotalPaise, depositPaise, platformFeePaise: 0, totalPaise, currency: "INR" as const, policyVersion: "date-only-v1" };
}
export function todayInVijayawada(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return ["year", "month", "day"].map(type => parts.find(part => part.type === type)!.value).join("-");
}
