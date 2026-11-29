"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { rentalTerms } from "@/lib/rental-terms";
import { displayAvailabilityDate } from "@/lib/listing-availability";
import { RequestSummary } from "./request-summary";
import { RequestPhoto } from "./request-photo";
import type { getRequestListing } from "@/server/services/rental-requests";
import { formatINR } from "@/lib/money";

type Item = Awaited<ReturnType<typeof getRequestListing>>;
export function RentalRequestForm({ item, today }: { item: Item; today: string }) {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [returns, setReturns] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const submission = useRef<{ payload: string; key: string } | null>(null);
  let terms: ReturnType<typeof rentalTerms> | null = null;
  let dateError = "";
  if (pickup && returns) {
    try { terms = rentalTerms(pickup, returns, item.dailyRatePaise, item.depositPaise); }
    catch (reason) { dateError = (reason as Error).message; }
  }
  const minimum = item.availableFrom && item.availableFrom > today ? item.availableFrom : today;
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    if (!terms || dateError) { setError(dateError || "Choose pickup and return dates."); return; }
    busy.current = true; setPending(true); setError("");
    const payload = JSON.stringify({ listingId: item.id, expectedListingVersion: item.version, pickupDate: pickup, returnDate: returns });
    if (submission.current?.payload !== payload) submission.current = { payload, key: crypto.randomUUID() };
    try {
      const response = await fetch("/api/v1/me/rental-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(payload), idempotencyKey: submission.current.key }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "We couldn’t send your request. Please try again.");
      router.push(`/requests/${data.id}/sent`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn’t send your request. Please try again.");
      busy.current = false; setPending(false);
    }
  }
  return <form onSubmit={send} className="request-layout"><div>
    <section className="request-panel request-item"><RequestPhoto listingId={item.id} photoId={item.photoId} title={item.title}/><div><h2>{item.title}</h2><p>{item.area}, Vijayawada</p><p className="request-rate">{formatINR(item.dailyRatePaise)} <small>/ day</small></p></div></section>
    <section className="request-panel"><h2>Rental dates</h2><p>{item.availableFrom && item.availableUntil ? `Owner availability: ${displayAvailabilityDate(item.availableFrom)} – ${displayAvailabilityDate(item.availableUntil)}` : "Usually available — owner approval is still required."}</p><div className="request-dates"><Input id="pickup-date" label="Pickup date" type="date" value={pickup} min={minimum} max={item.availableUntil ?? undefined} required disabled={pending} onChange={event => setPickup(event.target.value)}/><Input id="return-date" label="Return date" type="date" value={returns} min={pickup || minimum} max={item.availableUntil ?? undefined} required disabled={pending} onChange={event => setReturns(event.target.value)}/></div><small>Dates only. Monday to Tuesday is one rental day. Same-day returns have a one-day minimum. Dates use Vijayawada local time.</small>{dateError && <p role="alert">{dateError}</p>}</section>
    <p>Prototype testing only. Sending a request does not reserve the item or collect payment. Owner approval and real rentals are not enabled yet.</p>
  </div><aside className="request-panel request-price"><h2>Price summary</h2>{terms ? <RequestSummary terms={terms}/> : <p>Choose your dates to see the proposed total, including the refundable deposit.</p>}{error && <p role="alert" className="auth-feedback">{error}</p>}<Button type="submit" disabled={pending || !terms || Boolean(dateError)}>{pending ? "Sending request…" : "Send rental request →"}</Button><Link className="text-link" href={`/items/${item.id}`}>{error ? "Review latest item details" : "Back to item"}</Link></aside></form>;
}
