import Link from "next/link";
import { Container } from "@/components/layout/container";
import { RentalRequestForm } from "@/components/bookings/rental-request-form";
import { getRequestListing } from "@/server/services/rental-requests";
import { todayInVijayawada } from "@/lib/rental-terms";
import { RentalRequestError } from "@/server/rental-request-error";
export default async function NewRequestPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  let item;
  try { item = await getRequestListing(listingId); }
  catch (error) { return <Container><div className="page-heading"><h1>Request unavailable.</h1><p role="status">{error instanceof RentalRequestError ? error.message : "We couldn’t load the item. Please try again."}</p>{!(error instanceof RentalRequestError) && <p><a className="text-link" href={`/requests/new/${encodeURIComponent(listingId)}`}>Try again</a></p>}<Link className="text-link" href="/explore">Explore rentals</Link></div></Container>; }
  return <Container><header className="request-heading"><Link href={`/items/${item.id}`} className="text-link">← Back to item details</Link><p className="eyebrow">Prototype rental request</p><h1>Review rental request.</h1><p>Check your dates and proposed terms before sending.</p></header><RentalRequestForm item={item} today={todayInVijayawada()}/></Container>;
}
